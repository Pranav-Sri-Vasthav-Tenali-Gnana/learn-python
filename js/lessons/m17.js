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
      p: ['The replay test parses the same checkpoint twice and checks `first is second`. With the text `"42"` it passes on CPython, which keeps a cache of integer objects from −5 through 256 (through 1024 since Python 3.15). Both conversions can return a reference to the same cached object. The test measures whether the references identify one object, although the site only needs agreement on the number of accepted plays.',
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
}),
'string-methods': lesson({
  min: 28,
  learn: ['Preserve missing CSV fields', 'Separate labels from names', 'Remove exact affixes', 'Build a printable roster', 'Compare names across cases', 'Validate seat numbers'],
  met: ['Input', 'Operation', 'Result'],
  boxes: [['row', 'CSV row', 'doc', 'raw fields'], ['name', 'Guest', 'user', 'badge name'], ['seat', 'Seat', 'layers', 'seat label'], ['list', 'Roster', 'doc', 'printed names']],
  extra: { mem: { k: 'chips', x: 500, y: 300, w: 800, l: 'CSV ROW', c: [] } },
  steps: [
    { tag: 'SETUP', n: 'A blank column', h: 'Why did a seat number end up on a badge?',
      p: ['The registration desk receives a CSV export with a name, a company and a seat number in that order. One row reads `"  Lea   Weiß  ,,12"`. Another spells the same name `"LEA WEISS"`. The first guest left the company field blank. A volunteer removed empty strings from each row and printed 12 as the company on the badge. The seat list now has a hole.',
          'The desk needs three different results from this row. The badge should keep the spelling Lea entered with ordinary spacing. A lookup should find possible repeat bookings even when the capitalization changes. The seating chart needs a number. Keep the original row for the volunteer who reviews possible duplicates. Turning the entire row into uppercase text would lose the spelling needed for the badge.'],
      c: ['key', 'Preserve the location of every blank field until the row has a meaning.'], on: ['row'], o: { mem: { l: 'A blank column', c: ['3 fields', 'blank company', 'seat 12'], hl: [2] } },
      f: [['row', 'mem', 'good', 'read']], note: 'row = "  Lea   Weiß  ,,12"', m: ['3 fields', 'read', 'seat 12'] },
    { tag: 'THEORY', n: 'Saved results', h: 'What does the volunteer see after a call to strip?',
      p: ['Bind the local variable `raw` to the padded name and give the audit record a reference to it. Calling `raw.strip()` produces a string value without the outside spaces. The call cannot change any character in the string that the record holds. If the importer discards the return value, the badge still starts with two spaces. Save `trimmed = raw.strip()` before measuring the badge.',
          'Even `raw = raw.strip()` changes only which value the local name refers to. The audit record still has the original spelling and spaces. Python guarantees that a `str` is immutable. It need not allocate a distinct object when a transformation would leave every character unchanged. A second trim might return the very same object. Compare the resulting text with `==` when testing the importer.'],
      c: ['key', 'A string transformation can reuse an unchanged object. Keep the returned value.'], on: ['name'], o: { mem: { l: 'Saved results', c: ['padded name', 'strip', 'saved result'], hl: [2] } },
      f: [['name', 'mem', 'good', 'trim']], note: 'trimmed = raw.strip()', m: ['padded name', 'trim', 'saved result'] },
    { tag: 'CONCEPT', n: 'Two splits', h: 'Which separators carry information?',
      p: ['In the simple row with no quoting, `row.split(",")` treats each comma as a boundary. The two adjacent commas yield an empty string between the name and seat 12. A final comma would preserve a missing seat too. Even `"".split(",")` gives one empty field. Applying `split()` to the whole row would leave commas attached to words and split the guest across columns.',
          'Inside the name, repeated spaces have no separate meaning for this badge. With no separator, `raw.split()` groups consecutive whitespace and drops leading and trailing runs. A name made entirely of spaces produces an empty list. Rejoin the words with one space. For the actual export use `csv.reader` first, since a quoted name such as `"Weiß, Lea"` contains a comma that belongs inside one field.'],
      c: ['key', 'Use a CSV reader for quoting and whitespace splitting inside the name.'], on: ['row'], o: { mem: { l: 'Two splits', c: ['two commas', 'empty field', '3 columns'], hl: [2] } },
      f: [['row', 'mem', 'good', 'split']], note: 'fields = row.split(",")', m: ['two commas', 'split', '3 columns'] },
    { tag: 'CONCEPT', n: 'Desk labels', h: 'How can the desk read a label that contains another dash?',
      p: ['A second export labels the same seat `"VIP-East-12"`. The badge printer wants the category before the first dash. Calling `label.partition("-")` returns the triple `("VIP", "-", "East-12")`. The seating chart wants the final number instead. Calling `label.rpartition("-")` gives `("VIP-East", "-", "12")`. Each operation keeps the matched separator in the middle, so both consumers can unpack exactly three strings without counting dashes in the label.',
          'A bare `"12"` contains no dash. The forward call returns `("12", "", "")` while the reverse call returns `("", "", "12")`. Look at the middle string to decide whether the label was qualified. Testing the tail alone would confuse a label ending in a dash with a failed forward search. The desk should flag `"VIP-"` as an incomplete assignment and still accept a bare seat number.'],
      c: ['key', 'Check the middle element before trusting either end of a partition.'], on: ['seat'], o: { mem: { l: 'Desk labels', c: ['VIP-East-12', 'VIP-East', '12'], hl: [2] } },
      f: [['seat', 'mem', 'good', 'partition']], note: 'head, sep, tail = label.rpartition("-")', m: ['VIP-East-12', 'partition', '12'] },
    { tag: 'PROBLEM', n: 'Lost letters', h: 'Why does removing VIP also eat the first letter of Paz?',
      p: ['Some names arrive with the category attached. A volunteer tries `"VIP:Paz".strip("VIP:")` and prints `"az"`. The argument supplies a set of individual characters. Python keeps removing characters from either end while they belong to that set. After the colon, the P in Paz still qualifies. Changing the call to `lstrip` would spare the right edge but still consume that P at the start of the name.',
          'Use `removeprefix("VIP:")` to take off one complete category marker when present. The remaining P begins the guest name. A printer that appends `"[COPY]"` to reissued badges can use `removesuffix("[COPY]")` before matching them. Both methods leave the value alone when the exact marker is absent. Trim outside whitespace first if the export pads the marker, since a leading space prevents a prefix match.'],
      c: ['warn', 'Use an exact prefix for the category and a character set for edge padding.'], bad: ['name'], o: { mem: { l: 'Lost letters', c: ['VIP:Paz', 'strip gives az', 'expected Paz'], hl: [2] } },
      f: [['name', 'mem', 'bad', 'strip']], note: 'badge = "VIP:Paz".removeprefix("VIP:")', m: ['VIP:Paz', 'strip', 'expected Paz'] },
    { tag: 'PROBLEM', n: 'Growing copies', h: 'How much text can a roster loop copy?',
      p: ['The desk wants a single string containing every badge on its own line. Suppose each line takes twenty characters and each `roster += line` builds a fresh string. The first append writes twenty characters, the next writes forty and the third writes sixty. After a thousand lines the final roster holds twenty thousand characters. The loop has written over ten million characters including repeated copies of earlier names.',
          'That sum grows quadratically in the number of equal length lines. CPython can sometimes reuse storage for a local string when no other reference needs its old value. Saving the previous roster in another variable before each append can defeat that shortcut. Even eligible growth may require moving memory. Python promises the right concatenated value with `+=` and gives the desk no guarantee of cheap repeated growth.'],
      c: ['warn', 'A fast local append loop in CPython gives no portable cost guarantee.'], bad: ['list'], o: { mem: { l: 'Growing copies', c: ['1000 lines', 'repeated prefixes', 'quadratic risk'], hl: [2] } },
      f: [['list', 'mem', 'bad', 'append']], note: 'roster += line', m: ['1000 lines', 'append', 'quadratic risk'] },
    { tag: 'SOLUTION', n: 'One roster', h: 'How does join avoid rewriting the first badge?',
      p: ['Collect complete badge lines in a list and call `"\\n".join(badges)`. The separator goes between successive items, so three lines need two newlines. An empty list gives an empty string. In the ordinary multi-item case CPython measures the strings and separators first. It can then allocate the result at the required size and copy each piece directly to its final position.',
          'Every item must already be a string. Joining `["Lea Weiß", 12]` raises `TypeError` even though the printer could display the integer by itself. Build the line with `str(seat)` before adding it to the list. A generator also works, but CPython collects its items for the sizing pass. If the desk only needs a file, writing one line at a time can save the space for a complete roster.'],
      c: ['tip', 'Format seat numbers as strings before joining the badge lines.'], on: ['list'], o: { mem: { l: 'One roster', c: ['3 badges', '2 separators', '1 roster'], hl: [2] } },
      f: [['list', 'mem', 'good', 'join']], note: 'roster = "\\n".join(badges)', m: ['3 badges', 'join', '1 roster'] },
    { tag: 'CONCEPT', n: 'Finding markers', h: 'What does a match at position zero mean?',
      p: ['The desk accepts either of two category markers at the beginning of a name. After trimming padding, `raw.startswith(("VIP:", "STAFF:"))` checks both prefixes and returns a Boolean. A guest with `"VIP:"` in a note halfway through the field should pass a different test. Use `"VIP:" in raw` to find the marker anywhere if the only task is to flag the row for review.',
          'To underline the marker, `raw.find("VIP:")` supplies its first position or `-1` when absent. A truth test reverses the two cases most common at the desk. Zero is false and minus one is true. Compare the result with `-1` before slicing. When the marker is mandatory, `raw.index("VIP:")` raises `ValueError` on absence and can send a malformed record directly to the rejection handler.'],
      c: ['key', 'Use a Boolean search when the desk needs no position.'], on: ['name'], o: { mem: { l: 'Finding markers', c: ['VIP:Paz', 'position 0', 'True'], hl: [2] } },
      f: [['name', 'mem', 'good', 'prefix']], note: 'raw.startswith(("VIP:", "STAFF:"))', m: ['VIP:Paz', 'prefix', 'True'] },
    { tag: 'PROBLEM', n: 'Two spellings', h: 'Should Lea Weiß match LEA WEISS?',
      p: ['Lowercasing the badge gives `"lea weiß"`. Lowercasing the booking from the other desk gives `"lea weiss"`. The sharp s is already lowercase, so `lower()` leaves it alone. Unicode case folding is designed for comparisons that ignore case. Applying `casefold()` to both cleaned names expands the sharp s to two letters and gives the same search key, `"lea weiss"`, for these records.',
          'Keep that key alongside the display value. Copying a character position from the folded key back to the badge can now point one place too far after the surname. There is also a booking risk. Two different guests could have entered Weiß and Weiss deliberately. Group the candidate rows by folded key and check their registration numbers before cancelling either seat or changing the spelling on a badge.'],
      c: ['warn', 'A shared search key is evidence for review. It cannot establish identity.'], bad: ['name'], o: { mem: { l: 'Two spellings', c: ['Weiß', 'WEISS', 'weiss'], hl: [2] } },
      f: [['name', 'mem', 'bad', 'casefold']], note: 'key = display.casefold()', m: ['Weiß', 'casefold', 'weiss'] },
    { tag: 'CONCEPT', n: 'Printer rules', h: 'Which changes should affect only the first occurrence?',
      p: ['A legacy printer exports `"VIP:Lea VIP:East"`. The desk wants to rename the first occurrence of `"VIP:"` and leave the note alone. The call `raw.replace("VIP:", "Guest:", 1)` stops after the first match. Without the count both occurrences change. The first match could occur anywhere, so verify the prefix separately when the replacement is allowed only at the start of the field.',
          'Another printer uses underscores for spaces and stars for print marks. Build `table = str.maketrans({"_": " ", "*": None})` once for that source. Then `"Lea_Weiß*".translate(table)` returns `"Lea Weiß"`. Each original character is looked up independently. An unmapped character survives, a mapping to `None` deletes it and a string value can supply several characters. A table cannot recognize a whole category marker as one unit.'],
      c: ['key', 'Limit a substring edit with count and apply independent character edits with a table.'], on: ['name'], o: { mem: { l: 'Printer rules', c: ['Lea_Weiß*', 'map and delete', 'Lea Weiß'], hl: [2] } },
      f: [['name', 'mem', 'good', 'translate']], note: 'table = str.maketrans({"_": " ", "*": None})', m: ['Lea_Weiß*', 'translate', 'Lea Weiß'] },
    { tag: 'PROBLEM', n: 'Seat digits', h: 'Why does a seat pass isdigit and fail conversion?',
      p: ['The chart rejects seat `"²"` with `ValueError` even though `"²".isdigit()` succeeds. Superscript two is a digit but does not belong to the decimal characters used by `int`. An even wider test, `isnumeric()`, accepts a fraction such as `"½"`. A fraction carries a numeric value but cannot name one whole seat. Each predicate requires at least one character and checks the entire string.',
          'For an unsigned decimal field, `text.isdecimal()` accepts decimal digits from many scripts, including Arabic-Indic digits that `int` can read. This seating chart specifies ASCII digits, so combine that test with `text.isascii()`. The combination rejects an empty field as well as a sign or underscore that `int` might allow. Limit the field length before conversion and check the resulting seat against the room capacity.'],
      c: ['warn', 'Choose the digit repertoire allowed by the seating chart.'], bad: ['seat'], o: { mem: { l: 'Seat digits', c: ['²', 'isdigit true', 'int fails'], hl: [2] } },
      f: [['seat', 'mem', 'bad', 'validate']], note: 'valid = text.isascii() and text.isdecimal()', m: ['²', 'validate', 'int fails'] },
    { tag: 'INTERVIEW', n: 'Stable keys', h: 'Why are strings immutable?',
      p: ['Suppose the booking index uses a folded name as a dictionary key. Lookup depends on the key keeping a stable hash and consistent equality while stored. If the printer could edit characters through a shared reference, the key might now belong in a different part of the hash table. An immutable string keeps its value for its lifetime. CPython can also cache the hash after computing it.',
          'The audit log and badge queue can safely share a name until the printer needs different text. Interning takes sharing further by arranging for equal strings to use one representative. CPython interns some strings automatically, and `sys.intern` can help with repeated category labels. Two equal names read from separate CSV rows need not share an object. Test `a == b` because `a is b` would test that implementation accident.'],
      c: ['tip', 'Stable text permits sharing. Use equality even when CPython interns a name.'], on: ['name'], o: { mem: { l: 'Stable keys', c: ['shared name', 'stable hash', 'reliable lookup'], hl: [2] } },
      f: [['name', 'mem', 'good', 'lookup']], note: 'bookings[display.casefold()]', m: ['shared name', 'lookup', 'reliable lookup'] },
    { tag: 'RECAP', n: 'Print check', h: 'What reaches the printer for the first row?',
      p: ['Read the three columns with the CSV parser. The company remains empty and the final field remains `"12"`. Inside the first field, splitting on whitespace and joining with a single space gives `"Lea Weiß"`. The desk now has a clean display name and can still show the volunteer the original padding. No company text should appear on this badge, even though a seat number follows it.',
          'The booking search groups `"LEA WEISS"` with this badge under `"lea weiss"`. Leave both rows available until the volunteer checks the booking numbers. Seat 12 passes the ASCII decimal rule and the capacity check. Convert the number back to text when assembling its badge line. Collect the approved lines and join them with newlines so that a second print run reproduces the reviewed guest list.'],
      c: ['key', 'Keep the exported row, the printed spelling and the lookup key distinct.'], on: ['list'], o: { mem: { l: 'Print check', c: ['Lea Weiß', 'seat 12', 'badge ready'], hl: [2] } },
      f: [['list', 'mem', 'good', 'assemble']], note: 'line = " | ".join([display, company, str(seat)])', m: ['Lea Weiß', 'assemble', 'badge ready'],
      table: [['Desk task', 'Operation'], ['Read a quoted name', '`csv.reader(rows)`'], ['Clean spacing', '`" ".join(raw.split())`'], ['Remove a label', '`raw.removeprefix("VIP:")`'], ['Find candidates', '`display.casefold()`'], ['Check seat text', '`text.isascii() and text.isdecimal()`'], ['Build a roster', '`"\\n".join(badges)`']] },
  ],
  code: { title: 'PYTHON', name: 'badges.py', src: `import csv

rows = [
    "  Lea   Weiß  ,,12",
    "LEA WEISS,Studio,13",
    '"Weiß, Lea",Press,14',
]
matches = {}
badges = []

for raw, company, number in csv.reader(rows):
    display = " ".join(raw.split())
    key = display.casefold()
    matches.setdefault(key, []).append(number)
    badges.append(" | ".join([display, company, number]))

print("\\n".join(badges))
print(matches["lea weiss"])
print("Weiß".lower() == "WEISS".lower())
print("Weiß".casefold() == "WEISS".casefold())`, out: `Lea Weiß |  | 12
LEA WEISS | Studio | 13
Weiß, Lea | Press | 14
['12', '13']
False
True
` },
  codes: [{ title: 'PYTHON', name: 'seats.py', src: `table = str.maketrans({"_": " ", "*": None})
name = "VIP:Paz_Lee*"
print(name.strip("VIP:"))
print(name.removeprefix("VIP:").translate(table))
print(name.startswith(("VIP:", "STAFF:")))
print(name.find("VIP:"), name.find("STAFF:"))

for label in ["VIP-East-12", "12", "VIP-"]:
    group, dash, number = label.rpartition("-")
    print(group if dash else "General", repr(number))

for text in ["12", "²", "½", ""]:
    print(repr(text), text.isdecimal(), text.isdigit(), text.isnumeric())
    if text.isascii() and text.isdecimal() and len(text) <= 3:
        seat = int(text)
        print("In range:", 1 <= seat <= 150)

try:
    print(int("²"))
except ValueError:
    print("Invalid seat")`, out: `az_Lee*
Paz Lee
True
0 -1
VIP-East '12'
General '12'
VIP ''
'12' True True True
In range: True
'²' False True True
'½' False False True
'' False False False
Invalid seat
` }],
  quiz: [
    ['What survives the gap in `"Lea,,12".split(",")`?', ['A space', 'An empty string', 'No item'], 1, 'Each comma ends a field, even when the field has no characters.'],
    ['Which call keeps the P in Paz?', ['`"VIP:Paz".removeprefix("VIP:")`', '`"VIP:Paz".strip("VIP:")`', '`"VIP:Paz".lstrip("VIP:")`'], 0, 'The exact marker ends at the colon.'],
    ['Which test accepts ²?', ['`isdecimal()`', '`isascii()`', '`isdigit()`'], 2, 'Superscripts qualify as digits but fail decimal conversion.'],
  ],
  cheat: ['Parse quoted fields with `csv.reader`.', '`" ".join(name.split())` collapses whitespace.', '`rpartition` leaves the input last on a miss.', '`strip` takes a character set.', '`find` returns -1 on a miss.', '`casefold` can expand ß.', '`translate` deletes entries mapped to `None`.', 'Join complete strings.'],
}),
'string-formatting': lesson({
  min: 30,
  learn: ['Align receipt columns', 'Set width at runtime', 'Inspect values in a log', 'Format a Money object', 'Bind SQL parameters', 'Render a text node from a template'],
  met: ['Input', 'Operation', 'Result'],
  boxes: [['bill', 'Receipt', 'doc', 'line items'], ['cash', 'Money', 'layers', 'amount'], ['log', 'Log', 'clock', 'sale event'], ['web', 'Preview', 'doc', 'HTML receipt']],
  extra: { mem: { k: 'chips', x: 500, y: 300, w: 800, l: 'RECEIPT', c: [] } },
  steps: [
    { tag: 'SETUP', n: 'Drifting totals', h: 'Why do the decimal points move between lines?',
      p: ['A café prints a receipt with Tea at 3.5 and Coffee beans at 1234.5. The till puts one space between each label and its price. The second price starts nine positions farther to the right, and both prices lack a final zero. A cashier checking a refund wants to scan straight down the cents column. Adding extra spaces to the tea label fixes only this particular order.',
          'Use a fixed pitch printer for the example and reserve twelve positions for a label and ten for a price. Keep the amount numeric until the receipt line is built. The same sale feeds a diagnostic log that needs the original amount and an online receipt that needs the customer name. Saving only a padded line would force both consumers to recover the fields from the print layout.'],
      c: ['key', 'Specify the printed column widths independently of the values on the bill.'], on: ['bill'], o: { mem: { l: 'Drifting totals', c: ['Tea 3.5', 'Coffee beans 1234.5', 'uneven columns'], hl: [2] } },
      f: [['bill', 'mem', 'good', 'print']], note: 'line = f"{item} {amount}"', m: ['Tea 3.5', 'print', 'uneven columns'] },
    { tag: 'THEORY', n: 'Sale snapshot', h: 'When does an f-string read the amount?',
      p: ['Inside the checkout function, `f"Due {amount:.2f}"` reads the current local binding of `amount` when execution reaches the expression. Python evaluates the replacement fields from left to right using ordinary scope rules. A field can call the same discount function the cashier uses elsewhere. Any work or exception from that call happens while building the string, even if the printer is offline.',
          'Suppose the till builds `line` while the tea still costs 3.50. A voucher then changes `amount` to 3.00. Sending the saved string to the printer still charges 3.50 on paper. An f-string stores the formatted result and has no continuing link to a local variable. Build the line after the sale settles, or deliberately save the earlier line as a record of the quoted price.'],
      c: ['key', 'Build the final receipt after applying the discount.'], on: ['cash'], o: { mem: { l: 'Sale snapshot', c: ['3.50', 'discount applied', 'old line stays'], hl: [2] } },
      f: [['cash', 'mem', 'good', 'evaluate']], note: 'line = f"Due {amount:.2f}"', m: ['3.50', 'evaluate', 'old line stays'] },
    { tag: 'CONCEPT', n: 'Column rules', h: 'How do you read a price specification from left to right?',
      p: ['For a signed adjustment the café prints `f"{amount:*>+12,.2f}"`. The star supplies the fill character and `>` aligns the result against the right edge. The plus requests a sign even for positive amounts. Twelve sets the minimum field width. The comma groups thousands, the precision requests two digits after the decimal point and `f` selects fixed point notation. At 1234.5 the field reads `***+1,234.50`.',
          'For the ordinary receipt, `f"{item:<12} {amount:>10,.2f}"` pads the label on the right and the price on the left with spaces. A label longer than twelve positions pushes the price along because width never cuts off excess text. Decide whether to wrap long names or shorten them with a string precision. A numeric precision controls the representation of the amount and cannot enforce the width of the column.'],
      c: ['key', 'Width includes the sign, grouping marks and decimal point.'], on: ['bill'], o: { mem: { l: 'Column rules', c: ['1234.5', 'width 12', '***+1,234.50'], hl: [2] } },
      f: [['bill', 'mem', 'good', 'align']], note: 'f"{amount:*>+12,.2f}"', m: ['1234.5', 'align', '***+1,234.50'] },
    { tag: 'CONCEPT', n: 'Numeric views', h: 'How can the till show a rate and a status byte?',
      p: ['The receipt uses `,.2f` to print 1234.5 as `1,234.50`. The discount rate arrives as the fraction 0.075. With `.1%` the formatter scales by one hundred and supplies the percent sign, giving `7.5%`. Passing an already scaled 7.5 would advertise a discount of 750.0%. For a diagnostic about a tiny rounding difference, `.2e` displays the float 0.0004 as `4.00e-04` and makes the scale visible.',
          'The till also records an integer containing printer flags. With a value of 13, `f"{flags:x}"` prints the hexadecimal digit `d` while `f"{flags:08b}"` prints `00001101`. The zero requests padding and eight gives a minimum width in binary digits for this positive number. A value of 256 still takes nine bits. Check the range separately before writing a field that must fit in one byte.'],
      c: ['key', 'Select a presentation type that matches both the value and its unit.'], on: ['cash'], o: { mem: { l: 'Numeric views', c: ['0.075', 'scale by 100', '7.5%'], hl: [2] } },
      f: [['cash', 'mem', 'good', 'format']], note: 'f"{rate:.1%}"', m: ['0.075', 'format', '7.5%'] },
    { tag: 'CONCEPT', n: 'Variable width', h: 'How does the same receipt fit two printers?',
      p: ['The counter printer gives prices ten positions. The kitchen printer gives them eight. In `f"{amount:>{width},.2f}"` the inner field contributes the digits of the width to the outer specification. For ten the amount receives `>10,.2f`. The braces around `width` matter because the formatter cannot look up a local variable named in plain text inside the specification. An unexpanded word there would make the numeric specification invalid.',
          'For a receipt that expands to fit its contents, measure the formatted prices with `len(format(amount, ",.2f"))` and take the maximum across the order. Include the heading in that calculation when the order can be empty. Measuring just the integer part would miss the comma and cents. Reuse the resulting width on every row. Recomputing a separate width per item would bring back the drifting decimal points.'],
      c: ['key', 'Compute the width once for the whole column.'], on: ['bill'], o: { mem: { l: 'Variable width', c: ['width 10', '>10,.2f', 'price aligned'], hl: [2] } },
      f: [['bill', 'mem', 'good', 'nest']], note: 'f"{amount:>{width},.2f}"', m: ['width 10', 'nest', 'price aligned'] },
    { tag: 'CONCEPT', n: 'Visible spaces', h: 'Why does Tea appear to take four positions?',
      p: ['A cashier enters `"Tea "` with an extra space. The receipt pads shorter names anyway, so the mistake disappears into the column. The field `{item!s}` converts through `str` and shows the ordinary text. The field `{item!r}` calls `repr` and surrounds this string with quotes. Now the log shows the gap before the closing quote. A tab in the name would also become visible as an escape.',
          'For a quick trace, `f"{item=}"` prints `item=\'Tea \'`. The equals sign keeps the expression text and uses the representation by default when there is no format specification. With `f"{amount=:.2f}"` the number receives a numeric specification and the label remains visible. An explicit `!s` would convert the amount to text first. Applying a fixed point type to that resulting string would raise `ValueError`.'],
      c: ['key', 'A debug field includes its expression and usually shows the representation.'], on: ['log'], o: { mem: { l: 'Visible spaces', c: ['Tea plus space', 'repr', 'item=\'Tea \''], hl: [2] } },
      f: [['log', 'mem', 'good', 'inspect']], note: 'f"{item=}"', m: ['Tea plus space', 'inspect', 'item=\'Tea \''] },
    { tag: 'THEORY', n: 'Money protocol', h: 'Who decides what a Money field means?',
      p: ['The till wraps a decimal amount and a currency code in a `Money` object. With no explicit conversion, `f"{price:>10,.2f}"` requests the same formatting as `format(price, ">10,.2f")`. Python looks up `__format__` on the type of the value. The method receives the object and the specification string, including punctuation but excluding the colon. An inherited `object.__format__` rejects a nonempty specification with `TypeError`.',
          'Define `Money.__format__(self, spec)` to call `format(self.amount, spec or ".2f")` and append a space and the currency code. Now `format(price)` prints cents even with an empty specification. Width applies to the numeric portion alone, so the printer must reserve four more positions for `" USD"`. If the whole label needs centering, format the finished string a second time. Returning a numeric object from `__format__` would violate the required string result.'],
      c: ['key', 'Delegate numeric formatting to the stored Decimal and define where the currency goes.'], on: ['cash'], o: { mem: { l: 'Money protocol', c: ['Money', 'specification', 'USD amount'], hl: [2] } },
      f: [['cash', 'mem', 'good', 'dispatch']], note: 'format(price, ">10,.2f")', m: ['Money', 'dispatch', 'USD amount'] },
    { tag: 'CONCEPT', n: 'Sale date', h: 'Will two tills print the same month name?',
      p: ['The café wants the purchase date above the tea order. With `d = date(2026, 3, 7)`, the expression `f"{d:%d %b %Y}"` asks the date object to interpret the specification. It uses the conventions of `strftime`. The day takes two digits, the abbreviated month follows, and the year includes the century. In the C locale the heading reads `07 Mar 2026` with spaces supplied by the specification.',
          'A till configured for another language can print a different abbreviation for March. That can change the width of the heading and break a test that assumes English text. Use `d.isoformat()` for the stable log value `2026-03-07` and choose the receipt language separately. The percent signs here belong to the date formatter. Passing the same specification to the decimal price would fail before the receipt reached the printer.'],
      c: ['key', 'Month abbreviations follow the active time locale.'], on: ['bill'], o: { mem: { l: 'Sale date', c: ['2026-03-07', 'C locale', '07 Mar 2026'], hl: [2] } },
      f: [['bill', 'mem', 'good', 'date']], note: 'f"{d:%d %b %Y}"', m: ['2026-03-07', 'date', '07 Mar 2026'] },
    { tag: 'PROBLEM', n: 'Silent debugging', h: 'Why does a disabled log still build a receipt?',
      p: ['With debug logging disabled, `logger.debug(f"sale {price}")` still formats the price. Python finishes the argument expression before entering `debug`. Passing `logger.debug("sale %s", price)` instead supplies the message and object separately. Standard logging can reject that event by level without asking for its text. When a handler does request the message, the percent placeholder uses the string conversion of the supplied price.',
          'There is a limit to that saving. In `logger.debug("sale %s", render(order))` Python must still call `render` to obtain the second argument. Guard expensive receipt construction with `logger.isEnabledFor(logging.DEBUG)` when the level can rule it out. Also check what `str(price)` returns. A class that implements only a custom `__format__` may display quite differently through `%s` than through the original f-string at the till.'],
      c: ['warn', 'Logging can defer string conversion. Python evaluates the arguments before the call.'], bad: ['log'], o: { mem: { l: 'Silent debugging', c: ['debug off', 'eager f-string', 'wasted work'], hl: [2] } },
      f: [['log', 'mem', 'bad', 'defer']], note: 'logger.debug("sale %s", price)', m: ['debug off', 'defer', 'wasted work'] },
    { tag: 'VERSION', n: 'Field syntax', h: 'What changed inside replacement fields in Python 3.12?', v: 'Python 3.12',
      p: ['A till stores the sale number in `order["id"]`. Since Python 3.12 the log can use `f"Sale {order["id"]}"` with double quotes both outside and inside the field. The parser understands the string literal inside the subscript as part of the expression. An older interpreter rejects that source while loading the module. Alternating quote styles keeps this particular line readable by older tills too.',
          'The same change permits backslashes inside a field expression, so `f"{\'\\n\'.join(lines)}"` can combine receipt lines directly. A multiline replacement field can also contain a Python comment explaining a tax calculation. The comment runs to the end of that physical line. Put the closing brace on a following line or the parser will treat it as comment text. A triple quoted f-string gives the calculation room to span lines.'],
      c: ['key', 'A comment inside a replacement field consumes the rest of its physical line.'], on: ['log'], o: { mem: { l: 'Field syntax', c: ['order 42', 'same quotes', 'Sale 42'], hl: [2] } },
      f: [['log', 'mem', 'good', 'parse']], note: 'f"Sale {order["id"]}"', m: ['order 42', 'parse', 'Sale 42'] },
    { tag: 'PROBLEM', n: 'Customer text', h: 'Where can a customer name change the meaning of a receipt?',
      p: ['A customer types `O\'Neil` with a straight apostrophe on the till. Building a SQL query with the name between single quotes in an f-string inserts that apostrophe into the query itself. It can close the quoted value early and allow input to change the query. For SQLite, write `WHERE name = ?` and pass `(name,)` as the parameters to `execute`. The driver binds the name as one value.',
          'The online receipt places the customer between paragraph tags. A name containing `<b>` would become markup if inserted directly. For this HTML text position, pass the name through `html.escape` so the browser shows the angle brackets. SQL parameter binding offers no protection to a later HTML page. Keep the original name in storage and apply the rule for the particular output context when the receipt is rendered.'],
      c: ['warn', 'Bind database values and escape HTML text at the point of rendering.'], bad: ['web'], o: { mem: { l: 'Customer text', c: ['O\'Neil', 'SQL parameter', 'literal name'], hl: [2] } },
      f: [['web', 'mem', 'bad', 'bind']], note: 'cursor.execute("SELECT total FROM sales WHERE name = ?", (name,))', m: ['O\'Neil', 'bind', 'literal name'] },
    { tag: 'VERSION', n: 'Template values', h: 'How can the preview distinguish markup from a name?', v: 'Python 3.14',
      p: ['Python 3.14 adds t-strings. Evaluating `t"<p>{customer}</p>"` creates a `Template` from `string.templatelib`. Its `strings` hold the two literal fragments. Its single `Interpolation` holds the evaluated value together with the expression text, conversion and format specification. The lookup of `customer` has already happened. The café can still decide how to turn that value into output because it remains separate from the two trusted tags.',
          'The preview function iterates over the template and copies literal strings. For each interpolation it rejects conversions and nonempty specifications, then escapes `str(part.value)` with `html.escape`. Joining those pieces displays a customer named `A & B` correctly. This tiny renderer assumes trusted templates with holes only in ordinary HTML text. Moving a hole into a script or an arbitrary URL needs different handling. The t-string itself performs no escaping.'],
      c: ['key', 'Only trusted literal HTML with fields in ordinary text positions belongs in this renderer.'], on: ['web'], o: { mem: { l: 'Template values', c: ['trusted tags', 'Interpolation', 'escaped name'], hl: [2] } },
      f: [['web', 'mem', 'good', 'escape']], note: 'page = t"<p>{customer}</p>"', m: ['trusted tags', 'escape', 'escaped name'] },
    { tag: 'RECAP', n: 'Refund audit', h: 'Which values should survive a reprint?',
      p: ['A refund request arrives for Coffee beans. Retrieve the stored decimal amount and sale date. Format the numeric portion of the price in the column shared with Tea, append the currency code and check that both lines still fit the printer. Use a date specification for the human heading. The original decimal remains available for refund arithmetic even if the printed price rounded away a fraction of a cent.',
          'The operator can inspect a suspicious label with a debug representation before issuing the refund. Send the sale number as a logging argument so a disabled message can skip its conversion. Load the purchase with a bound database parameter. For the online copy, pass customer data through the text renderer while the template still distinguishes it from markup. Reusing the printed receipt as HTML would lose that distinction.'],
      c: ['key', 'Keep sale data separate from each formatted representation.'], on: ['bill'], o: { mem: { l: 'Refund audit', c: ['stored amount', 'chosen width', 'printed cents'], hl: [2] } },
      f: [['bill', 'mem', 'good', 'reprint']], note: 'format(price, ">10,.2f")', m: ['stored amount', 'reprint', 'printed cents'],
      table: [['Receipt task', 'Expression'], ['Label', '`f"{item:<12}"`'], ['Amount', '`f"{amount:>{width},.2f}"`'], ['Sale date', '`f"{d:%d %b %Y}"`'], ['Trace', '`f"{item=}"`'], ['Log', '`logger.info("Sale %s", number)`'], ['Preview', '`render(t"<p>{customer}</p>")`']] },
  ],
  code: { title: 'PYTHON', name: 'receipt.py', src: `from datetime import date
from decimal import Decimal


class Money:
    def __init__(self, amount, currency="USD"):
        self.amount = Decimal(amount)
        self.currency = currency

    def __format__(self, spec):
        number = format(self.amount, spec or ".2f")
        return f"{number} {self.currency}"

    def __str__(self):
        return format(self)


items = [("Tea", Money("3.5")), ("Coffee beans", Money("1234.5"))]
width = 10
print(date(2026, 3, 7).isoformat())
for item, price in items:
    print(f"{item:<12} {price:>{width},.2f}")

rate = Decimal("0.075")
flags = 13
print(f"{rate=:.1%} {flags:x} {flags:08b}")
print(f"{items[0][0]=}")`, out: `2026-03-07
Tea                3.50 USD
Coffee beans   1,234.50 USD
rate=7.5% d 00001101
items[0][0]='Tea'
` },
  codes: [{ title: 'PYTHON', name: 'preview.py', py: '3.14', src: `import logging
import sys
from html import escape
from string.templatelib import Interpolation, Template


def render(page: Template) -> str:
    parts = []
    for part in page:
        if isinstance(part, Interpolation):
            if part.conversion is not None or part.format_spec:
                raise ValueError("Only plain text fields are supported")
            parts.append(escape(str(part.value)))
        else:
            parts.append(part)
    return "".join(parts)


logger = logging.Logger("till", level=logging.INFO)
logger.addHandler(logging.StreamHandler(sys.stdout))
order = {"id": 42}
customer = "A & B <Tea>"
page = t"<p>{customer}</p>"
logger.debug("Preview %s", customer)
logger.info("Sale %s", order["id"])
print(f"Receipt {order["id"]}")
print(render(page))`, out: `Sale 42
Receipt 42
<p>A &amp; B &lt;Tea&gt;</p>
` }],
  quiz: [
    ['What happens when the label exceeds its width?', ['It wraps', 'It expands the field', 'It loses its last letters'], 1, 'Width sets a minimum for the label.'],
    ['Which call can skip converting price at a disabled level?', ['`logger.debug("%s", price)`', '`logger.debug(f"{price}")`', '`logger.debug(str(price))`'], 0, 'Only the first call passes the price object through.'],
    ['What does the preview receive from a t-string?', ['Escaped HTML', 'A callable', 'A Template'], 2, 'The template keeps evaluated values separate from literal text.'],
  ],
  cheat: ['`<` aligns left and `>` aligns right.', '`,.2f` groups thousands and prints cents.', '`.1%` scales the rate.', '`{width}` inserts a dynamic width.', '`!r` reveals trailing spaces.', '`format` dispatches to `__format__`.', 'Pass log arguments separately.', 'Escape values for their destination.'],
}),
'unicode-encodings': lesson({
  min: 30,
  learn: ['Inspect a chat handle by code point', 'Predict UTF-8 sizes', 'Diagnose garbled messages', 'Normalize lookup keys', 'Count visible clusters', 'Fit a preview into twenty bytes'],
  met: ['Input', 'Operation', 'Result'],
  boxes: [['handle', 'Handle', 'user', 'display name'], ['text', 'Message', 'doc', 'Python string'], ['wire', 'Packet', 'layers', 'UTF-8 bytes'], ['feed', 'Preview', 'doc', 'chat banner']],
  extra: { mem: { k: 'chips', x: 500, y: 300, w: 800, l: 'HANDLE', c: [] } },
  steps: [
    { tag: 'SETUP', n: 'Missing mention', h: 'Why does a mention miss José?',
      p: ['José signs up for a chat room on a phone. A friend types the same four visible letters on a laptop. The chat client draws both names alike, yet the server finds no account for the mention. The stored name has length four and the typed name has length five. Stripping spaces changes neither result. The difference sits inside the final letter.',
          'The chat team also needs a counter beside the editor and a preview that fits a packet with twenty bytes available for text. The mention lookup compares Python strings. The editor should count what a reader sees as individual characters. The packet writer must count the bytes it will send. Using the same length check for all three would reject some valid names and overflow some packets.'],
      c: ['key', 'Inspect the actual sequence behind each displayed handle.'], on: ['handle'], o: { mem: { l: 'Missing mention', c: ['José', 'looks identical', 'False'], hl: [2] } },
      f: [['handle', 'mem', 'good', 'compare']], note: 'typed == saved', m: ['José', 'compare', 'False'] },
    { tag: 'THEORY', n: 'Code points', h: 'What does the last index of the handle contain?',
      p: ['A Python `str` is a sequence of Unicode code points. Each position names one entry in that sequence. For the stored handle, `saved[-1]` gives `"é"` and `ord(saved[-1])` gives the integer 233, written U+00E9 in hexadecimal notation. The inverse call `chr(233)` builds the same one-character string. Passing the whole handle to `ord` raises `TypeError` because it expects just one character here.',
          'The laptop sends an ordinary e followed by U+0301, COMBINING ACUTE ACCENT. Python source can spell that mark as `"\\N{COMBINING ACUTE ACCENT}"` so a reviewer can see its name. Inspecting `typed[-1]` therefore yields an accent with ordinal 769. Iterating over `typed` and printing each ordinal exposes the extra position even when the font paints the accent directly above the preceding e.'],
      c: ['key', 'Indexing a Python string produces a one-code-point string.'], on: ['text'], o: { mem: { l: 'Code points', c: ['é', 'U+00E9', '233'], hl: [2] } },
      f: [['text', 'mem', 'good', 'inspect']], note: 'ord("é")', m: ['é', 'inspect', '233'] },
    { tag: 'CONCEPT', n: 'String storage', h: 'What happens to memory when José adds a smile?',
      p: ['CPython uses a flexible string representation described by PEP 393. In an ordinary freshly built string the largest code point determines a common storage width for the character data. Values through U+00FF fit in one byte each, so even the precomposed é in José fits. A euro sign needs two bytes per position. A smile at U+1F600 needs four bytes per position in that string.',
          'Appending the smile to a long message of plain Latin letters can therefore widen every slot in the result. A uniform width lets CPython locate a code point by index without scanning a variable length byte stream. Object headers and possible cached data add to the total memory cost. Python guarantees indexing by code point. Another implementation may use different storage, and the packet writer still needs to encode the message.'],
      c: ['key', 'PEP 393 describes CPython storage. The network encoding is a separate choice.'], on: ['text'], o: { mem: { l: 'String storage', c: ['Latin letters', 'one emoji', '4 bytes per slot'], hl: [2] } },
      f: [['text', 'mem', 'good', 'store']], note: 'message = "José" + smile', m: ['Latin letters', 'store', '4 bytes per slot'] },
    { tag: 'CONCEPT', n: 'UTF-8 bytes', h: 'How do four symbols occupy ten bytes?',
      p: ['José sends a test message containing A, é, the euro sign and a grinning face at U+1F600. In hexadecimal, UTF-8 writes A as `41` and é as `c3 a9`. The euro sign contributes `e2 82 ac`. The face contributes `f0 9f 98 80`. The message has four code points and occupies ten bytes on the wire. Every ASCII letter in a longer message would still cost one byte.',
          'An ASCII byte begins with a zero bit. For longer sequences the leading patterns `110`, `1110` and `11110` announce total lengths of two, three and four bytes. Each continuation byte begins with `10` and supplies six payload bits. For é the payload from `c3` is 3 and the payload from `a9` is 41. Combining them as `3 * 64 + 41` recovers 233, the ordinal of the stored letter.'],
      c: ['key', 'Count the encoded bytes to predict the size of a chat packet.'], on: ['wire'], o: { mem: { l: 'UTF-8 bytes', c: ['4 code points', '1 + 2 + 3 + 4', '10 bytes'], hl: [2] } },
      f: [['wire', 'mem', 'good', 'encode']], note: 'sample.encode("utf-8").hex(" ")', m: ['4 code points', 'encode', '10 bytes'] },
    { tag: 'PROBLEM', n: 'Garbled name', h: 'Why did decoding succeed and still produce JosÃ©?',
      p: ['The server sends the last letter of José as the two UTF-8 bytes `c3 a9`. An older client decodes the packet as Latin-1. That codec assigns a character to every byte, so it reads U+00C3 followed by U+00A9. The screen now shows `JosÃ©`. This kind of corruption is called mojibake. Even strict error handling stays silent because both bytes have perfectly valid meanings in the chosen table.',
          'Capture the original packet and compare its hexadecimal bytes with the encoding specified by the chat protocol. Decoding that packet directly as UTF-8 restores the name. If only the garbled string survives, reversing the Latin-1 step and decoding again can work when that exact history is known and no data changed. Running such a repair on every incoming name could corrupt legitimate text or raise an encoding error.'],
      c: ['warn', 'A successful decode only proves that the chosen codec accepted the data.'], bad: ['wire'], o: { mem: { l: 'Garbled name', c: ['c3 a9', 'Latin-1', 'Ã©'], hl: [2] } },
      f: [['wire', 'mem', 'bad', 'decode']], note: 'packet.decode("latin-1")', m: ['c3 a9', 'decode', 'Ã©'] },
    { tag: 'CONCEPT', n: 'Broken packets', h: 'What evidence remains after a bad byte?',
      p: ['A damaged packet ends in `ff`, a byte that cannot appear in valid UTF-8. The default `errors="strict"` raises `UnicodeDecodeError` and exposes the failing offset. That lets the server reject a damaged handle before storing it. A preview using `errors="replace"` shows the replacement character U+FFFD. With `errors="ignore"` the byte disappears entirely. Deletion could make two damaged names indistinguishable from a registered account.',
          'For a diagnostic line, `backslashreplace` turns the bad byte into visible text such as `\\xff`. A sender could also type those four characters literally, so the log alone cannot prove which bytes arrived. For a reversible internal path, `surrogateescape` maps this byte to U+DCFF. Encoding with the same codec and handler recovers `ff`. Keep that temporary surrogate out of normal chat text and retain the packet when possible.'],
      c: ['key', 'Choose an error handler according to whether the original bytes must survive.'], on: ['wire'], o: { mem: { l: 'Broken packets', c: ['byte ff', 'diagnostic', '\\xff'], hl: [2] } },
      f: [['wire', 'mem', 'good', 'recover']], note: 'raw.decode("utf-8", errors="backslashreplace")', m: ['byte ff', 'recover', '\\xff'] },
    { tag: 'PROBLEM', n: 'Canonical names', h: 'How can the server match the two accents?',
      p: ['Python compares the actual code point sequences for equality. The single é at the end of the saved name differs from the e and combining acute at the end of the mention. Use `unicodedata.normalize("NFC", name)` on both inputs. This canonical form orders combining marks and composes eligible sequences. In the laptop spelling it combines those final two positions into U+00E9, so both keys now match.',
          'The alternative canonical form NFD decomposes the precomposed letter into e and its mark. Both names then have length five and still compare equal to each other. Neither form removes the accent, so Jose remains distinct from José. Store the original display spelling alongside a consistent lookup key. Normalizing only new mentions would leave older accounts stored under decomposed keys unreachable from the newly composed search text.'],
      c: ['warn', 'Apply the same normalization when storing and querying a handle.'], bad: ['handle'], o: { mem: { l: 'Canonical names', c: ['5 code points', 'NFC', '4 code points'], hl: [2] } },
      f: [['handle', 'mem', 'bad', 'normalize']], note: 'normalize("NFC", typed)', m: ['5 code points', 'normalize', '4 code points'] },
    { tag: 'CONCEPT', n: 'Search policy', h: 'Should a circled number find the same account?',
      p: ['A moderator searches for `José1` and expects to see `JOSÉ①` among the results. Compatibility normalization with NFKC turns the circled digit into an ordinary 1. Applying `casefold()` to the normalized name handles case differences and can expand letters such as ß into ss. Running this same transformation on the query and every indexed handle gives the moderator a broader search than NFC alone would provide.',
          'The resulting key cannot tell the client whether to draw a circle around the digit. Keep display text separate and decide whether a collision should block registration or merely return multiple search results. Python itself uses NFKC when parsing identifiers in source code and keeps case significant. Dictionary keys supplied as strings receive no such automatic treatment. The chat server must implement its own identifier policy before looking up accounts.'],
      c: ['key', 'Search may merge spellings that matter to the account owner.'], on: ['handle'], o: { mem: { l: 'Search policy', c: ['José①', 'compatibility fold', 'josé1'], hl: [2] } },
      f: [['handle', 'mem', 'good', 'fold']], note: 'key = normalize("NFKC", name).casefold()', m: ['José①', 'fold', 'josé1'] },
    { tag: 'PROBLEM', n: 'Family counter', h: 'Why does one family take seven positions?',
      p: ['José posts a family sequence made from a man, a woman, a girl and a boy with U+200D ZERO WIDTH JOINER between neighbors. A supporting font can show one family picture. Python counts the four people and three joiners separately, so `len(family)` returns seven. The slice `family[:2]` keeps just the first person and a trailing joiner. Encoding that slice succeeds even though the intended family has disappeared.',
          'For the editor counter, segment the message into extended grapheme clusters using Unicode text segmentation rules. This family forms one cluster, as does the decomposed final letter of José. Choose a segmenter that implements those rules and use the resulting boundaries for cursor movement and truncation. Simply counting characters with a zero combining class would count the joiners themselves. A cluster count also cannot predict the width of a rendered line.'],
      c: ['warn', 'Cut visible previews at extended grapheme cluster boundaries.'], bad: ['feed'], o: { mem: { l: 'Family counter', c: ['4 people', '3 joiners', '7 code points'], hl: [2] } },
      f: [['feed', 'mem', 'bad', 'segment']], note: 'len(family)', m: ['4 people', 'segment', '7 code points'] },
    { tag: 'VERSION', n: 'History files', h: 'Which encoding reads the exported chat history?', v: 'Python 3.15',
      p: ['An export written as UTF-8 on the server must reopen on a moderator’s laptop. Before Python 3.15, omitting `encoding` in text mode could select the locale encoding when UTF-8 mode was off. From Python 3.15, UTF-8 mode is enabled by default, so ordinary `open(path)` uses UTF-8 by default. Specify `encoding="utf-8"` on both reads and writes to keep the file contract clear across versions.',
          'An administrator can disable UTF-8 mode at startup with `-X utf8=0`. A text file opened without an explicit encoding can then depend on the locale again. Even in UTF-8 mode, `encoding="locale"` explicitly selects the locale encoding and `locale.getencoding()` reports it independently of that mode. A legacy export may still require its original codec. Changing the interpreter default does nothing to convert the bytes already on disk.'],
      c: ['key', 'An explicit encoding documents the chat file format across interpreter settings.'], on: ['wire'], o: { mem: { l: 'History files', c: ['Python 3.15', 'default UTF-8 mode', 'UTF-8 text'], hl: [2] } },
      f: [['wire', 'mem', 'good', 'open']], note: 'open(path, encoding="utf-8")', m: ['Python 3.15', 'open', 'UTF-8 text'] },
    { tag: 'CASE', n: 'Twenty bytes', h: 'How much of the euro sign fits after nineteen letters?',
      p: ['The preview allows twenty bytes. Nineteen ASCII letters followed by a euro sign need twenty-two bytes. Taking the first twenty Python characters would include the entire euro sign and exceed the budget. Encoding first and taking twenty bytes leaves only its leading `e2`. A strict decode now raises an error because the two continuation bytes lie beyond the end of the slice.',
          'Start with valid text and encode it successfully as UTF-8. Then `data[:20].decode("utf-8", errors="ignore")` can discard only an incomplete trailing sequence because every earlier sequence came from that encoder. Here the preview keeps nineteen letters. Applying this shortcut to unvalidated network input could hide corruption anywhere. If the banner must also preserve families, add complete grapheme clusters in order while their cumulative encoded length stays within twenty bytes.'],
      c: ['key', 'Ignoring a trailing fragment is safe here because the full bytes came from a successful UTF-8 encode.'], on: ['feed'], o: { mem: { l: 'Twenty bytes', c: ['19 ASCII bytes', 'partial euro', '19 bytes kept'], hl: [2] } },
      f: [['feed', 'mem', 'good', 'truncate']], note: 'preview = data[:20].decode("utf-8", errors="ignore")', m: ['19 ASCII bytes', 'truncate', '19 bytes kept'] },
    { tag: 'INTERVIEW', n: 'Text boundary', h: 'Should a chat service pass str or bytes between layers?',
      p: ['The socket delivers bytes and the packet header counts bytes. Read the declared payload before decoding it with the agreed UTF-8 codec. A socket read can end between `c3` and `a9` inside José. Decoding each read independently would reject a perfectly valid name. Assemble the full frame first, or use an incremental decoder that keeps a partial sequence until the next chunk arrives.',
          'Pass `str` to the mention matcher and the editor counter. Those functions need Unicode normalization and character boundaries. Encode the completed outgoing text once and use the byte length of that result in the next header. If a relay only forwards opaque attachments, it can keep them as bytes throughout. A call to `str(payload)` would insert a printable bytes representation into the chat and expose escape sequences to the reader.'],
      c: ['tip', 'Keep framing in bytes and name matching in text.'], on: ['text'], o: { mem: { l: 'Text boundary', c: ['payload', 'decode once', 'str'], hl: [2] } },
      f: [['text', 'mem', 'good', 'decode']], note: 'message = payload.decode("utf-8")', m: ['payload', 'decode', 'str'] },
    { tag: 'RECAP', n: 'One chat message', h: 'Which counts belong in the final test?',
      p: ['The mention test should start with both original spellings of José. Confirm that their raw lengths differ and their NFC keys agree. Include Jose without an accent to catch a search that accidentally drops marks. The compatibility search has a separate test for the circled digit. Keep the original spelling in the expected display value so a successful lookup cannot conceal an unwanted change to the name.',
          'The family message needs four groups of four bytes for the people and three groups of three bytes for the joiners. That gives twenty-five bytes, seven code points and one extended grapheme cluster. A twenty-byte preview that promises whole clusters must omit this first cluster entirely. The editor can still count it as one in the full message. Verify the outgoing header against all twenty-five encoded bytes.'],
      c: ['key', 'Test mention equality, editor counts and packet limits independently.'], on: ['feed'], o: { mem: { l: 'One chat message', c: ['1 cluster', '7 code points', '25 bytes'], hl: [2] } },
      f: [['feed', 'mem', 'good', 'verify']], note: 'len(family.encode("utf-8"))', m: ['1 cluster', 'verify', '25 bytes'],
      table: [['Chat check', 'Expected result'], ['Raw José lengths', '4 and 5'], ['NFC keys', 'Equal'], ['Family cluster count', '1'], ['Family code points', '7'], ['Family UTF-8 bytes', '25'], ['Whole family in 20 bytes', 'No complete cluster fits.']] },
  ],
  code: { title: 'PYTHON', name: 'mentions.py', src: `from unicodedata import normalize

saved = "José"
typed = "Jose\\u0301"
print(saved == typed)
for name in (saved, typed):
    print(len(name), [ord(c) for c in name])
    print(normalize("NFC", name) == saved)

def search_key(name):
    return normalize("NFKC", name).casefold()

print(search_key("JOSÉ①") == search_key("José1"))

sample = "Aé€\u{1f600}"
packet = sample.encode("utf-8")
print(len(sample), len(packet))
print(packet.hex(" "))
print(saved.encode("utf-8").decode("latin-1"))`, out: `False
4 [74, 111, 115, 233]
True
5 [74, 111, 115, 101, 769]
True
True
4 10
41 c3 a9 e2 82 ac f0 9f 98 80
JosÃ©
` },
  codes: [{ title: 'PYTHON', name: 'preview.py', src: `broken = b"Hi\\xff"
try:
    broken.decode("utf-8")
except UnicodeDecodeError as error:
    print("Bad byte at", error.start)

for policy in ("replace", "ignore", "backslashreplace"):
    print(policy, ascii(broken.decode("utf-8", errors=policy)))

saved = broken.decode("utf-8", errors="surrogateescape")
print(saved.encode("utf-8", errors="surrogateescape") == broken)

family = "\\U0001F468\\u200D\\U0001F469\\u200D\\U0001F467\\u200D\\U0001F466"
print(len(family), len(family.encode("utf-8")))

for text in ("x" * 19 + "€", "x" * 17 + "€"):
    data = text.encode("utf-8")
    preview = data[:20].decode("utf-8", errors="ignore")
    print(len(preview.encode("utf-8")), preview)`, out: `Bad byte at 2
replace 'Hi\\ufffd'
ignore 'Hi'
backslashreplace 'Hi\\\\xff'
True
7 25
19 xxxxxxxxxxxxxxxxxxx
20 xxxxxxxxxxxxxxxxx€
` }],
  quiz: [
    ['Which test can match both accent spellings without losing the accent?', ['Strip spaces', 'Compare NFC forms', 'Compare encoded lengths'], 1, 'NFC composes the eligible sequence.'],
    ['How many bytes does Aé€ require in UTF-8?', ['3', '5', '6'], 2, 'The symbols cost one, two and three bytes.'],
    ['Which policy can restore a stray ff byte when used in both directions?', ['`surrogateescape`', '`replace`', '`ignore`'], 0, 'The handler maps the invalid byte to a reversible surrogate.'],
  ],
  cheat: ['`ord` gives a code point and `chr` reverses it.', '`len(text)` counts code points.', '`len(text.encode("utf-8"))` counts wire bytes.', 'NFC preserves canonical distinctions.', 'NFKC can erase style distinctions.', 'Count clusters for the editor.', 'Specify the file encoding.', 'Decode a complete frame or use an incremental decoder.'],
}),
'bytes-memoryview': lesson({
  min: 28,
  learn: ['Read an eight-byte header', 'Choose bytes or bytearray', 'Unpack portable fields', 'Check a payload length', 'Reuse a read buffer', 'Release exported views'],
  met: ['Input', 'Operation', 'Result'],
  boxes: [['file', 'Binary file', 'doc', 'header and data'], ['head', 'Header', 'layers', 'eight bytes'], ['buf', 'Buffer', 'layers', 'mutable storage'], ['view', 'View', 'doc', 'payload window']],
  extra: { mem: { k: 'chips', x: 500, y: 300, w: 800, l: 'BINARY FILE', c: [] } },
  steps: [
    { tag: 'SETUP', n: 'Eight bytes', h: 'Where do the samples begin?',
      p: ['A sensor writes a small binary file after each reading. The first two bytes contain the magic signature `b"SN"`. Byte two holds the version and byte three holds flags, counting from zero. The next four bytes give the payload length as an unsigned integer in big endian order. Version one stores each sample in a single byte. A file with three samples therefore occupies eleven bytes.',
          'The reader receives `53 4e 01 05 00 00 00 03 10 20 ff` in hexadecimal. It needs to recognize the file, report the active flags and hand the last three bytes to a chart. A truncated download could contain the full length field and just one sample. Check the available data against the declaration before treating the chart as a record of the complete reading.'],
      c: ['key', 'Read the fixed header before trusting the declared payload size.'], on: ['file'], o: { mem: { l: 'Eight bytes', c: ['8 header bytes', '3 samples', '11 bytes total'], hl: [2] } },
      f: [['file', 'mem', 'good', 'locate']], note: 'header = data[:8]', m: ['8 header bytes', 'locate', '11 bytes total'] },
    { tag: 'THEORY', n: 'Index or slice', h: 'Why does the signature start with 83?',
      p: ['A `bytes` object is an immutable sequence of integers in the inclusive range 0 through 255. The sensor signature begins with hexadecimal `53`, so `header[0]` yields the integer 83. The representation of the full header can show that same byte as the printable ASCII letter S. Python has no separate character type inside this buffer. Iterating over the header gives eight integers for a complete file.',
          'The slice `header[:1]` gives `b"S"` and `header[:2]` gives `b"SN"`. Comparing `header[0]` with `b"S"` would reject the correct file because the operands have different types. Use the two-byte slice for the signature and an integer index for the version. An index past the end raises `IndexError`, while a slice can quietly return a short result. Check the header size before reading individual fields.'],
      c: ['key', 'A single index gives an integer and a slice keeps the binary sequence type.'], on: ['head'], o: { mem: { l: 'Index or slice', c: ['hex 53', 'decimal 83', 'one integer'], hl: [2] } },
      f: [['head', 'mem', 'good', 'index']], note: 'header[0]', m: ['hex 53', 'index', 'one integer'] },
    { tag: 'CONCEPT', n: 'Editable copy', h: 'Can a repair tool clear a flag in place?',
      p: ['The archive keeps the original sensor download as `bytes`. Assigning a new value to `data[3]` raises `TypeError` because those bytes cannot change. A repair tool makes `work = bytearray(data)` and clears the lowest flag with `work[3] &= 0xfe`. The working flag falls from five to four while the archived value stays five. Both objects use the same integer conventions for reading a single byte.',
          'If the technician saves `backup = work`, both names still refer to the same mutable array. A later edit through either name appears in both places. Use `bytes(work)` to preserve the repaired state before another change. A bytearray also permits growth and deletion when no export prevents resizing. Inserting a byte before the length field would shift every following offset and invalidate the layout even if the operation succeeds.'],
      c: ['key', 'Use mutable storage for repairs and freeze a snapshot for the archive.'], on: ['buf'], o: { mem: { l: 'Editable copy', c: ['flags 05', 'clear low bit', 'flags 04'], hl: [2] } },
      f: [['buf', 'mem', 'good', 'edit']], note: 'work = bytearray(data)', m: ['flags 05', 'edit', 'flags 04'] },
    { tag: 'PROBLEM', n: 'Constructor traps', h: 'Why did a flag value of five take five bytes?',
      p: ['A writer tries to encode the flag value with `bytes(5)`. The integer requests a buffer of that length initialized to zero. The file gains five zero bytes where a single `05` should appear, moving the length field four positions to the right. The expression `bytes([5])` supplies one integer through an iterable and produces exactly one byte. A value of 256 in that list would raise `ValueError`.',
          'The signature creates a second trap in the diagnostic display. Calling `str(b"x")` produces the printable representation `"b\'x\'"`, including the letter b and quotes. Calling `b"x".decode("ascii")` produces the single letter x. Decode the two signature bytes as ASCII if the report requires text. Applying that operation to the entire sensor file would fail on the sample `ff`, which has no ASCII character.'],
      c: ['warn', 'An integer argument specifies a size. An iterable supplies byte values.'], bad: ['head'], o: { mem: { l: 'Constructor traps', c: ['integer 5', 'bytes(5) gives zeros', 'bytes([5]) gives 05'], hl: [2] } },
      f: [['head', 'mem', 'bad', 'construct']], note: 'flags = bytes([5])', m: ['integer 5', 'construct', 'bytes([5]) gives 05'] },
    { tag: 'CONCEPT', n: 'Header format', h: 'How does one format string describe all eight bytes?',
      p: ['The format `">2sBBI"` starts with a greater-than sign for big endian byte order, standard sizes and no alignment padding. The `2s` consumes two bytes as a single signature. Each `B` reads one unsigned byte for the version and flags. The final `I` reads a four-byte unsigned integer for the payload size. Verify that `struct.calcsize(">2sBBI")` gives eight on every machine that handles the sensor files.',
          'Calling `struct.unpack(">2sBBI", header)` returns `(b"SN", 1, 5, 3)`. The buffer must be exactly the expected size. Passing the entire eleven-byte file raises `struct.error` just as a seven-byte header would. Use `struct.unpack_from(">2sBBI", data, 0)` to read the fields directly from a longer buffer. The function permits trailing payload bytes but still requires enough bytes at the chosen offset for the complete header.'],
      c: ['key', 'Set byte order and standard sizes explicitly in the file format.'], on: ['head'], o: { mem: { l: 'Header format', c: ['2 + 1 + 1 + 4', '8 bytes', '4 fields'], hl: [2] } },
      f: [['head', 'mem', 'good', 'unpack']], note: 'struct.unpack(">2sBBI", header)', m: ['2 + 1 + 1 + 4', 'unpack', '4 fields'] },
    { tag: 'THEORY', n: 'Byte order', h: 'How can three samples turn into fifty million?',
      p: ['The four length bytes read `00 00 00 03`. With `int.from_bytes(header[4:8], "big")` the first byte has the greatest weight and the last contributes three units. The result is three. With `"little"` the same final byte carries a weight of 256 cubed. Multiplying by three gives 50,331,648. Both results are legal unsigned integers, so an incorrect byte order raises no exception.',
          'The reader should use the order defined by the file even when the host processor stores its own integers in the opposite order. Compare the result with the available payload before allocating storage for the chart. A limit on the maximum sensor reading also protects a streaming reader that has only the header so far. To write the matching field, use `length.to_bytes(4, "big")` and reject lengths that overflow four bytes.'],
      c: ['key', 'A length needs both a byte count and a byte order.'], on: ['head'], o: { mem: { l: 'Byte order', c: ['00 00 00 03', 'big endian', '3 samples'], hl: [2] } },
      f: [['head', 'mem', 'good', 'interpret']], note: 'int.from_bytes(header[4:8], "big")', m: ['00 00 00 03', 'interpret', '3 samples'] },
    { tag: 'PROBLEM', n: 'Repeated slices', h: 'How much data moves during a scan?',
      p: ['The archive service concatenates many sensor files in one large bytes object. A simple reader saves the first header and sets `remaining = remaining[8:]` before taking the samples. In CPython an ordinary nonempty proper slice of a large bytes object generally copies the selected bytes. The very first header removal can therefore copy nearly the entire archive. Removing the first payload repeats most of that work.',
          'For equal size records, the unread tails get shorter by one record each time. Adding their sizes gives quadratic copying as the number of records grows. Keep one archive and advance an integer offset by eight plus the validated payload length. Use `unpack_from` at each offset. Copying each disjoint payload once would cost only their total size, but the chart can often read those bytes without a separate allocation.'],
      c: ['warn', 'Advance an offset through an archive instead of repeatedly copying its unread tail.'], bad: ['buf'], o: { mem: { l: 'Repeated slices', c: ['many records', 'copied tails', 'quadratic work'], hl: [2] } },
      f: [['buf', 'mem', 'bad', 'slice']], note: 'remaining = remaining[8:]', m: ['many records', 'slice', 'quadratic work'] },
    { tag: 'SOLUTION', n: 'Payload window', h: 'How can the chart inspect a slice without copying samples?',
      p: ['A `memoryview` asks the sensor buffer for access through the buffer protocol. For this bytes object the elements are single unsigned bytes. Taking `samples = memoryview(data)[8:11]` creates a view describing three elements at the required offset. The chart can read `samples[0]` as 16 and `samples[-1]` as 255. Creating that window allocates a view object while leaving the sample data in its original storage.',
          'A view over the immutable download is read-only. It keeps the underlying buffer alive even if the archive variable goes out of scope. Calling `samples.tobytes()` makes a separate bytes value when another component needs independent ownership. Converting every view immediately would restore the copying cost. Check the payload length before taking a window because a view slice also clips its bounds when the archive ends early.'],
      c: ['tip', 'A view owns access to the underlying storage for its lifetime.'], on: ['view'], o: { mem: { l: 'Payload window', c: ['11 bytes', 'offset 8', '3 shared bytes'], hl: [2] } },
      f: [['view', 'mem', 'good', 'view']], note: 'samples = memoryview(data)[8:11]', m: ['11 bytes', 'view', '3 shared bytes'] },
    { tag: 'CONCEPT', n: 'Shared writes', h: 'Where does readinto put the next sample?',
      p: ['With a `bytearray` as the owner, `window = memoryview(work)[8:11]` allows writes. Setting `window[0] = 17` changes `work[8]` immediately. A repair made through the original array also appears through the window. Assigning three replacement bytes to the entire window works, but assigning only two to that same slice raises `ValueError`. The view describes a fixed region and cannot shrink it to fit a shorter replacement.',
          'A binary stream can fill existing writable storage with `source.readinto(window)`. If a blocking stream supplies only two bytes, the third slot still contains its previous sample. Process only the returned count or continue filling the remaining region until all three arrive. A count of zero on a nonempty request signals end of file for this blocking stream. Reporting the old third byte as a fresh measurement would conceal a truncated reading.'],
      c: ['key', 'Use the returned byte count to distinguish fresh samples from stale buffer contents.'], on: ['buf'], o: { mem: { l: 'Shared writes', c: ['3 slots', '2 bytes read', '1 old byte'], hl: [2] } },
      f: [['buf', 'mem', 'good', 'fill']], note: 'count = source.readinto(window)', m: ['3 slots', 'fill', '1 old byte'] },
    { tag: 'PROBLEM', n: 'Pinned array', h: 'Why does appending fail after the chart closes?',
      p: ['The technician tries `work.append(0)` while the chart still holds a view. A resize could move the bytearray storage and leave the exported window pointing at an invalid location. The bytearray prevents that change by raising `BufferError`. Replacing an existing sample still works because the array keeps its size. Even a view that exposes only the first two signature bytes can block growth at the far end.',
          'Use `window.release()` when processing finishes or put the view in a `with` block so exceptions also release it. Reading a released view raises `ValueError`. A child slice kept by the chart has its own lifetime and can still prevent resizing after the parent exits. Close that child too, or give the chart an independent bytes snapshot if it must retain the reading beyond the block.'],
      c: ['warn', 'Release every live view before resizing the bytearray.'], bad: ['view'], o: { mem: { l: 'Pinned array', c: ['live window', 'resize blocked', 'release view'], hl: [2] } },
      f: [['view', 'mem', 'bad', 'release']], note: 'window.release()', m: ['live window', 'release', 'release view'] },
    { tag: 'CONCEPT', n: 'Text reports', h: 'How do three samples become four Base64 characters?',
      p: ['A support ticket needs a printable version of the samples. The call `samples.hex(" ")` produces `"10 20 ff"`. Each pair of hexadecimal digits represents two groups of four bits, making byte boundaries easy to inspect. A technician can recover those same three bytes with `bytes.fromhex("10 20 ff")`. Sending the characters of that report directly to the sensor reader would supply ASCII digits and spaces instead of the original values.',
          'Base64 takes the same twenty-four bits and divides them into four groups of six. The group values are 4, 2, 3 and 63. In the standard alphabet they spell `ECD/`. Python returns those four ASCII bytes from `base64.b64encode`. Decode that result as ASCII for a text field. A final group of one or two input bytes needs padding with equals signs in the standard padded representation.'],
      c: ['key', 'Hex uses two digits per byte. Base64 groups six bits per character.'], on: ['file'], o: { mem: { l: 'Text reports', c: ['10 20 ff', '24 bits', '4 characters'], hl: [2] } },
      f: [['file', 'mem', 'good', 'encode']], note: 'base64.b64encode(samples)', m: ['10 20 ff', 'encode', '4 characters'] },
    { tag: 'INTERVIEW', n: 'Copy budget', h: 'When does memoryview pay off?',
      p: ['A parser that visits thousands of large sensor payloads can pass each view straight to a consumer that accepts a contiguous buffer. That saves a payload allocation and copy per record. The benefit shrinks when the consumer immediately calls `tobytes()` or the parser only needs a two-byte signature. For fixed header fields, `struct.unpack_from` can already read the original archive directly without creating a separate window.',
          'Suppose the chart keeps three samples from a gigabyte archive for the rest of the day. A tiny view can retain the whole allocation. Copy those three bytes and release the view so the archive can be reclaimed. A copy also protects the chart when the reader reuses its bytearray. Measure peak retained memory alongside parsing time and include the real consumer in the measurement.'],
      c: ['tip', 'Consider how long the chart keeps its window as well as how many bytes it reads.'], on: ['view'], o: { mem: { l: 'Copy budget', c: ['large archive', 'tiny result', 'copy to keep'], hl: [2] } },
      f: [['view', 'mem', 'good', 'compare']], note: 'snapshot = bytes(samples)', m: ['large archive', 'compare', 'copy to keep'] },
    { tag: 'RECAP', n: 'Final reading', h: 'What should the reader accept from the eleven bytes?',
      p: ['For a standalone sensor file, require at least eight bytes before unpacking the header. Check for `b"SN"` and version one, then read the flags as the integer five. The final four bytes of the header declare three payload bytes in big endian order. Exactly eleven bytes must be present for this single record. A concatenated archive instead advances to the next header at that boundary.',
          'The chart can inspect the three values 16, 32 and 255 through a window and release it after plotting. A repair tool needs a writable owner and must finish with every view before extending that owner. The support report can show `10 20 ff` for inspection or `ECD/` for transport. Decode the report and compare its bytes with the original samples to test the round trip.'],
      c: ['key', 'Validate the frame before sharing its payload and choose who owns retained samples.'], on: ['file'], o: { mem: { l: 'Final reading', c: ['11 bytes', '8 header bytes', '3 samples'], hl: [2] } },
      f: [['file', 'mem', 'good', 'validate']], note: 'len(data) == 8 + length', m: ['11 bytes', 'validate', '3 samples'],
      table: [['Field', 'Interpretation'], ['0–1', '`b"SN"` signature'], ['2', 'Version 1'], ['3', 'Flags 5'], ['4–7', 'Big endian length 3'], ['8–10', 'Samples 16, 32, 255'], ['Report', '`10 20 ff` or `ECD/`']] },
  ],
  code: { title: 'PYTHON', name: 'sensor.py', src: `import struct

data = bytes.fromhex("53 4e 01 05 00 00 00 03 10 20 ff")
layout = struct.Struct(">2sBBI")
if len(data) < layout.size:
    raise ValueError("Short header")

header = data[:layout.size]
magic, version, flags, length = layout.unpack(header)
if magic != b"SN" or version != 1:
    raise ValueError("Unknown sensor file")
if len(data) != layout.size + length:
    raise ValueError("Incorrect payload size")

print(layout.size, magic, version, flags, length)
print(header[0], header[:1])
for order in ("big", "little"):
    print(order, int.from_bytes(header[4:8], order))

with memoryview(data)[layout.size:] as samples:
    print(samples.readonly, list(samples))
    print(samples.hex(" "))`, out: `8 b'SN' 1 5 3
83 b'S'
big 3
little 50331648
True [16, 32, 255]
10 20 ff
` },
  codes: [{ title: 'PYTHON', name: 'repair.py', src: `import base64
from io import BytesIO

work = bytearray.fromhex("53 4e 01 05 00 00 00 03 10 20 ff")
work[3] &= 0xfe
print("Flags", work[3])

with memoryview(work)[8:] as window:
    encoded = base64.b64encode(window)
    print(encoded.decode("ascii"))
    print(base64.b64decode(encoded) == window)
    window[0] = 17
    print(work[8])
    source = BytesIO(b"\\x30\\x40")
    count = source.readinto(window)
    with window[:count] as fresh:
        print("Fresh", count, fresh.hex(" "))
    print("All slots", window.hex(" "))
    if count < len(window):
        print("Short read, restoring original samples")
        window[:] = base64.b64decode(encoded)
    try:
        work.append(0)
    except BufferError:
        print("Resize blocked")

work.append(0)
work[4:8] = (len(work) - 8).to_bytes(4, "big")
print(work.hex(" "))`, out: `Flags 4
ECD/
True
17
Fresh 2 30 40
All slots 30 40 ff
Short read, restoring original samples
Resize blocked
53 4e 01 04 00 00 00 04 10 20 ff 00
` }],
  quiz: [
    ['What does `data[0]` give for the signature?', ['83', '`b"S"`', '`"S"`'], 0, 'Indexing bytes gives the integer value.'],
    ['What reads the header from a longer archive at offset n?', ['`struct.unpack(fmt, data)`', '`struct.unpack_from(fmt, data, n)`', '`bytes(n)`'], 1, 'The offset version permits following records.'],
    ['Which operation can fail while a writable view is open?', ['Read the flags', 'Change a sample in place', 'Append a byte'], 2, 'Appending requires a resize while the array has an export.'],
  ],
  cheat: ['A byte ranges from 0 to 255.', '`bytes(5)` creates five zeros.', '`bytes([5])` creates one byte.', '`>2sBBI` occupies eight bytes.', '`unpack_from` accepts an offset.', '`readinto` returns a count.', 'Release child views too.', 'Base64 maps three bytes to four characters.'],
}),
};
