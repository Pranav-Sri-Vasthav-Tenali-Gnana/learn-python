export default {
/* == coding-strings == */
'coding-strings': [
  ["m", "Which test for anagrams is wrong?", ["`sorted(a) == sorted(b)`","`set(a) == set(b)`","`Counter(a) == Counter(b)`","A dict with + for a and − for b, all 0"], 1, "A set does not know how often a letter occurs."],
  ["m", "What does `sorted(\"listen\") == sorted(\"silent\")` cost for words of length n?", ["O(n log n)","O(n)","O(n²)","O(1)"], 0, "Counting would be O(n), but for short words this does not matter."],
  ["m", "Why does “first unique character” need two passes with a plain counter?", ["Because a dict has no order","Because of upper and lower case","At a letter you do not know yet whether it comes again","Because strings cannot be changed"], 2, "Count first, then ask in the original order."],
  ["m", "What does `itertools.groupby(\"aabba\")` group?", ["All equal letters: a three times, b twice","Letters by the alphabet","Pairs of two letters","Runs of equal neighbours: aa, bb, a"], 3, "Without sorting before, a letter can appear in several groups. For compression that is just right."],
  ["m", "What is the most frequent mistake in run-length encoding by hand?", ["The last run is not written","The first letter is counted twice","The counter begins at 0","Upper case letters are lost"], 0, "After the loop no change of character follows any more."],
  ["m", "Which test checks compress and expand best without expected values?", ["`len(compress(t)) < len(t)`","`compress(t) != t`","`expand(compress(t)) == t` for many random texts","`compress(compress(t))`"], 2, "The round trip has to give the original back."],
  ["m", "What does `s == s[::-1]` need in additional memory?", ["Nothing","O(n), the slice is a copy","O(log n)","O(n²)"], 1, "Two pointers need O(1), but in Python they are slower, since the slice runs in C."],
  ["m", "“A man, a plan, a canal: Panama”. What must you do before the comparison?", ["Nothing","Only remove spaces","Sort the letters","Keep letters and digits only and ignore case"], 3, "And ask before whether that is what is meant."],
  ["m", "Why is `casefold()` better than `lower()` for comparing?", ["It also handles special cases such as ß, which becomes ss","It is faster","It removes spaces","It changes the string in place"], 0, "For a to z both give the same."],
  ["m", "Why can `result += ch` in a loop be slow?", ["Because of the garbage collector","`+=` is not allowed for str","A str cannot be changed, so each time a new one may be made and copied","Because ch is converted"], 2, "Collect in a list and use `\"\".join(parts)`, that is certainly linear."],
  ["m", "What does `\" a  b \".split()` return, in contrast to `split(\" \")`?", ["The same","`[' a', ' b ']`","An error, since the argument is missing","`['a', 'b']`; with `\" \"` empty strings come as well"], 3, "Without an argument all whitespace counts, however many."],
  ["m", "“May one character be deleted to make it a palindrome?” What do you do at the first difference?", ["Stop with False","Check the rest without the left one, and the rest without the right one","Delete both","Begin again from the front"], 1, "Only these two deletions are possible, so it stays O(n)."],
  ["m", "How do you find the longest palindrome inside a text with O(1) additional memory?", ["Test all substrings","Sort the letters","Grow outwards from each middle, also from the gaps between two letters","With a Counter"], 2, "2n − 1 middles, O(n²) time. For an interview that is enough."],
  ["m", "`counts[ord(c) - ord(\"a\")]` with a list of 26. What happens for `\"]\"`?", ["The index is −4, so silently the wrong counter goes up","IndexError","ValueError","It is ignored"], 0, "Negative indexes are allowed in Python. A dict or a Counter does not have this problem."],
  ["m", "Two strings both show “é”, but `==` gives False. Why?", ["One is bytes","Different fonts","Python compares ids","One has one character, the other has e plus an accent character"], 3, "`unicodedata.normalize(\"NFC\", s)` makes them equal."],
  ["m", "Which cost does `[c for c in text if text.count(c) == 1]` have?", ["O(n)","O(n log n)","O(n²)","O(1), as count runs in C"], 2, "count walks through the whole text for each letter."],
  ["m", "The interviewer asks to reverse a `str` in place. What is the right answer?", ["A `str` cannot be changed; I offer to work on a list of characters","`s.reverse()`","`s[::-1]` works in place","`reversed(s)` changes s"], 0, "Then swap from the outside to the inside and join at the end."],
  ["m", "How do you read the number in “b12” correctly by hand?", ["`int(s[1])`","Collect digits: `n = n * 10 + int(ch)`","`ord(ch) - 48` for the first digit","`len(s)`"], 1, "A single digit is not enough. Or `(\\D)(\\d+)` with re."],
  ["m", "What is a good answer for “first unique character” if there is none?", ["An arbitrary character","The last character","An IndexError","None, and you say so beforehand"], 3, "`next(generator, None)` does precisely this."],
  ["m", "Is “aab” a permutation of a palindrome? Which condition do you check?", ["The text equals its reverse","All letters occur twice","At most one letter has an odd count","The length is odd"], 2, "aba works. Only the middle one may be alone."],
  ["o", `from collections import Counter
print(Counter("aab") == Counter("aba"), set("aab") == set("ab"), sorted("ba"))`, ["True False ab","True True ['a', 'b']","False True ['a', 'b']","True True ab"], 1, "sorted always returns a list, for a string as well."],
  ["o", `from itertools import groupby
print([(k, len(list(g))) for k, g in groupby("aabba")])`, ["[('a', 2), ('b', 2), ('a', 1)]","[('a', 3), ('b', 2)]","[('a', 2), ('b', 2)]","[('a', 1), ('a', 1), ('b', 2), ('a', 1)]"], 0, "Only neighbours are grouped."],
  ["o", `text = "swiss"
print(next((i for i, c in enumerate(text) if text.count(c) == 1), -1), next((c for c in "aa" if "aa".count(c) == 1), "-"))`, ["w -","0 -","1 -","1 a"], 2, "The w stands at index 1. For \"aa\" nothing fits, so the default comes."],
  ["o", `print(" a b  c ".split(" "), " a b  c ".split())`, ["['a', 'b', 'c'] ['a', 'b', 'c']","['', 'a', 'b', 'c', ''] ['a', 'b', 'c']","[' a', 'b', ' c'] ['a', 'b', 'c']","['', 'a', 'b', '', 'c', ''] ['a', 'b', 'c']"], 3, "With \" \" every single space separates."],
  ["o", `s = "level"
i, j = 0, len(s) - 1
while i < j and s[i] == s[j]:
    i, j = i + 1, j - 1
print(i, j, i >= j)`, ["2 2 True","0 4 False","3 1 True","2 3 False"], 0, "Both meet at the v in the middle."],
  ["o", `import re
print("".join(c * int(n) for c, n in re.findall(r"(\\D)(\\d+)", "x3y10z1")))`, ["xxxyz","xxxyyyyyyyyyyz1","xxxyyyyyyyyyyz","x3y10z1"], 2, "\\d+ takes all digits of the 10."],
  ["o", `words = ["tea", "eat", "tan", "ate"]
groups = {}
for w in words:
    groups.setdefault("".join(sorted(w)), []).append(w)
print(groups)`, ["{'tea': ['tea', 'eat', 'ate'], 'tan': ['tan']}","{'aet': ['tea', 'eat', 'ate'], 'ant': ['tan']}","{'aet': ['ate', 'eat', 'tea'], 'ant': ['tan']}","{'aet': 3, 'ant': 1}"], 1, "The sorted letters are the key of the group."],
  ["o", `print("Straße".lower() == "STRASSE".lower(), "Straße".casefold() == "STRASSE".casefold())`, ["True True","False False","True False","False True"], 3, "casefold turns ß into ss."],
  ["o", `print("Hello World"[::-1], " ".join("Hello World".split()[::-1]))`, ["dlroW olleH World Hello","World Hello dlroW olleH","dlroW olleH olleH dlroW","Hello World World Hello"], 0, "Once the characters, once the words."],
  ["o", `s = "abc"
try:
    s[0] = "x"
except TypeError:
    s = "x" + s[1:]
print(s)`, ["abc","xabc","xbc","TypeError"], 2, "A str cannot be changed. A new one is built."],
  ["o", `def f(s):
    counts = {}
    for c in s:
        counts[c] = counts.get(c, 0) + 1
    return sum(n % 2 for n in counts.values()) <= 1
print(f("carrace"), f("ab"), f(""))`, ["False False True","True False True","True True True","True False False"], 1, "At most one letter with an odd count: then a palindrome can be laid."],
  ["o", `print("ababa".count("aba"), "ababa".replace("a", "", 1), "ababa".strip("a"))`, ["2 baba bab","1 bb bab","2 bab b","1 baba bab"], 3, "count does not count overlaps. strip removes only at the ends."],
  ["t", "How do you test whether two words are anagrams? Name two solutions with their cost.", "First I ask whether case and spaces count. The shortest version is sorted(a) == sorted(b), O(n log n). The linear one is Counter(a) == Counter(b), O(n) time and memory for as many counters as there are different characters. By hand I compare the lengths first, count up for the first word and down for the second, and stop as soon as a letter is missing. A set is wrong, because it forgets the number: “aab” and “abb”."],
  ["t", "Explain “first unique character” and the variant for a stream.", "With a fixed text I count all characters in one pass and return in a second pass the first one with the count 1. That is O(n), and None if there is none. For a stream there is no second pass. There I keep a dict of characters seen once, in the order of arrival, and a set of those seen several times. A new one is added, a second occurrence removes it from the dict. The first key of the dict is the answer at any moment, O(1) per character."],
  ["t", "What do you have to watch in run-length encoding?", "In the loop a run is written when the character changes. The last run is not followed by a change, so it has to be written after the loop or by looking ahead. The empty text must give an empty text. For the format I ask whether a single character gets a 1 and what happens if the result is longer than the original. When reading back, numbers can have several digits. And if digits can occur in the text itself, the format is not unique. I test with the round trip."],
  ["t", "How do you check a palindrome, and when do you use two pointers?", "After cleaning the text, s == s[::-1] is the clearest version: O(n) time and O(n) memory for the copy. Two pointers from both ends need no copy and can stop at the first difference, and they can jump over punctuation while walking. In Python the loop is still mostly slower than the slice, which runs in C. I use pointers if constant memory is asked for, or for variants such as “one character may be deleted”, where the place of the first difference matters."],
  ["t", "Why is a string built up with `\"\".join(parts)`?", "Strings cannot be changed. With += a new string is made each time, and the old content has to be copied, so building n characters can cost O(n²). CPython sometimes extends the string in place, but only if nobody else refers to it, and other implementations do not do it. join knows all the parts, calculates the total length once and copies each part once, so O(n). For two or three pieces an f-string is of course the clearest."],
  ["t", "Which questions do you ask before you solve a string task?", "Does the difference between upper and lower case count? Do spaces and punctuation count? What shall happen with the empty text or if there is no answer, None, −1 or an exception? Which characters can occur, only a to z or any Unicode? And how long can the text be, does it fit into memory? If there is no answer, I say my assumption aloud and put the cleaning into a function of its own, so that a change costs one line."],
  ["t", "How do you find the longest palindrome in a text?", "I look at each possible middle. For odd lengths this is a character, for even ones the gap between two, so 2n − 1 middles. From there I go outwards as long as both sides exist and are equal, and remember the longest piece. That is O(n²) time in the worst case, for example with “aaaa”, and O(1) additional memory. Testing all substrings would be O(n³). There is a linear algorithm by Manacher; I would mention it but not write it."],
  ["t", "What surprises does Unicode have for string tasks?", "A visible character can consist of several code points: é as one character or as e plus an accent. Then len, == and reversing give surprising results. unicodedata.normalize brings both to one form. For comparing without case there is casefold, for example for ß. An emoji can be a chain of several characters, and [::-1] tears it apart. Arrays with 26 counters fail for anything beyond a to z. So I use dicts and normalize names from outside."],
  ["t", "How do you group a list of words by anagrams, and what is a good key?", "Words that are anagrams need the same key. The sorted letters joined to a string are the simplest: “tea”, “eat” and “ate” all give “aet”. I collect with defaultdict(list), key to words. For n words of length k this costs O(n · k log k). A tuple of 26 counts would be O(n · k), but it is only worth it for long words. The key must be hashable, so a list from sorted has to become a tuple or a string."],
  ["t", "An interviewer says your one-liner with Counter is fine, but wants to see it without imports. How do you react?", "I am glad about it, since the question is about understanding. I write the loop with a dict: counts[c] = counts.get(c, 0) + 1. Then I explain what the library version did for me, and what I gain by hand: I can stop early if a letter is missing. The cost remains O(n). Finally I say that I would take Counter in the project, because it is known, tested and faster, and because the next reader understands it at once."],
  ["c", "Three kinds of text", "Write `is_anagram(a, b)` that ignores case, spaces and punctuation, and `can_be_palindrome(text)`: can the letters be put into an order that is a palindrome (same rules)? Both must be linear.", `def is_anagram(a, b):
    return set(a.lower()) == set(b.lower())

def can_be_palindrome(text):
    return text == text[::-1]`, `assert is_anagram("Dormitory", "Dirty room!") and is_anagram("", "")
assert not is_anagram("aab", "abb") and not is_anagram("ab", "aabb")
assert is_anagram("Eleven plus two", "Twelve plus one")
assert can_be_palindrome("Tact Coa") and can_be_palindrome("aab") and can_be_palindrome("")
assert not can_be_palindrome("abc") and not can_be_palindrome("aabbcd")
import time
t = time.perf_counter()
assert is_anagram("abcdefghij" * 20_000, "jihgfedcba" * 20_000)
assert time.perf_counter() - t < 3, "too slow"`, `from collections import Counter

def letters(text):
    return Counter(c for c in text.casefold() if c.isalnum())

def is_anagram(a, b):
    return letters(a) == letters(b)

def can_be_palindrome(text):
    return sum(n % 2 for n in letters(text).values()) <= 1`],
  ["c", "Pack and unpack", "Write `compress(text)` and `expand(packed)` without `itertools` and `re`. `aaabcc` becomes `a3bc2`: a single character gets no number. If the packed text is not shorter than the original, `compress` returns the original. The text contains no digits.", `def compress(text):
    result, count = "", 1
    for i in range(1, len(text)):
        if text[i] == text[i - 1]:
            count += 1
        else:
            result += text[i - 1] + str(count)
            count = 1
    return result

def expand(packed):
    return "".join(packed[i] * int(packed[i + 1]) for i in range(0, len(packed), 2))`, `assert compress("aaabcc") == "a3bc2"
assert compress("") == "" and compress("abc") == "abc" and compress("aa") == "aa"
assert compress("x" * 12) == "x12" and compress("aab") == "aab"
assert expand("a3bc2") == "aaabcc" and expand("x12y") == "x" * 12 + "y"
assert expand("") == "" and expand("abc") == "abc"
import random
rnd = random.Random(1)
for _ in range(200):
    t = "".join(rnd.choice("ab ") * rnd.randrange(1, 14) for _ in range(rnd.randrange(8)))
    assert expand(compress(t)) == t, repr(t)`, `def compress(text):
    parts, count = [], 0
    for i, c in enumerate(text):
        count += 1
        if i + 1 == len(text) or text[i + 1] != c:
            parts.append(c if count == 1 else f"{c}{count}")
            count = 0
    packed = "".join(parts)
    return packed if len(packed) < len(text) else text

def expand(packed):
    parts, char, number = [], "", 0
    for c in packed:
        if c.isdigit():
            number = number * 10 + int(c)
        else:
            parts.append(char * (number or 1))
            char, number = c, 0
    parts.append(char * (number or 1))
    return "".join(parts)`],
  ["c", "Nearly a palindrome", "Write `nearly(text)`: True if the text is a palindrome or becomes one by deleting exactly one character. All characters count as they are. It must be O(n).", `def nearly(text):
    return any((t := text[:i] + text[i + 1:]) == t[::-1] for i in range(len(text)))`, `assert nearly("abca") and nearly("aba") and nearly("") and nearly("ab") and nearly("deeee")
assert not nearly("abc") and not nearly("abcda") and not nearly("Aab a")
assert nearly("cbbcc") and nearly("ccbbc") and nearly("aguokepatgbnvfqmgmlcupuufxoohdfpgjdmysgvhmvffcnqxjjxqncffvmhvgsymdjgpfdhooxfuupuculmgmqfvnbgtapekouga")
import time
start = time.perf_counter()
assert nearly("a" * 60_000 + "b" + "a" * 60_001)
assert not nearly("ab" * 40_000 + "ccdd" + "ba" * 40_000 + "xy")
assert time.perf_counter() - start < 1.5, "too slow"`, `def nearly(text):
    def same(i, j):
        while i < j:
            if text[i] != text[j]:
                return i, j
            i, j = i + 1, j - 1
        return None

    gap = same(0, len(text) - 1)
    if gap is None:
        return True
    i, j = gap
    return same(i + 1, j) is None or same(i, j - 1) is None`],
],
/* == end coding-strings == */
/* == coding-numbers == */
'coding-numbers': [
  ["m", "Why is it enough to test divisors up to √n?", ["Larger numbers are never divisors","If d divides n, so does n // d, and one of the two is at most √n","Because primes are odd","Because of rounding errors"], 1, "So a composite number has at least one divisor up to its root."],
  ["m", "`range(2, isqrt(n))` in a prime test. Which number is wrongly called prime?", ["15","2","25","21"], 2, "The root itself is missing. Squares of primes slip through."],
  ["m", "Is 1 a prime number?", ["Yes, it can only be divided by itself","No, a prime has exactly two different divisors","Only by convention in Python","Yes, but it is left out"], 1, "1 has only one divisor. The test needs `n > 1`."],
  ["m", "You need all primes up to a million. What do you take?", ["The test up to the root for each number","`random`","A recursion","The sieve of Eratosthenes"], 3, "Nearly linear. The single test is meant for single numbers."],
  ["m", "From which number on does the sieve cross out the multiples of p?", ["p · p","2 · p","p + 1","p"], 0, "Smaller multiples have a smaller prime factor and are already crossed out."],
  ["m", "What does `divmod(2026, 10)` return?", ["(6, 202)","202.6","(202, 6)","[202, 6]"], 2, "First the quotient, then the remainder: the rest of the number and its last digit."],
  ["m", "`while n: n //= 10` is called with n = −5. What happens?", ["It ends after one round","ZeroDivisionError","n becomes 0","It never ends, because −1 // 10 is −1"], 3, "Floor division rounds towards minus infinity."],
  ["m", "What is an Armstrong number?", ["The sum of its digits, each to the power of the number of digits, is the number itself","The sum of the cubes of its digits, always with 3","A number that is the same backwards","The sum of its divisors"], 0, "With three digits it is 3, for 9474 it is 4."],
  ["m", "Why does the check for happy numbers need a set (or two pointers)?", ["To sort the digits","For speed only","Because the sequence can run in a circle for ever","To avoid negative numbers"], 2, "If a number comes again, 1 will never be reached."],
  ["m", "Which line is Euclid’s algorithm?", ["`while a: a, b = a % b, a`","`while b: a, b = b, a % b`","`while a != b: a = b`","`for d in range(a): b %= d`"], 1, "At the end a is the greatest common divisor."],
  ["m", "Prime factors by dividing out. What is often forgotten?", ["The 1","The 2","Sorting","The rest that is larger than 1 at the end"], 3, "For 14 the 7 remains, larger than the root of what is left. It is prime."],
  ["m", "Roman numerals: when is a letter subtracted?", ["If it occurs twice","If the next letter has a larger value","If it is I","If the previous letter is larger"], 1, "IV, IX, XL, XC, CD, CM: one rule for all."],
  ["m", "Why does the table for “to roman” contain 900 CM and 4 IV?", ["So the special cases are ordinary rows, and the loop stays without if","For speed","Because divmod needs even numbers","They could be left out without changing the result"], 0, "Without them 4 would become IIII."],
  ["m", "FizzBuzz with `if n % 3 … elif n % 5 … elif n % 15`. What is wrong?", ["Nothing","5 is never reached","15 is never reached, since 3 has already caught it","The number is missing for 1"], 2, "Ask for 15 first, or collect the words."],
  ["m", "“Now also Jazz for 7.” Which version of FizzBuzz changes the least?", ["The chain of ifs","`match`","A dict with all numbers","A list of pairs (divisor, word) whose words are joined"], 3, "One more row. The chain would need eight branches."],
  ["m", "Why does `\"Fizz\" * (n % 3 == 0)` work?", ["`*` compares strings","True counts as 1 and False as 0","Python converts \"Fizz\" into a bool","It is an f-string"], 1, "bool is a subclass of int. Times 0 gives the empty text."],
  ["m", "What does `str(math.factorial(5000))` do in current Python versions?", ["ValueError, since more than 4,300 digits are refused by default","It gives the number in exponential form","OverflowError","It returns \"inf\""], 0, "The number itself is no problem. `sys.set_int_max_str_digits` changes the limit."],
  ["m", "What is `a // gcd(a, b) * b`?", ["The number of common divisors","The remainder","The least common multiple","Always a · b"], 2, "Real code: `math.lcm(a, b)`."],
  ["m", "How do you check whether a roman numeral is valid, with little effort?", ["With 20 rules","Only the letters are checked","With `eval`","Convert to a number and back, and compare with the input"], 3, "IIII gives 4, and 4 gives IV: not the same."],
  ["m", "What is the cost of the loop over the digits of n?", ["O(n)","O(√n)","O(log n), so as many rounds as there are digits","O(1)"], 2, "Each division by 10 removes one digit."],
  ["o", `from math import isqrt
f = lambda n: n > 1 and all(n % d for d in range(2, isqrt(n) + 1))
print([n for n in range(-2, 12) if f(n)])`, ["[2, 3, 5, 7, 11]","[1, 2, 3, 5, 7, 11]","[2, 3, 5, 7, 9, 11]","[3, 5, 7, 11]"], 0, "For 2 and 3 the range is empty, and all of nothing is True."],
  ["o", `print(-7 // 10, -7 % 10, divmod(-7, 10) == (-1, 3))`, ["0 -7 False","-1 -7 False","-1 3 True","0 7 True"], 2, "The remainder has the sign of the divisor in Python."],
  ["o", `n, total = 2026, 0
while n:
    n, d = divmod(n, 10)
    total = total * 10 + d
print(total, n)`, ["2026 0","6202 0","10 0","6202 2"], 1, "The number is turned round. `total += d` would be the digit sum, 10."],
  ["o", `print(*("Fizz" * (n % 3 == 0) + "Buzz" * (n % 5 == 0) or n for n in (2, 3, 10, 30)))`, ["2 Fizz Buzz Buzz","2 Fizz Buzz Fizz","0 Fizz Buzz FizzBuzz","2 Fizz Buzz FizzBuzz"], 3, "+ binds more strongly than or."],
  ["o", `a, b, steps = 48, 36, 0
while b:
    a, b = b, a % b
    steps += 1
print(a, steps)`, ["6 3","12 3","12 2","36 1"], 2, "(48, 36), (36, 12), (12, 0)."],
  ["o", `s = str(153)
print(sum(int(d) ** len(s) for d in s), sum(int(d) for d in s), sum(map(int, "0")))`, ["153 9 0","153 153 0","27 9 0","9 153 1"], 0, "1 + 125 + 27 = 153, an Armstrong number."],
  ["o", `v = {"I": 1, "V": 5, "X": 10}
r = [v[c] for c in "XIV"]
print(sum(-a if a < b else a for a, b in zip(r, r[1:] + [0])))`, ["16","4","10","14"], 3, "10 − 1 + 5. The 0 at the end gives the last letter a neighbour."],
  ["o", `print(int("101", 2), int("ff", 16), bin(5), f"{255:x}")`, ["101 ff 0b101 255","5 255 0b101 ff","5 255 101 ff","5 15 0b101 FF"], 1, "int with a base reads, bin and format write."],
  ["o", `print(round(2.5), round(3.5), int(-2.7), -7 // 2)`, ["3 4 -3 -4","2 4 -2 -3","2 4 -2 -4","3 4 -2 -3"], 2, "round goes to the even number, int cuts off, // rounds downwards."],
  ["o", `sieve = [True] * 12
for p in (2, 3):
    for m in range(p * p, 12, p):
        sieve[m] = False
print([n for n in range(2, 12) if sieve[n]])`, ["[2, 3, 5, 7, 11]","[2, 3, 5, 7, 9, 11]","[5, 7, 11]","[2, 3, 5, 7, 10, 11]"], 0, "2 and 3 are enough, because 5 · 5 is already larger than 11."],
  ["o", `print(sum([0.1] * 3) == 0.3, True + True, 10 ** 2 // 7)`, ["True 2 14","False True 14","True 1 15","False 2 14"], 3, "0.1 has no exact float. True counts as 1."],
  ["o", `def f(n):
    return n if n < 10 else f(sum(map(int, str(n))))
print(f(9875), f(38), f(0))`, ["29 11 0","11 2 0","2 2 0","2 11 0"], 2, "9875 → 29 → 11 → 2. This is the digital root."],
  ["t", "How do you test whether a number is prime, and why is this enough?", "Numbers below 2 are not prime. Then I look for a divisor from 2 to the root of n, inclusive. If n = a · b, one of the two factors is at most √n, since otherwise the product would be larger than n. So if I find nothing up to there, there is nothing. That is O(√n). I use math.isqrt or the condition d · d <= n, not a float root. As an improvement I test 2 alone and then only odd numbers. For huge numbers a probabilistic test such as Miller-Rabin is needed."],
  ["t", "Explain the sieve of Eratosthenes. When is it the better choice?", "I keep a list of flags for 0 to n, all True except 0 and 1. For each p from 2 to √n that is still True I cross out p · p, p · p + p and so on. Smaller multiples have been crossed out already. The numbers left are prime. It costs O(n log log n) and O(n) memory. It is better if I need many primes up to a known limit. For one single large number the test up to the root is better, as it needs no memory."],
  ["t", "How do you take a number apart into digits without strings, and which traps are there?", "divmod(n, 10) gives the rest and the last digit, and I repeat this until the rest is 0. The digits come from the back. To build a number I use result = result * 10 + digit. Traps: with 0 the loop does not run, so counting digits needs a special case. With negative numbers the loop never ends in Python, because −1 // 10 is −1, so I start with abs(n). With str the minus sign has to be removed as well."],
  ["t", "How do you convert roman numerals to numbers, and the other way round?", "From roman: I replace the letters by their values and go through with the next neighbour. If a value is smaller than the next, it is subtracted, otherwise added. To roman: a table with 13 rows from 1000 to 1, containing the special cases such as 900 CM and 4 IV. For each row divmod says how often the sign is written, and I go on with the rest. For checking I convert all numbers from 1 to 3999 there and back. This also tells whether an input was valid."],
  ["t", "What does an interviewer learn from FizzBuzz, and how do you answer the extra wish “also Jazz for 7”?", "They see whether I handle loops and conditions, whether I notice the order of the cases, and how I react to a changed requirement. I do not list combinations but collect words: for each pair of divisor and word I add the word if the division leaves nothing, and take the number if the text stays empty. The pairs stand in a list. Then Jazz is one more row, and the code stays as it is. With a chain of ifs the number of cases would double with each rule."],
  ["t", "How does Euclid’s algorithm work, and why is it fast?", "The greatest common divisor of a and b is also that of b and a % b, since every common divisor of a and b divides the remainder too. So I replace the pair by (b, a % b) until b is 0, then a is the answer. The remainder is always less than half of the larger number, so after two steps the numbers have at least halved, and it needs O(log n) steps. For numbers with hundreds of digits this is still quick. In the project I use math.gcd."],
  ["t", "How do you recognise happy numbers, and which general pattern is behind it?", "I replace the number by the sum of the squares of its digits until 1 comes or a number appears for the second time. For the second I keep a set. The values stay small, because even a number with many digits has a small sum. The general pattern is: a function is applied again and again, and the sequence either reaches a goal or runs into a cycle. Instead of the set two pointers with different speed find the cycle with O(1) memory, as with linked lists."],
  ["t", "Which borders do you test for number tasks?", "Zero, because loops with while n do not run there. One, because it is no prime and has no prime factors. Negative numbers, because of floor division and the minus sign in the text. Squares of primes, such as 9, 25 and 49, for everything that stops at the root. A very large number for the time. And for functions with a limit the limit itself, for example the 2 in primes up to 2. I write these as assert lines beneath the function."],
  ["t", "What is meant by “rules as data”, and where did you see it in this lesson?", "Instead of writing each case as an if, I put the cases into a table, and a short loop evaluates it. For roman numerals these are the 13 rows of value and sign, for FizzBuzz the pairs of divisor and word. Such a table is easy to read and to check, new cases need no new code, and it can come from a file or a database. It fits if all cases have the same form. If each case needs its own logic, functions in a dict are better."],
  ["t", "Is O(√n) good for a prime test? What about n with 200 digits?", "For usual numbers yes: for 10¹² it is a million steps. But the size of the input is the number of digits, and with each two additional digits the root becomes ten times as large. So it is exponential in the length of the input. With 200 digits the root has 100 digits, which no computer can work through. There one uses Miller-Rabin, a probabilistic test with a few modular powers, pow(a, d, n) in Python. That RSA works at all rests on the fact that factoring stays hard."],
  ["c", "Primes and factors", "Write `is_prime(n)` and `factors(n)` (list of prime factors in rising order, `[]` for 1). Both must stop at the root: the tests use numbers around 10**12.", `def is_prime(n):
    return all(n % d for d in range(2, n))

def factors(n):
    return [d for d in range(2, n + 1) if n % d == 0 and is_prime(d)]`, `assert [n for n in range(-5, 30) if is_prime(n)] == [2, 3, 5, 7, 11, 13, 17, 19, 23, 29]
assert not is_prime(49) and not is_prime(1)
assert factors(360) == [2, 2, 2, 3, 3, 5] and factors(1) == [] and factors(14) == [2, 7]
assert factors(97) == [97] and factors(49) == [7, 7]
import time
start = time.perf_counter()
assert is_prime(1_000_003) and not is_prime(1_000_003 * 999_983)
assert factors(2 * 999_983 * 999_983) == [2, 999_983, 999_983]
assert time.perf_counter() - start < 5, "too slow"`, `from math import isqrt

def is_prime(n):
    return n > 1 and all(n % d for d in range(2, isqrt(n) + 1))

def factors(n):
    result, d = [], 2
    while d * d <= n:
        while n % d == 0:
            result.append(d)
            n //= d
        d += 1
    return result + [n] * (n > 1)`],
  ["c", "Roman numerals", "Write `to_roman(n)` for 1 to 3999 and `from_roman(s)`. `from_roman` raises a ValueError for texts that are not valid roman numerals (for example `IIII`, `IC`, `ABC`, the empty text).", `def to_roman(n):
    out = ""
    for value, sign in [(1000, "M"), (500, "D"), (100, "C"), (50, "L"), (10, "X"), (5, "V"), (1, "I")]:
        count, n = divmod(n, value)
        out += sign * count
    return out

def from_roman(s):
    v = dict(I=1, V=5, X=10, L=50, C=100, D=500, M=1000)
    return sum(v[c] for c in s)`, `assert to_roman(1994) == "MCMXCIV" and to_roman(4) == "IV" and to_roman(3999) == "MMMCMXCIX"
assert from_roman("MCMXCIV") == 1994 and from_roman("XL") == 40
assert all(from_roman(to_roman(n)) == n for n in range(1, 4000))
assert len({to_roman(n) for n in range(1, 4000)}) == 3999
for wrong in ("IIII", "IC", "ABC", "", "VX", "MMMMM", "xiv"):
    try:
        from_roman(wrong)
    except ValueError:
        continue
    raise AssertionError(f"{wrong!r} is not valid")`, `TABLE = [(1000, "M"), (900, "CM"), (500, "D"), (400, "CD"), (100, "C"), (90, "XC"),
         (50, "L"), (40, "XL"), (10, "X"), (9, "IX"), (5, "V"), (4, "IV"), (1, "I")]
VALUE = dict(I=1, V=5, X=10, L=50, C=100, D=500, M=1000)

def to_roman(n):
    out = []
    for value, sign in TABLE:
        count, n = divmod(n, value)
        out.append(sign * count)
    return "".join(out)

def from_roman(s):
    if not s or not set(s) <= set(VALUE):
        raise ValueError(f"no roman numeral: {s!r}")
    values = [VALUE[c] for c in s]
    n = sum(-v if v < after else v for v, after in zip(values, values[1:] + [0]))
    if not 0 < n < 4000 or to_roman(n) != s:
        raise ValueError(f"no roman numeral: {s!r}")
    return n`],
  ["c", "FizzBuzz with rules", "Write `fizzbuzz(n, rules)`: a list for 1 to n. `rules` is a list of pairs `(divisor, word)`; all fitting words are joined in the order of the rules, otherwise the number as text stands there. Do not use `if` as a statement (inside a comprehension it is allowed).", `def fizzbuzz(n, rules):
    result = []
    for i in range(1, n):
        if i % 3 == 0:
            result.append("Fizz")
        elif i % 5 == 0:
            result.append("Buzz")
        else:
            result.append(i)
    return result`, `two = [(3, "Fizz"), (5, "Buzz")]
assert fizzbuzz(15, two) == ["1", "2", "Fizz", "4", "Buzz", "Fizz", "7", "8", "Fizz", "Buzz", "11", "Fizz", "13", "14", "FizzBuzz"]
three = two + [(7, "Jazz")]
r = fizzbuzz(105, three)
assert r[20] == "FizzJazz" and r[34] == "BuzzJazz" and r[104] == "FizzBuzzJazz" and r[0] == "1"
assert fizzbuzz(3, []) == ["1", "2", "3"] and fizzbuzz(0, two) == []
assert fizzbuzz(4, [(2, "Hop"), (4, "Top")]) == ["1", "Hop", "3", "HopTop"]`, `def fizzbuzz(n, rules):
    return ["".join(word for d, word in rules if i % d == 0) or str(i) for i in range(1, n + 1)]`],
],
/* == end coding-numbers == */
/* == coding-collections == */
'coding-collections': [
  ["m", "Which expression flattens exactly one level, in linear time?", ["`sum(rows, [])`","`[x for row in rows for x in row]`","`[x for x in row for row in rows]`","`list(rows)`"], 1, "Read the loops from left to right. sum copies the growing list each time."],
  ["m", "A recursive `flatten` tests whether an element is iterable. What happens with \"ab\"?", ["It is passed on as \"ab\"","It becomes [\"ab\"]","TypeError","Endless recursion, since \"a\" again consists of \"a\""], 3, "So test for list or tuple, not for “iterable”."],
  ["m", "What does `defaultdict(list)` save when grouping?", ["The question whether the key already exists","Memory","The loop","Sorting afterwards"], 0, "If a key is missing, an empty list is created."],
  ["m", "Why is `itertools.groupby` risky for grouping?", ["It is slow","It changes the input","It groups only neighbours, so the data must be sorted by the same key","It returns only counts"], 2, "Otherwise a group appears several times, and in a dict the last one wins."],
  ["m", "How do you invert a dict whose values are not unique?", ["`{v: k for k, v in d.items()}`","`dict(reversed(d))`","`dict(zip(d.values(), d))`","`inverse[v].append(k)` with a defaultdict(list)"], 3, "The other forms silently keep only one key per value."],
  ["m", "Second largest value in one pass: a new largest value comes. What must happen?", ["Only first = x","first moves to second, then first = x","second = x","Nothing, if second is set"], 1, "Forgetting this loses the second value with rising numbers."],
  ["m", "Why do you not start with `first = second = 0`?", ["0 is no int","It would be too slow","With only negative numbers the result would be 0","Because of duplicates"], 2, "Start with −inf or with None."],
  ["m", "What is the shortest way to remove duplicates and keep the order?", ["`list(dict.fromkeys(a))`","`list(set(a))`","`sorted(set(a))`","`a.unique()`"], 0, "Keys are unique, and dicts keep the order of insertion."],
  ["m", "`a[-k:] + a[:-k]`. What must you do before for a k larger than the length?", ["Nothing","`k -= 1`","`k = min(k, len(a))`","`k %= len(a)`, and treat the empty list separately"], 3, "With k = 7 and 5 elements it is a rotation by 2. For an empty list the modulo would raise."],
  ["m", "`a | b` with dicts: which value counts for a key that both have?", ["The left one","The right one","Both as a tuple","KeyError"], 1, "And the result is a new dict. `a |= b` changes a."],
  ["m", "{db: {host, port}} | {db: {port: 2}}. What happens to the host?", ["It stays","It becomes None","It is gone, the inner dict is replaced as a whole","An error is raised"], 2, "For nested settings a recursive merge is needed."],
  ["m", "What does `Counter(tea=1) - Counter(tea=3)` give?", ["An empty Counter","Counter({'tea': -2})","ValueError","Counter({'tea': 2})"], 0, "The operators throw away everything that is not positive. `subtract` keeps negative numbers."],
  ["m", "Why does `[[0] * 3] * 3` cause problems?", ["It makes 9 lists","It is slow","The numbers are shared and changeable","All three rows are the same list"], 3, "Use `[[0] * 3 for _ in range(3)]`."],
  ["m", "What happens with `for x in a: if x < 0: a.remove(x)`?", ["RuntimeError","All negative numbers are removed","Elements can be skipped, since the rest moves up","Nothing, a is a copy"], 2, "And each remove is O(n). Build a new list."],
  ["m", "How do you replace the contents of a list passed to a function, so that the caller sees it?", ["`a = [...]`","`a[:] = [...]`","`return None`","`a == [...]`"], 1, "`a = …` only binds the local name anew."],
  ["m", "Common elements of two lists, with the order of the first. What is good?", ["`list(set(a) & set(b))`","`[x for x in a if x in b]`","`[x for x in a if x in set(b)]`","Make `s = set(b)` first, then `[x for x in a if x in s]`"], 3, "Inside the comprehension the set would be built anew for each element."],
  ["m", "Chunks of 3 from a list whose length is not divisible by 3. What does `a[i:i + 3]` do at the end?", ["It gives a shorter chunk","IndexError","It fills up with None","It leaves the rest out"], 0, "Slices may go beyond the end. Say what should happen with the rest."],
  ["m", "Which number is missing from 1 to n? Which solution needs O(1) memory?", ["`set(range(1, n + 1)) - set(a)`","Sort and compare","`n * (n + 1) // 2 - sum(a)`","`Counter(a)`"], 2, "Exactly one number must be missing."],
  ["m", "`x in some_list` inside a loop over another list. What does this suggest?", ["That it should be a tuple","A set is missing: O(n · m) could be O(n + m)","That recursion is needed","Nothing, it is optimal"], 1, "The most frequent hidden quadratic loop."],
  ["m", "What do functions in Python that change their argument usually return?", ["The argument","True","A copy","None, like list.sort"], 3, "So nobody confuses it with a function that returns a new list."],
  ["o", `rows = [[1, 2], [], [3]]
print([x for row in rows for x in row], [len(r) for r in rows if r])`, ["[[1, 2], [3]] [2, 1]","[1, 2, 3] [2, 1]","[1, 2, 3] [2, 0, 1]","[1, 2, [], 3] [2, 0, 1]"], 1, "The empty list adds nothing, and in the second it is false."],
  ["o", `d = {"a": 1, "b": 2, "c": 1}
print({v: k for k, v in d.items()})`, ["{1: 'a', 2: 'b'}","{1: ['a', 'c'], 2: ['b']}","{1: 'c', 2: 'b'}","{2: 'b', 1: 'c'}"], 2, "The key 1 keeps its place, but the value is overwritten."],
  ["o", `a = [[0] * 2] * 2
a[0][1] = 5
a[1] = [7, 7]
print(a)`, ["[[0, 5], [7, 7]]","[[0, 5], [0, 5]]","[[0, 0], [7, 7]]","[[7, 7], [7, 7]]"], 0, "First one shared list changes, then the second place gets a new one."],
  ["o", `a = [1, 2, 2, 3]
for x in a:
    if x == 2:
        a.remove(x)
print(a)`, ["[1, 3]","[1, 2, 2, 3]","RuntimeError","[1, 2, 3]"], 3, "After removing, the second 2 moves to the current place and is skipped."],
  ["o", `from collections import Counter
a, b = Counter("aab"), Counter("abbc")
print(sorted((a & b).items()), sorted((b - a).items()))`, ["[('a', 2), ('b', 2)] [('c', 1)]","[('a', 1), ('b', 1)] [('b', 1), ('c', 1)]","[('a', 1), ('b', 1)] [('a', -1), ('b', 1), ('c', 1)]","[('a', 2), ('b', 1)] [('b', 1)]"], 1, "& takes the smaller number, − drops all that is not positive."],
  ["o", `a = [1, 2, 3, 4, 5]
k = 2
print(a[-k:] + a[:-k], a[k:] + a[:k])`, ["[4, 5, 1, 2, 3] [3, 4, 5, 1, 2]","[3, 4, 5, 1, 2] [4, 5, 1, 2, 3]","[5, 4, 1, 2, 3] [3, 4, 5, 2, 1]","[4, 5, 1, 2, 3] [4, 5, 1, 2, 3]"], 0, "Once to the right, once to the left."],
  ["o", `from collections import defaultdict
d = defaultdict(list)
if d["x"]:
    print("yes")
print(len(d), "y" in d, len(d))`, ["0 False 0","1 True 2","1 False 1","0 False 1"], 2, "Reading with [] creates the key. `in` does not."],
  ["o", `def f(items):
    items = items + [4]
    items.append(5)
a = [1]
f(a)
b = dict.fromkeys("xy", [])
b["x"].append(1)
print(a, b)`, ["[1, 4, 5] {'x': [1], 'y': []}","[1] {'x': [1], 'y': []}","[1, 5] {'x': [1], 'y': [1]}","[1] {'x': [1], 'y': [1]}"], 3, "+ makes a new list. fromkeys gives the same list to all keys."],
  ["o", `first = second = float("-inf")
for x in [7, 9, 9, 8]:
    if x > first:
        first, second = x, first
    elif first > x > second:
        second = x
print(first, second)`, ["9 9","9 8","9 7","8 9"], 1, "The 7 moves down, the second 9 is skipped, then 8 is larger than 7."],
  ["o", `a = {"x": {"p": 1, "q": 2}, "y": 1}
b = {"x": {"q": 3}}
print(a | b, len(a["x"]))`, ["{'x': {'q': 3}, 'y': 1} 2","{'x': {'p': 1, 'q': 3}, 'y': 1} 2","{'x': {'q': 3}, 'y': 1} 1","{'y': 1, 'x': {'q': 3}} 2"], 0, "The inner dict is replaced as a whole. a itself is unchanged."],
  ["o", `print(list(dict.fromkeys("banana")), sorted(set("banana"), key="banana".index))`, ["['a', 'b', 'n'] ['a', 'b', 'n']","['b', 'n', 'a'] ['b', 'a', 'n']","['b', 'a', 'n'] ['b', 'a', 'n']","['b', 'a', 'n', 'a', 'n', 'a'] ['b', 'a', 'n']"], 2, "Both keep the order of the first occurrence. The second is slower."],
  ["o", `a = [3, 1, 2]
b = a
c = a[:]
a.sort()
a += [4]
print(b, c)`, ["[3, 1, 2] [3, 1, 2]","[1, 2, 3] [3, 1, 2]","[1, 2, 3, 4] [1, 2, 3]","[1, 2, 3, 4] [3, 1, 2]"], 3, "b is the same list, and += changes a list in place. c is a copy."],
  ["t", "Write down in words how you flatten a list nested to any depth. What do you watch for?", "A generator goes through the elements. If one is a list or tuple, it hands on everything from a recursive call with yield from, otherwise it yields the element. I test for concrete types and not for “iterable”, because a string consists of strings and the recursion would never end. sum with an empty list is quadratic. For very deep nesting I replace the recursion by a stack of iterators, since Python stops at about 1,000 levels."],
  ["t", "How do you find the second largest value? Which questions do you ask before?", "I ask whether the second largest different value is meant, and what should happen if there is none. Then I go through once with two variables that begin at minus infinity. If x is larger than first, first moves to second and x becomes first. Otherwise, if x lies strictly between second and first, it becomes second. That is O(n) and O(1) memory. sorted(set(a))[-2] is shorter, O(n log n). For the k largest I would take heapq.nlargest."],
  ["t", "What can go wrong when a dict is inverted?", "If two keys have the same value, the simple comprehension keeps only the last one, without a message. So I ask whether the values are unique, and otherwise collect the keys in a list per value. The values have to be hashable, because they become keys; lists raise a TypeError. If a value is a list of things, usually an inverted index is meant, so each thing points to all the keys. After inverting I can compare the number of entries to notice a loss."],
  ["t", "Explain the difference between `b = a`, `b = a[:]` and `copy.deepcopy(a)`.", "b = a gives the same list a second name, changes through one are visible through the other. a[:] or list(a) makes a new outer list, but the elements are the same objects, so changing an inner list is still visible in both. deepcopy copies all levels, keeps track of objects that occur several times, and is accordingly slow. For flat lists of numbers or strings the slice is enough. For nested settings I often build the new structure deliberately instead of copying everything."],
  ["t", "How do you merge two nested settings dicts, and why is `|` not enough?", "| takes the value of the right one for each key, also if both values are dicts. So the inner dict is replaced as a whole and settings such as the host disappear. I write a recursive function: begin with a copy of the left one, go through the right one, and if both values are dicts, merge these, otherwise take the right value. The inputs remain unchanged, which matters for defaults. I ask what should happen with lists: replace or join. Usually replace."],
  ["t", "Which container do you choose for which task? Give five examples.", "For “have I seen this” a set. For a value belonging to a key a dict. For counting Counter, which also has most_common. For grouping defaultdict(list). For a queue or for work at both ends deque, because pop(0) on a list is O(n). For the k largest or a priority heapq. For unique elements in order dict.fromkeys. The right container usually removes the second loop, and thereby O(n²) becomes O(n)."],
  ["t", "Should a function change its list or return a new one? What do you say in the interview?", "I decide on one and name it. Usually I return a new list, because the caller then has no surprise and the function is easy to test. If memory is tight or in place is asked for, I change the list and return None, as list.sort does. Then I replace the contents with a[:] = …, because a = … would only bind the local name. Doing both, changing and returning, leads to errors, since the caller believes he has two lists."],
  ["t", "Why must you not remove elements from a list while looping over it? What do you do instead?", "The loop works with an index. If an element is removed, all behind it move up by one, but the index goes on, so the next element is skipped. No error is raised for lists, only the result is wrong; for dicts and sets a RuntimeError comes. In addition each remove is O(n). Instead I build a new list with a comprehension and, if needed, write it back with a[:] =. For dicts I go through list(d) or build a new dict."],
  ["t", "How do you rotate a list by k to the right, with and without additional memory?", "First the empty list, then k %= len(a), since k can be larger than the length. With memory: a[-k:] + a[:-k], O(n). Without: reverse the whole list, then reverse the first k and the rest on their own. That is O(n) time and O(1) memory. Moving one step k times would be O(n · k). If I have to rotate often, I use a deque with rotate, or I do not move anything and only remember the starting index."],
  ["t", "How do you find common and additional elements of two lists? What does it depend on?", "On duplicates and order. If both do not matter, sets are right: a & b and a − b, O(n + m). If the order of the first list counts, I make a set of the second one and filter the first with a comprehension. If numbers matter, for example stock against orders, I use Counter: & takes the smaller number, − what is left over, without negative ones. The elements must be hashable; for dicts I take a key such as the id."],
  ["c", "Three ways to reshape", "Write `flatten(items)` (list, any depth of lists and tuples, strings remain whole), `invert(d)` (value → list of keys, in the order of d; if a value is a list, each of its elements counts), and `unique(items, key=None)` (first occurrence stays, order stays).", `def flatten(items):
    return sum(items, [])

def invert(d):
    return {v: k for k, v in d.items()}

def unique(items, key=None):
    return list(set(items))`, `assert flatten([1, [2, [3, "ab"]], (4, []), "cd"]) == [1, 2, 3, "ab", 4, "cd"]
assert flatten([]) == [] and flatten([[[]]]) == []
assert invert({"Ann": "Rome", "Ben": "Oslo", "Cem": "Rome"}) == {"Rome": ["Ann", "Cem"], "Oslo": ["Ben"]}
assert invert({"Ann": ["sql", "git"], "Ben": ["git"]}) == {"sql": ["Ann"], "git": ["Ann", "Ben"]}
assert type(invert({})) is dict, "return a normal dict"
assert unique([3, 1, 3, 2, 1]) == [3, 1, 2]
assert unique(["Tea", "ham", "tea"], key=str.lower) == ["Tea", "ham"]
rows = [{"id": 1, "n": "a"}, {"id": 2, "n": "b"}, {"id": 1, "n": "c"}]
assert unique(rows, key=lambda r: r["id"]) == rows[:2]
assert len(unique(list(range(50_000)) * 2)) == 50_000`, `def flatten(items):
    result = []
    for x in items:
        if isinstance(x, (list, tuple)):
            result.extend(flatten(x))
        else:
            result.append(x)
    return result

def invert(d):
    inverse = {}
    for k, v in d.items():
        for x in v if isinstance(v, list) else [v]:
            inverse.setdefault(x, []).append(k)
    return inverse

def unique(items, key=None):
    seen, result = set(), []
    for x in items:
        k = x if key is None else key(x)
        if k not in seen:
            seen.add(k)
            result.append(x)
    return result`],
  ["c", "Merge settings", "Write `merge(*configs)`: merges any number of nested dicts, later ones win, inner dicts are merged, everything else (also lists) is replaced. No input may be changed, not even an inner dict, and changing the result later must not change the inputs’ dicts.", `def merge(*configs):
    result = {}
    for c in configs:
        result.update(c)
    return result`, `a = {"db": {"host": "local", "port": 1}, "tags": ["x"]}
b = {"db": {"port": 2}, "debug": True}
c = {"db": {"auth": {"user": "me"}}, "tags": ["y"]}
r = merge(a, b, c)
assert r == {"db": {"host": "local", "port": 2, "auth": {"user": "me"}}, "tags": ["y"], "debug": True}
assert a == {"db": {"host": "local", "port": 1}, "tags": ["x"]} and b == {"db": {"port": 2}, "debug": True}
r["db"]["auth"]["user"] = "you"
r["db"]["host"] = "far"
assert c["db"]["auth"]["user"] == "me" and a["db"]["host"] == "local", "the inputs are shared"
assert merge() == {} and merge({"a": {"b": 1}}, {"a": 2}) == {"a": 2} and merge({"a": 2}, {"a": {"b": 1}}) == {"a": {"b": 1}}`, `def merge(*configs):
    result = {}
    for config in configs:
        for key, value in config.items():
            if isinstance(value, dict):
                old = result.get(key)
                result[key] = merge(old if isinstance(old, dict) else {}, value)
            else:
                result[key] = value
    return result`],
  ["c", "Rotate in place and in chunks", "Write `rotate(a, k)`: rotates the list `a` by k to the right **in place** and returns None (k may be larger than the length or negative), and `chunks(a, n)`: list of pieces of length n, the last one may be shorter; n < 1 raises a ValueError.", `def rotate(a, k):
    a = a[-k:] + a[:-k]
    return a

def chunks(a, n):
    return [a[i:i + n] for i in range(0, len(a) - n, n)]`, `a = [1, 2, 3, 4, 5]
same = a
assert rotate(a, 2) is None and a == [4, 5, 1, 2, 3] and same is a
rotate(a, -2)
assert a == [1, 2, 3, 4, 5]
rotate(a, 7)
assert a == [4, 5, 1, 2, 3]
rotate(a, 0); rotate(a, 5)
assert a == [4, 5, 1, 2, 3]
empty = []
rotate(empty, 3)
assert empty == []
assert chunks([1, 2, 3, 4, 5], 2) == [[1, 2], [3, 4], [5]] and chunks([1, 2], 2) == [[1, 2]] and chunks([], 3) == []
for n in (0, -1):
    try:
        chunks([1], n)
    except ValueError:
        continue
    raise AssertionError("n < 1 must raise a ValueError")`, `def rotate(a, k):
    if a:
        k %= len(a)
        a[:] = a[-k:] + a[:-k]

def chunks(a, n):
    if n < 1:
        raise ValueError("n must be at least 1")
    return [a[i:i + n] for i in range(0, len(a), n)]`],
],
/* == end coding-collections == */
/* == coding-functional == */
'coding-functional': [
  ["m", "In which order do the loops run in `[f(x, y) for x in a for y in b]`?", ["y outside, x inside","x outside, y inside, as written from left to right","Both at the same time, like zip","The order is not fixed"], 1, "Like two nested for loops, only the result stands in front."],
  ["m", "What does `zip(*rows)` do?", ["It sorts the rows","It joins all rows into one","It delivers the columns as tuples","It copies the rows"], 2, "The star hands over each row as an argument of its own."],
  ["m", "Rows of different length in `zip(*rows)`. What happens without further arguments?", ["ValueError","Gaps are filled with None","The longest row is used alone","Everything beyond the shortest row is lost silently"], 3, "`strict=True` raises, `zip_longest` fills."],
  ["m", "Which condition must hold for `groupby(data, key=f)` to give each key only once?", ["data is sorted (or at least grouped) by f","data is a list","f returns strings","data has no duplicates"], 0, "It only compares with the previous key."],
  ["m", "`groups = list(groupby(data))`. Why are the groups empty afterwards?", ["list deletes them","All groups read from the same source, which has gone on","groupby returns only keys","Because data was not sorted"], 1, "Use up a group before the outer loop goes on."],
  ["m", "How do you test in one line whether a list is rising?", ["`a == a.sort()`","`sorted(a)`","`all(x <= y for x, y in pairwise(a))`","`max(a) == a[-1]`"], 2, "O(n), stops at the first wrong pair, True for empty lists."],
  ["m", "What does `accumulate([3, 1, 4], max)` yield?", ["4","3, 4, 8","4, 4, 4","3, 3, 4"], 3, "The highest value so far, at each position."],
  ["m", "What distinguishes `reduce` from `accumulate`?", ["reduce returns only the last value","reduce is lazy","accumulate only adds","reduce needs numbers"], 0, "Both apply a function of two arguments step by step."],
  ["m", "Why should `reduce(mul, a, 1)` get the 1?", ["For speed","So that an empty list gives 1 and not a TypeError","Because mul needs three arguments","So that the result is an int"], 1, "math.prod would be clearer here."],
  ["m", "All matches between 4 teams, each against each other once. Which function?", ["`permutations(teams, 2)`","`product(teams, repeat=2)`","`zip(teams, teams)`","`combinations(teams, 2)`"], 3, "Order does not matter, nobody plays against himself: 6 matches."],
  ["m", "How many results does `product(\"AB\", repeat=3)` have?", ["6","9","8","5"], 2, "2³: two possibilities at each of three positions."],
  ["m", "`max(counts, key=counts.get)` with a Counter. What do you get?", ["The key with the highest count","The highest count","A pair of key and count","A sorted list"], 0, "key steers the comparison, the elements of the dict (its keys) are compared."],
  ["m", "Sort by points falling, then by name rising. Which key?", ["`(p.points, p.name)` with reverse=True","`(-p.points, p.name)`","`(p.points, -p.name)`","`p.points and p.name`"], 1, "With reverse=True the names would fall as well. A minus sign works for numbers only."],
  ["m", "`z = zip(a, b); print(list(z))`, then `for x, y in z:`. What happens in the loop?", ["It runs normally","TypeError","It does not run at all, z is used up","It runs backwards"], 2, "Iterators can be read only once."],
  ["m", "What does `next((x for x in a if x > 10), None)` do?", ["It changes a","It returns all hits","It always goes through the whole list","It returns the first hit, or None if there is none"], 3, "Without the default a StopIteration would be raised."],
  ["m", "Which one is bad style?", ["`[print(x) for x in a]`","`[x for x in a if x]`","`sum(x for x in a)`","`list(map(int, parts))`"], 0, "It builds a list of None for the side effect. Write a for loop."],
  ["m", "How do you build windows of n elements over an endless stream?", ["`list(stream)[i:i + n]`","`zip(stream, stream[1:])`","With `deque(maxlen=n)`: append, and yield if it is full","With `groupby`"], 2, "Slices need a list. The deque holds only n elements."],
  ["m", "Where does the `if` stand if it should filter?", ["In front of the for, without else","At the end: `[x for x in a if x > 0]`","In front, with else","It is not possible"], 1, "In front with else you choose between two values: `[x if x > 0 else 0 for x in a]`."],
  ["m", "How do you turn a table by 90 degrees clockwise?", ["`list(zip(*rows))`","`rows[::-1]`","`[r[::-1] for r in rows]`","`list(zip(*rows[::-1]))`"], 3, "Turn the order of the rows, then transpose."],
  ["m", "When is `itertools.tee(it)` a bad idea?", ["When one copy is read completely before the other","With numbers","When both run in step","It never is"], 0, "Then everything is stored in between, and a list would be simpler."],
  ["o", `print([x if x % 2 else -x for x in range(5) if x != 3])`, ["[0, 1, -2, 3, -4]","[0, 1, -2, -4]","[1, -2, -4]","[0, -1, 2, 4]"], 1, "The if at the end takes the 3 out, the one in front turns the sign of the even ones."],
  ["o", `rows = [[1, 2], [3, 4], [5, 6]]
print(list(zip(*rows)), [sum(r) for r in rows])`, ["[(1, 2), (3, 4), (5, 6)] [3, 7, 11]","[[1, 3, 5], [2, 4, 6]] [3, 7, 11]","[(1, 3, 5), (2, 4, 6)] [3, 7, 11]","[(1, 3, 5), (2, 4, 6)] [9, 12]"], 2, "Columns as tuples, sums per row."],
  ["o", `from itertools import groupby
print({k: len(list(g)) for k, g in groupby("aabba")})`, ["{'a': 1, 'b': 2}","{'a': 3, 'b': 2}","{'a': 2, 'b': 2}","{'a': 2, 'b': 2, 'a': 1}"], 0, "The second group for a overwrites the first one."],
  ["o", `from itertools import accumulate
print(list(accumulate([1, 2, 3], initial=10)), list(accumulate([])))`, ["[11, 13, 16] []","[10, 11, 13, 16] [0]","[11, 12, 13] []","[10, 11, 13, 16] []"], 3, "initial comes first, so there is one more value."],
  ["o", `from itertools import combinations, permutations
print(len(list(combinations(range(5), 2))), len(list(permutations(range(5), 2))))`, ["20 10","10 20","25 20","10 25"], 1, "5 · 4 = 20 with order, half of it without."],
  ["o", `g = (x for x in [1, 2, 3, 4])
print(2 in g, list(g), sum(g))`, ["True [3, 4] 0","True [1, 2, 3, 4] 10","True [2, 3, 4] 0","True [3, 4] 7"], 0, "`in` reads up to the hit. list takes the rest, and then nothing is left."],
  ["o", `m = [[1, 2], [3, 4]]
print([x for x in [y for row in m for y in row] if x > 1], [[x * 2 for x in row] for row in m])`, ["[2, 3, 4] [2, 4, 6, 8]","[[2], [3, 4]] [[2, 4], [6, 8]]","[2, 3, 4] [[2, 4], [6, 8]]","[1, 2, 3, 4] [[2, 4], [6, 8]]"], 2, "Two for in one bracket flatten, a bracket inside builds a list per row."],
  ["o", `words = ["bb", "a", "cc"]
print(max(words, key=len), min(words, key=len), max(words))`, ["cc a bb","2 1 cc","bb a bb","bb a cc"], 3, "If equal, max takes the first. Without a key the alphabet counts."],
  ["o", `a, b = [1, 2, 3], "xy"
print(dict(zip(b, a)), list(enumerate(b, 1)))`, ["{'x': 1, 'y': 2, None: 3} [(1, 'x'), (2, 'y')]","{'x': 1, 'y': 2} [(1, 'x'), (2, 'y')]","{1: 'x', 2: 'y'} [(0, 'x'), (1, 'y')]","{'x': 1, 'y': 2} [(0, 'x'), (1, 'y')]"], 1, "zip stops at the shorter one, enumerate starts at 1 here."],
  ["o", `from functools import reduce
print(reduce(lambda x, y: x * 10 + y, [1, 2, 3]), reduce(lambda x, y: x + y, [], "-"))`, ["123 -","6 -","123 TypeError","321 -"], 0, "((1·10 + 2)·10 + 3). For an empty list the start value comes back."],
  ["o", `print(all([]), any([]), all(x > 0 for x in [1, 0, -1]), any([0, "", None, 5]))`, ["False False False True","True True False True","True False False True","True False True True"], 2, "Nothing speaks against all, nothing speaks for any."],
  ["o", `from itertools import product
print(["".join(p) for p in product("ab", "12")])`, ["['a1', 'b2']","['a1', 'b1', 'a2', 'b2']","['ab', '12']","['a1', 'a2', 'b1', 'b2']"], 3, "The last one turns fastest, as with nested loops."],
  ["t", "Explain how a comprehension with two `for` and an `if` is read, and turn it into a loop.", "It is read from left to right, only the result stands in front. [x * y for x in a for y in b if y > x] means: for x in a, inside that for y in b, inside that if y > x, and there append x * y. The first for is the outer loop, so the second may use its variable. The if belongs to the innermost level. If I turn the two for round, a variable may not be known yet. An if with else in front of the for is no filter but chooses a value."],
  ["t", "What does `zip(*rows)` do, and what are its traps?", "The star hands over each row as a separate argument, and zip takes the first elements of all rows, then the second ones, and so on. The result are the columns, as tuples. If a row is shorter, zip stops there, and the rest is lost silently. With strict=True, since 3.10, I get a ValueError, with zip_longest gaps are filled. For an empty table there are no columns, so unpacking into names fails. And zip returns an iterator that can be read once only."],
  ["t", "What do you have to watch with `itertools.groupby`? When is it better than a dict?", "It compares only neighbours, so for real grouping the data must be sorted by the same key. And the groups are iterators from the same source: if the outer loop goes on, the previous group is empty, so I use it up at once. A defaultdict needs neither. groupby is better if runs are really meant, as in run-length encoding, or if a very large file already comes sorted: then only one group is in memory, while the dict would hold everything."],
  ["t", "How do you build a sliding window for any iterable?", "With a deque that has maxlen=n. I go through the elements, append each one, and the oldest falls out by itself. As soon as the deque is full, I yield tuple(window) after each new element. A tuple, so that later changes do not reach the caller. This needs only n elements of memory and also works for files and endless streams. If there are fewer than n elements, nothing comes. For pairs there is itertools.pairwise, and for lists zip(a, a[1:])."],
  ["t", "Compare combinations, permutations and product. How many results are there?", "combinations(s, r) chooses r elements without regard to order: n! / (r! (n − r)!). permutations(s, r) regards the order: n! / (n − r)!. product(s, repeat=r) allows repetition and is like r nested loops: n to the power of r. All three are lazy and need little memory, but the number explodes. So I calculate it before calling list. For pairs with a sum I would use a dict, O(n), in place of testing all combinations."],
  ["t", "Why can an iterator be read only once, and what follows from this?", "An iterator only remembers where it is. next moves it forward, and there is no way back. After the end it stays empty. So sum(z) followed by max(z) does not work, print(list(z)) while debugging empties it, and x in z uses it up to the hit. If I need the data several times, I make a list, or I call the function that creates the generator again. In functions that take any iterable and pass twice, I begin with items = list(items)."],
  ["t", "When do you prefer a loop to a comprehension?", "When there is more than one for and one if, or if the expression in front becomes long. When something is done for its effect, such as printing or saving, because a comprehension would build a useless list. When errors have to be caught for each element. When several results come from one pass. And when I want to stop early, unless next or any fits. The rule is that a colleague should understand the line when reading it once. The small advantage in speed does not decide."],
  ["t", "How do `sum`, `any`, `all`, `min` and `max` behave with empty input? Why does it matter?", "sum gives 0, any gives False, all gives True, min and max raise a ValueError unless default is given. all([]) surprises many: there is no element that contradicts. This matters for checks such as “all tests passed” with an empty list of tests, which would then be true. So I first ask whether there are any elements at all if “empty” is not supposed to count as success. For the maximum I decide deliberately between default and an error."],
  ["t", "You are asked to write something “in one line”. How do you proceed?", "First I write the loop and check it with an example, so a right solution is standing there. Then I compress it aloud: the append becomes the expression in front, then the for, then the if. I say whether I build a list or a generator, how many passes there are and what happens with the empty input. Finally I say honestly whether I would hand it in like this. If it has two nested thoughts, I would split it into two lines with a good name in between."],
  ["t", "Name three tools from `itertools` that you really use, each with an example.", "chain.from_iterable flattens one level without copying: all lines from several files as one stream. pairwise compares neighbours: differences between time stamps, or whether a list is rising. islice takes a piece from a stream that has no slices, for example the first ten lines of a huge file or of an endless generator. Besides these accumulate for running balances and combinations for all pairs in tests. They are all lazy, so I plan exactly one pass."],
  ["c", "Tables", "Write `transpose(rows)` (lists in lists; rows of different length raise a ValueError), `rotate(rows)` (90 degrees clockwise, lists) and `column_stats(rows)`: a list of `(min, max)` per column. For an empty table each returns `[]`.", `def transpose(rows):
    return list(zip(*rows))

def rotate(rows):
    return [row[::-1] for row in rows]

def column_stats(rows):
    return [(min(r), max(r)) for r in rows]`, `t = [[1, 2, 3], [4, 5, 6]]
assert transpose(t) == [[1, 4], [2, 5], [3, 6]] and transpose([]) == []
assert transpose(transpose(t)) == t
assert rotate(t) == [[4, 1], [5, 2], [6, 3]] and rotate([]) == []
four = t
for _ in range(4):
    four = rotate(four)
assert four == t and t == [[1, 2, 3], [4, 5, 6]]
assert column_stats([[3, 9], [1, 10], [2, 0]]) == [(1, 3), (0, 10)] and column_stats([]) == []
try:
    transpose([[1, 2], [3]])
except ValueError:
    pass
else:
    raise AssertionError("different lengths must raise a ValueError")`, `def transpose(rows):
    return [list(column) for column in zip(*rows, strict=True)]

def rotate(rows):
    return transpose(rows[::-1])

def column_stats(rows):
    return [(min(column), max(column)) for column in zip(*rows)]`],
  ["c", "Runs and windows", "Write `longest_run(items)`: `(element, length)` of the longest run of equal neighbours, the first one if there are several, `None` for empty input. And `moving_average(items, n)`: a generator with the averages of all windows of length n. Both must work for any iterable (also a generator) with one pass; `moving_average` also for endless ones.", `def longest_run(items):
    return max(((x, items.count(x)) for x in items), key=lambda t: t[1])

def moving_average(items, n):
    return [sum(items[i:i + n]) / n for i in range(len(items) - n)]`, `from itertools import count, islice
assert longest_run("aabbbab") == ("b", 3) and longest_run("abab") == ("a", 1)
assert longest_run(iter([1, 1, 2, 2])) == (1, 2) and longest_run([]) is None
assert list(moving_average([1, 2, 3, 4], 2)) == [1.5, 2.5, 3.5]
assert list(moving_average(iter([4, 8]), 2)) == [6.0] and list(moving_average([1], 2)) == []
assert list(islice(moving_average(count(), 3), 3)) == [1.0, 2.0, 3.0]`, `from collections import deque
from itertools import groupby

def longest_run(items):
    runs = ((k, sum(1 for _ in group)) for k, group in groupby(items))
    return max(runs, key=lambda run: run[1], default=None)

def moving_average(items, n):
    window = deque(maxlen=n)
    for x in items:
        window.append(x)
        if len(window) == n:
            yield sum(window) / n`],
  ["c", "Report in one pass", "Write `report(sales)`: `sales` is any iterable of `(category, amount)`. Return a list of `(category, sum, largest)` sorted by sum falling, with equal sums by category rising.", `from itertools import groupby

def report(sales):
    return [(k, sum(a for _, a in g), max(a for _, a in g)) for k, g in groupby(sales, lambda s: s[0])]`, `data = [("tea", 3), ("ham", 5), ("tea", 4), ("bread", 7), ("ham", 1)]
want = [("bread", 7, 7), ("tea", 7, 4), ("ham", 6, 5)]
assert report(data) == want
assert report(iter(data)) == want, "sales may be a generator"
assert report([]) == []
assert report([("b", 1), ("a", 1)]) == [("a", 1, 1), ("b", 1, 1)]`, `from collections import defaultdict

def report(sales):
    groups = defaultdict(list)
    for category, amount in sales:
        groups[category].append(amount)
    rows = [(category, sum(amounts), max(amounts)) for category, amounts in groups.items()]
    return sorted(rows, key=lambda row: (-row[1], row[0]))`],
],
/* == end coding-functional == */
/* == coding-oop == */
'coding-oop': [
  ["m", "“Write a class for a bank account.” What do you do first?", ["Write `__init__` with all attributes","Ask about the rules and write two or three lines of usage","Look for a design pattern","Write getters and setters"], 1, "Overdraft, currencies, threads, history: the answers decide the design."],
  ["m", "How do you make a balance readable but not assignable?", ["`balance: Final`","`get_balance()` and `set_balance()`","`__balance`","A property without a setter over `_balance`"], 3, "An assignment then raises an AttributeError."],
  ["m", "Why should money not be a float?", ["0.1 + 0.2 is not exactly 0.3, and the errors add up","floats are too slow","floats cannot be negative","floats have no more than two decimals"], 0, "Decimal or whole cents."],
  ["m", "In which order should `withdraw` work?", ["Change, then check, then change back","Only change, the caller checks","Check everything, then change","Check after each second withdrawal"], 2, "If the check fails, the object is unchanged."],
  ["m", "Stack with minimum: why is one variable for the minimum not enough?", ["It takes too much memory","After removing the minimum the next smallest is not known","min must be a method","Because of negative numbers"], 1, "So the minimum is stored with each height."],
  ["m", "Second stack only for new minima. Which comparison is needed when pushing?", ["`x < self._mins[-1]`","`x != self._mins[-1]`","`x > self._mins[-1]`","`x <= self._mins[-1]`"], 3, "With two equal minima, one removal would otherwise empty the second stack too early."],
  ["m", "What does a `for` loop call on an object first?", ["`__iter__`","`__next__`","`__getitem__` always","`__len__`"], 0, "The iterator it gets is then asked with `__next__` until StopIteration."],
  ["m", "A container has `__iter__` that returns self and `__next__`. What is the problem?", ["The for loop does not accept it","It is too slow","It can be run through only once, and nested loops share one position","`len()` stops working"], 2, "`__iter__` of a container should give a new iterator each time."],
  ["m", "`class Numbers(list)` overrides only `append`. Which call bypasses the check?", ["`n.append(\"x\")`","`n.extend([\"x\"])`","None","`len(n)`"], 1, "The built-in methods do not call your append."],
  ["m", "Which methods does `MutableSequence` require from you?", ["append, pop, remove, sort","`__iter__`, `__next__`","`__getitem__`, `__len__` only","`__getitem__`, `__setitem__`, `__delitem__`, `__len__`, `insert`"], 3, "append, extend, pop, remove, reverse, += and `in` are derived from them."],
  ["m", "What does `__getitem__` get with `box[1:3]`?", ["A slice object","Two arguments, 1 and 3","A tuple","It is called twice"], 0, "`isinstance(i, slice)`, then return the own type."],
  ["m", "A class defines `__eq__` but not `__hash__`. What happens with `{obj}`?", ["It works with the id","It works, but slowly","TypeError: unhashable type","The set stays empty"], 2, "Python sets `__hash__` to None in this case."],
  ["m", "What should `__eq__` return for a foreign type?", ["False","NotImplemented","None","Raise a TypeError"], 1, "Then Python asks the other side, and finally compares by identity."],
  ["m", "`self.count += 1`, where `count = 0` is a class attribute. What happens?", ["The class attribute goes up for all","AttributeError","Nothing","An attribute of the instance with the value 1 is created"], 3, "Read from the class, written to the instance. Use `type(self).count += 1`."],
  ["m", "What is the simplest “singleton” in Python?", ["A module, or a function with `@cache` that creates the object","A metaclass","`__new__` with a lock","A class with only class methods"], 0, "With `__new__` one trap comes along: `__init__` runs every time."],
  ["m", "Two accounts, two locks, transfers in both directions. How do you prevent a deadlock?", ["Without locks","With `time.sleep`","Always take the locks in the same order, for example by number","With one lock per thread"], 2, "Then nobody holds the second one while waiting for the first."],
  ["m", "When is a class too much?", ["With more than one attribute","If it uses inheritance","If it has a `__repr__`","If it has only `__init__` and one method"], 3, "That is a function, or a closure if something must be remembered."],
  ["m", "Savings and current accounts differ only in the overdraft limit. What is best?", ["Two subclasses","One class with a parameter `limit`","An abstract base class","Two separate classes"], 1, "Subclasses are for different behaviour, not for a different number."],
  ["m", "What does `if box:` mean for an object with `__len__`?", ["“box is not empty”","“box exists”","Always True","TypeError without `__bool__`"], 0, "If you want to know whether it exists: `if box is not None`."],
  ["m", "Which test for `withdraw` is most often forgotten?", ["That the balance falls","That it returns None","That the balance is unchanged after a failed withdrawal","That `__repr__` works"], 2, "The rule must hold in the error case too."],
  ["o", `class A:
    n = 0
    def __init__(self):
        self.n += 1
a, b = A(), A()
print(a.n, b.n, A.n)`, ["1 2 2","2 2 2","1 1 0","1 1 2"], 2, "Each instance gets its own n. The class keeps 0."],
  ["o", `class Box:
    def __init__(self, items=[]):
        self.items = items
a, b = Box(), Box()
a.items.append(1)
print(b.items, a.items is b.items)`, ["[1] True","[] False","[1] False","[] True"], 0, "The default list is created once, for all calls."],
  ["o", `class C:
    def __init__(self, n): self.n = n
    def __iter__(self): return self
    def __next__(self):
        if self.n == 0: raise StopIteration
        self.n -= 1
        return self.n
c = C(3)
print(list(c), list(c))`, ["[2, 1, 0] [2, 1, 0]","[2, 1, 0] []","[3, 2, 1] []","[3, 2, 1] [3, 2, 1]"], 1, "It is its own iterator, so it is used up after one pass."],
  ["o", `class P:
    def __init__(self, x): self.x = x
    def __eq__(self, other): return self.x == other.x
print(P(1) == P(1), P(1) != P(1), P.__hash__)`, ["True True None","False True None","True False <slot wrapper>","True False None"], 3, "!= is derived from ==. `__hash__` has been set to None."],
  ["o", `s = []
for x in (4, 2, 6, 2):
    s.append((x, min(x, s[-1][1]) if s else x))
print(s)`, ["[(4, 2), (2, 2), (6, 2), (2, 2)]","[(4, 4), (2, 2), (6, 6), (2, 2)]","[(4, 4), (2, 2), (6, 2), (2, 2)]","[(4, 4), (2, 4), (6, 4), (2, 4)]"], 2, "Each pair knows the minimum up to its height."],
  ["o", `class L(list):
    def append(self, x):
        super().append(x * 10)
a = L([1])
a.append(2)
a.extend([3])
a += [4]
print(a)`, ["[1, 20, 3, 4]","[10, 20, 30, 40]","[1, 20, 30, 40]","[1, 20, 30, 4]"], 0, "Only the direct call uses the own append."],
  ["o", `class T:
    @property
    def v(self): return 7
t = T()
try:
    t.v = 8
except AttributeError:
    print("no", end=" ")
print(t.v)`, ["8","no 8","7","no 7"], 3, "A property without a setter refuses the assignment."],
  ["o", `class B:
    def __init__(self, *a): self.a = a
    def __len__(self): return len(self.a)
print(bool(B()), bool(B(0)), len(B(1, 2)), B() is not None)`, ["True True 2 True","False True 2 True","False False 2 False","False False 2 True"], 1, "The length decides about truth, not the content."],
  ["o", `from dataclasses import dataclass
@dataclass(frozen=True, order=True)
class P:
    x: int
    y: int
print(max(P(1, 9), P(2, 0)), len({P(1, 1), P(1, 1)}))`, ["P(x=1, y=9) 1","P(x=2, y=0) 2","P(x=2, y=0) 1","P(x=1, y=9) 2"], 2, "Compared like tuples, from left to right. Equal ones have the same hash."],
  ["o", `class S:
    one = None
    def __new__(cls, *a):
        cls.one = cls.one or super().__new__(cls)
        return cls.one
    def __init__(self, v): self.v = v
a = S(1); b = S(2)
print(a is b, a.v)`, ["True 2","True 1","False 1","False 2"], 0, "The object is the same, but `__init__` runs again and overwrites v."],
  ["o", `class D:
    def __getitem__(self, i):
        if i > 2: raise IndexError
        return i * i
print(list(D()), 4 in D(), D()[1:2] if False else "-")`, ["TypeError","[0, 1, 4] True -","[0, 1] False -","[1, 4] True -"], 1, "Without `__iter__` Python asks for 0, 1, 2 … until an IndexError comes."],
  ["o", `class A:
    def __init__(self): self.log = []
    def add(self, x):
        self.log.append(x)
        return self
print(A().add(1).add(2).log, A().log)`, ["[1] []","[1, 2] [1, 2]","None []","[1, 2] []"], 3, "Returning self allows chains. Each object has its own list."],
  ["t", "How do you approach “design a bank account” in an interview?", "First questions: may it be overdrawn, one currency or several, several threads, is a history needed? Then two or three lines of usage: deposit, withdraw, balance. I name the rules: the balance never falls below the limit and changes only through movements. Then the code: _balance as Decimal, a property without a setter, methods that check first and then change, an exception of its own for too little money, a __repr__. I test the error case, and the balance must be unchanged after it. Then follow the follow-ups about threads and storage."],
  ["t", "How does a stack work that gives its minimum in O(1)?", "It remembers the minimum for each height. The simplest form is one stack of pairs: the value and the smaller one of the value and the previous minimum. push, pop, top and min only look at the uppermost pair, so all are O(1), with double the memory. The version with a second stack saves memory: a value is put there only if it is less than or equal to the current minimum, and removed if the same value leaves the main stack. The equal sign matters because of equal minima."],
  ["t", "What is the difference between an iterable and an iterator? Why should a container not be its own iterator?", "An iterable has __iter__ and gives an iterator. An iterator has __next__, remembers a position, raises StopIteration at the end, and its __iter__ returns itself. If a container is its own iterator, there is only one position: after one loop it is used up, and two nested loops take elements from each other. So __iter__ of a container creates a new iterator each time, most briefly as a generator with yield from or with iter(self._items)."],
  ["t", "You need a list that accepts only numbers. Why not inherit from `list`, and what do you do?", "The methods of the built-in list are written in C and do not call each other. If I override append, then extend, insert, +=, slice assignment and the constructor still bypass the check. I would have to override all of them and also inherit methods that make no sense. So I keep an ordinary list inside and inherit from MutableSequence. I write __getitem__, __setitem__, __delitem__, __len__ and insert, all others are derived from them, so the check stands in only two places."],
  ["t", "Which rules hold for `__eq__` and `__hash__`? What does a dataclass do for you?", "Equal objects must have the same hash, so both use the same attributes, and these should not change as long as the object is in a set or a dict. If I define only __eq__, Python sets __hash__ to None, and the object is no longer hashable. For foreign types __eq__ returns NotImplemented. dataclass creates __eq__ from the fields. With frozen=True the fields cannot be assigned and a matching __hash__ is generated, with order=True the comparisons as well."],
  ["t", "How do you make a transfer between two accounts safe?", "Both changes must happen completely or not at all. In memory I check everything that can fail before the first change, or undo the first step in an except. With several threads I take the locks of both accounts around check and change, always in the same order, for example by account number, or else two opposite transfers wait for each other. In a real system the balances stand in a database, and there a transaction with row locks does the work, plus a unique id so that a repeated request does not transfer twice."],
  ["t", "Getters and setters or attributes and properties: what is the Python way?", "I begin with ordinary attributes, since they are the simplest to use. If a value later has to be checked or calculated, I turn it into a property, and no caller has to change, because the access looks the same. That is why get_x and set_x are not needed beforehand. For values that nobody may change I offer a property without a setter over an attribute with an underscore. A property should be cheap and have no surprising effects. Something that takes long is better a method."],
  ["t", "When do you use inheritance, and when composition?", "Inheritance for a real “is a”, if the subclass can stand everywhere in place of the base class and keeps its promises, or for abstract base classes such as MutableSequence that give me methods. Composition if I only want to use something: the stack has a list, it is no list, or else insert and sort would be allowed. If kinds differ only in a number, a parameter is enough. If they differ in behaviour, I hand over a function or an object, which can be combined more freely than a tree of classes."],
  ["t", "How would you write a class attribute that counts instances, and where is the trap?", "The class gets count = 0, and in __init__ I write type(self).count += 1 or name the class directly. The trap is self.count += 1: that reads the class attribute and writes an attribute of the instance, so each object has its own 1 and the class stays at 0. With subclasses type(self) counts per subclass as soon as it has been written there, while naming the class counts all together. With threads a lock is needed. A similar trap is a mutable list as a class attribute, which all share."],
  ["t", "How do you test a class such as the account?", "Each test creates its own object, so that no test depends on another. I test the behaviour from outside, not the private attributes: after a deposit the balance is right, withdraw reduces it. Then the errors with pytest.raises: too much, zero, negative amounts, and after each of them the balance is unchanged. The borders: withdraw exactly everything, exactly up to the limit. For rules that always hold, a test with random sequences of operations is good, compared with a simple model."],
  ["c", "Stack with minimum and maximum", "Write `class MinMaxStack` with `push(x)`, `pop()`, `top()`, `min()`, `max()` and `len()`. Everything in O(1). On an empty stack `pop`, `top`, `min` and `max` raise an IndexError.", `class MinMaxStack:
    def __init__(self):
        self.items = []
    def push(self, x):
        self.items.append(x)
    def pop(self):
        return self.items.pop()
    def top(self):
        return self.items[-1]
    def min(self):
        return min(self.items)
    def max(self):
        return max(self.items)
    def __len__(self):
        return len(self.items)`, `import random, time
s, model, rnd = MinMaxStack(), [], random.Random(4)
for _ in range(2000):
    if model and rnd.random() < 0.45:
        assert s.pop() == model.pop()
    else:
        x = rnd.randrange(8)
        s.push(x); model.append(x)
    assert len(s) == len(model)
    if model:
        assert (s.top(), s.min(), s.max()) == (model[-1], min(model), max(model))
e = MinMaxStack()
for name in ("pop", "top", "min", "max"):
    try:
        getattr(e, name)()
    except IndexError:
        continue
    raise AssertionError(f"{name} on an empty stack")
big = MinMaxStack()
t = time.perf_counter()
for i in range(30_000):
    big.push(i)
    assert big.min() == 0 and big.max() == i
assert time.perf_counter() - t < 3, "too slow"`, `class MinMaxStack:
    def __init__(self):
        self._items = []

    def push(self, x):
        if self._items:
            _, low, high = self._items[-1]
            self._items.append((x, min(low, x), max(high, x)))
        else:
            self._items.append((x, x, x))

    def pop(self):
        return self._items.pop()[0]

    def top(self):
        return self._items[-1][0]

    def min(self):
        return self._items[-1][1]

    def max(self):
        return self._items[-1][2]

    def __len__(self):
        return len(self._items)`],
  ["c", "An account that keeps its rules", "Write `class InsufficientFunds(Exception)`, `class Account(balance=0, limit=0)` with the property `balance` (not assignable), `deposit`, `withdraw`, `history` (tuple of all movements, withdrawals negative) and a function `transfer(a, b, amount)`. Amounts of 0 or less raise a ValueError; below `-limit` InsufficientFunds comes. After any error nothing has changed, also with `transfer`. Whole cents, so int.", `class InsufficientFunds(Exception):
    pass

class Account:
    def __init__(self, balance=0, limit=0):
        self.balance, self.limit, self.history = balance, limit, []
    def deposit(self, amount):
        self.balance += amount
        self.history.append(amount)
    def withdraw(self, amount):
        self.balance -= amount
        if self.balance < -self.limit:
            raise InsufficientFunds
        self.history.append(-amount)

def transfer(a, b, amount):
    b.deposit(amount)
    a.withdraw(amount)`, `def fails(error, f, *args):
    try:
        f(*args)
    except error:
        return True
    raise AssertionError(f"{error.__name__} expected")
a, b = Account(100), Account(0, limit=50)
a.withdraw(30); b.withdraw(50)
assert (a.balance, b.balance) == (70, -50) and a.history == (-30,)
fails(InsufficientFunds, a.withdraw, 71); fails(InsufficientFunds, b.withdraw, 1)
for bad in (0, -5):
    fails(ValueError, a.deposit, bad); fails(ValueError, a.withdraw, bad); fails(ValueError, transfer, a, b, bad)
assert (a.balance, b.balance, a.history, b.history) == (70, -50, (-30,), (-50,))
fails(InsufficientFunds, transfer, a, b, 500)
assert (a.balance, b.balance, b.history) == (70, -50, (-50,)), "half a transfer"
transfer(a, b, 70)
assert (a.balance, b.balance) == (0, 20) and b.history == (-50, 70)
fails(AttributeError, setattr, a, "balance", 10**6)`, `class InsufficientFunds(Exception):
    pass

class Account:
    def __init__(self, balance=0, limit=0):
        self._balance, self._limit, self._moves = balance, limit, []

    @property
    def balance(self):
        return self._balance

    @property
    def history(self):
        return tuple(self._moves)

    def _change(self, amount):
        self._balance += amount
        self._moves.append(amount)

    def deposit(self, amount):
        if amount <= 0:
            raise ValueError("the amount must be positive")
        self._change(amount)

    def withdraw(self, amount):
        if amount <= 0:
            raise ValueError("the amount must be positive")
        if self._balance - amount < -self._limit:
            raise InsufficientFunds(f"only {self._balance + self._limit} available")
        self._change(-amount)

def transfer(a, b, amount):
    a.withdraw(amount)          # everything that can fail comes first
    b.deposit(amount)`],
  ["c", "A sorted list", "Write `class SortedList(items=())`: always sorted, with `add(x)`, `len()`, `x in s` in O(log n), `s[i]` (also negative and slices; a slice gives a `SortedList`), iteration (also nested) and `==` with another `SortedList`. Items cannot be assigned: `s[0] = 1` raises a TypeError.", `class SortedList(list):
    def __init__(self, items=()):
        super().__init__(sorted(items))
    def add(self, x):
        self.append(x)`, `s = SortedList([3, 1, 2])
s.add(0); s.add(2)
assert list(s) == [0, 1, 2, 2, 3] and len(s) == 5 and s[0] == 0 and s[-1] == 3
assert 2 in s and 5 not in s and -1 not in s
part = s[1:3]
assert type(part) is SortedList and list(part) == [1, 2]
part.add(0)
assert list(part) == [0, 1, 2] and len(s) == 5
assert SortedList([2, 1]) == SortedList([1, 2]) and SortedList() != SortedList([1])
assert len([(a, b) for a in s for b in s]) == 25, "nested loops"
try:
    s[0] = 9
except TypeError:
    pass
else:
    raise AssertionError("no assignment allowed")
assert not hasattr(s, "append") and not hasattr(s, "insert"), "append would destroy the order"
class Num(int):
    n = 0
    def __lt__(self, o): Num.n += 1; return int(self) < int(o)
    def __eq__(self, o): Num.n += 1; return int(self) == int(o)
    __hash__ = int.__hash__
big = SortedList(Num(i) for i in range(4000))
Num.n = 0
assert Num(3999) in big and Num.n < 60, "search with bisect"`, `from bisect import bisect_left, insort

class SortedList:
    def __init__(self, items=()):
        self._items = sorted(items)

    def add(self, x):
        insort(self._items, x)

    def __len__(self):
        return len(self._items)

    def __contains__(self, x):
        i = bisect_left(self._items, x)
        return i < len(self._items) and self._items[i] == x

    def __getitem__(self, i):
        return SortedList(self._items[i]) if isinstance(i, slice) else self._items[i]

    def __iter__(self):
        return iter(self._items)

    def __eq__(self, other):
        return self._items == other._items if isinstance(other, SortedList) else NotImplemented

    __hash__ = None

    def __repr__(self):
        return f"SortedList({self._items})"`],
],
/* == end coding-oop == */
/* == coding-decorators-generators == */
'coding-decorators-generators': [
  ["m", "What does `@timed` above `def f` mean?", ["`timed(f())`","`f = timed(f)`","`f = timed()`","`timed = f`"], 1, "The name f then points to whatever timed returns."],
  ["m", "A decorated function suddenly always returns None. What is the most likely cause?", ["`wraps` is missing","The function is a generator","The wrapper does not return the result","The decorator is used twice"], 2, "`return func(*args, **kwargs)` or `return result`."],
  ["m", "What is `functools.wraps` for?", ["It makes the function faster","It catches errors","It is needed so that the wrapper gets arguments","Name, docstring and other data of the original function are kept"], 3, "Without it `f.__name__` is \"wrapper\"."],
  ["m", "How many nested functions does the usual form of `@retry(times=3)` have?", ["Three: settings, function, call","One","Two","Four"], 0, "retry(times=3) returns the decorator, which returns the wrapper."],
  ["m", "What should a retry decorator do after the last failed attempt?", ["Return None","Let the original exception through with `raise`","Try once more","Return the exception as a value"], 1, "None would hide the error, and the caller would fail elsewhere."],
  ["m", "Why should retry not catch `Exception`?", ["That is a SyntaxError","It would be slower","It would also repeat errors in the program that never go away","Exception does not include ConnectionError"], 2, "Only errors that may disappear are worth repeating."],
  ["m", "What is jitter for with growing pauses?", ["To shorten the pause","It is needed for tests","To keep the order of requests","So that many clients do not all return at the same moment"], 3, "A random part spreads the load."],
  ["m", "Which operation must not simply be repeated?", ["A payment without a unique id","Reading a web page","Asking for the time","Deleting a file that may already be gone"], 0, "The first attempt may have succeeded although no answer came."],
  ["m", "`if cache.get(key): return cache[key]`. What is wrong?", ["get changes the dict","KeyError for new keys","Results such as 0, \"\" or None are calculated again each time","Nothing"], 2, "Test with `key in cache`."],
  ["m", "What happens with `memoize` if a list is passed as an argument?", ["It is copied","TypeError: unhashable type","It works by identity","The cache is emptied"], 1, "The key must be hashable. Pass a tuple."],
  ["m", "Which function should not be memoized?", ["`fib(n)`","`is_prime(n)`","`len_of_word(s)`","`current_price(product)`"], 3, "The result changes without a change of the arguments. At best with a short expiry time."],
  ["m", "`@a` stands above `@b` above `def f`. What runs first when f is called?", ["The part before the call in a’s wrapper","The part in b’s wrapper","f itself","That is not fixed"], 0, "f = a(b(f)): applied from below, run from above."],
  ["m", "When does the code run that stands in the decorator but outside the wrapper?", ["With each call","With the first call","Once, when the function is defined","Never"], 2, "So at import. With each call only the wrapper runs."],
  ["m", "A counter in the wrapper is always 1. Why?", ["Because of `wraps`","It is created anew with each call and belongs one level further out","Integers cannot be counted","A `global` is missing"], 1, "`calls = 0` outside, `nonlocal calls` in the wrapper."],
  ["m", "`while chunk := list(islice(items, n))` with a list `items` never ends. Why?", ["islice is endless","n is too small","The walrus is wrong","islice begins at the front of the list each time; `it = iter(items)` is missing"], 3, "Only an iterator remembers its position."],
  ["m", "How do you take all Fibonacci numbers below 100 from an endless generator?", ["`takewhile(lambda x: x < 100, fibonacci())`","`[x for x in fibonacci() if x < 100]`","`filter(lambda x: x < 100, fibonacci())` in a list","`list(fibonacci())[:100]`"], 0, "All the others never end."],
  ["m", "What happens at the call `g = numbers()` of a generator function?", ["It runs up to the first yield","Nothing in the body runs yet","It runs completely","It returns the first value"], 1, "The body starts only with the first next. So checks inside come late."],
  ["m", "What is an advantage of a chain of generators over functions that return lists?", ["It can be read several times","Errors come earlier","Memory stays constant, and the first result comes at once","It is always faster"], 2, "One element at a time goes through all stages."],
  ["m", "What must a decorator for `async def` functions look like?", ["As always","With `yield`","With `threading`","The wrapper is `async def` and awaits the function"], 3, "Otherwise it only gets the coroutine, before anything has run."],
  ["m", "What does `yield from other()` do?", ["It passes on all values of other, one after the other","It yields the generator itself as one value","It ends the generator","It makes a list from other"], 0, "Shorter than a for loop with yield."],
  ["o", `def d(f):
    print("d", end=" ")
    def w():
        print("w", end=" ")
        return f()
    return w
@d
def f():
    return "f"
print("-", f(), f())`, ["d w - f w f","d - w w f f","d w w - f f","- d w f d w f"], 2, "d runs with the def. print evaluates its arguments first, so both w are written before the rest."],
  ["o", `def d(f):
    def w(*a):
        f(*a)
    return w
@d
def add(a, b):
    return a + b
print(add(1, 2), add.__name__)`, ["3 add","None add","None w","3 w"], 2, "Both slips at once: no return and no wraps."],
  ["o", `def a(f): return lambda: "a" + f() + "a"
def b(f): return lambda: "b" + f() + "b"
@a
@b
def f(): return "-"
print(f())`, ["ab-ba","ba-ab","aabb-","a-a"], 0, "f = a(b(f)): b is inside, a outside."],
  ["o", `def counter():
    n = 0
    def up():
        nonlocal n
        n += 1
        return n
    return up
x, y = counter(), counter()
print(x(), x(), y())`, ["1 1 1","1 2 3","0 1 0","1 2 1"], 3, "Each call of counter creates a closure of its own."],
  ["o", `from itertools import islice
def g():
    n = 1
    while True:
        yield n
        n *= 3
it = g()
print(list(islice(it, 3)), next(it), next(g()))`, ["[1, 3, 9] 1 1","[1, 3, 9] 27 1","[1, 3, 9] 27 81","[3, 9, 27] 81 3"], 1, "The same iterator goes on, a new call begins at the front."],
  ["o", `from itertools import islice
it = iter("abcde")
print([ "".join(islice(it, 2)) for _ in range(4)])`, ["['ab', 'cd', 'e', '']","['ab', 'ab', 'ab', 'ab']","['ab', 'cd', 'e']","StopIteration"], 0, "islice raises no error when the source is empty, it just gives nothing."],
  ["o", `def g():
    print("start", end=" ")
    yield 1
    print("end", end=" ")
x = g()
print("made", next(x), next(x, "none"))`, ["made start 1 end none","start made 1 end none","start end made 1 none","start made end 1 none"], 2, "The arguments are evaluated before print writes. The body starts with the first next."],
  ["o", `calls = []
def memo(f):
    cache = {}
    def w(n):
        if n not in cache:
            calls.append(n)
            cache[n] = f(n)
        return cache[n]
    return w
@memo
def fib(n):
    return n if n < 2 else fib(n - 1) + fib(n - 2)
print(fib(5), calls)`, ["5 [5, 4, 3, 2, 1, 0, 1, 2, 3]","5 [0, 1, 2, 3, 4, 5]","8 [5, 4, 3, 2, 1, 0]","5 [5, 4, 3, 2, 1, 0]"], 3, "Each value once, first downwards. The rest are hits."],
  ["o", `def retry(f):
    def w():
        for i in range(3):
            try:
                return f(i)
            except ValueError:
                print("x", end=" ")
    return w
@retry
def f(i):
    if i < 5: raise ValueError
    return i
print(f())`, ["x x x ValueError","x x x None","x x 2","x x x x x 5"], 1, "After the loop nothing is returned. The raise at the last attempt is missing."],
  ["o", `from itertools import takewhile, dropwhile
a = [1, 3, 5, 2, 7]
print(list(takewhile(lambda x: x % 2, a)), list(dropwhile(lambda x: x % 2, a)))`, ["[1, 3, 5] [2, 7]","[1, 3, 5, 7] [2]","[1, 3, 5, 7] [2, 7]","[1, 3, 5] [2]"], 0, "takewhile stops at the first miss, dropwhile lets everything through after it."],
  ["o", `def f():
    yield from [1, 2]
    return 3
    yield 4
print(list(f()), sum(f()))`, ["[1, 2, 3] 6","[1, 2, 4] 7","[1, 2] 3","[[1, 2]] 3"], 2, "return ends the generator, its value does not appear in the loop."],
  ["o", `fs = [lambda: i for i in range(3)]
gs = [lambda i=i: i for i in range(3)]
print([f() for f in fs], [g() for g in gs])`, ["[0, 1, 2] [0, 1, 2]","[2, 2, 2] [2, 2, 2]","[0, 1, 2] [2, 2, 2]","[2, 2, 2] [0, 1, 2]"], 3, "The closure remembers the variable, not the value. The default value is evaluated at once."],
  ["t", "Write down in words how a retry decorator with arguments is built.", "The outer function takes the settings: number of attempts, exceptions, pause. It returns the decorator, which takes the function. This returns the wrapper with *args and **kwargs, marked with wraps. In the wrapper a loop runs over the attempts. In the try I return the result at once. In the except for the given exceptions I raise again at the last attempt, otherwise I sleep, with a pause that doubles and a random part. Other exceptions go through immediately. The sleep function is a parameter, so tests do not wait."],
  ["t", "What can go wrong when operations are repeated automatically?", "The first attempt may have worked, only the answer got lost. Then the second one pays, orders or sends again. So only idempotent operations may be repeated, or the request carries a unique id by which the server recognises it. Repeating errors that never go away wastes time, for example 404 or a TypeError. Many clients that repeat at the same time overload a service that is just recovering, hence growing pauses with chance. And several layers with retry multiply: three times three attempts."],
  ["t", "How does memoize work, and when must you not use it?", "A dict in the closure stores the result under the arguments. The wrapper looks whether the key is there, otherwise calls the function and stores the result. I must not use it for functions whose result changes over time or that have effects, such as sending. Arguments have to be hashable. Without a limit the dict grows for ever, so lru_cache with maxsize. For methods self is part of the key, and the cache keeps the objects alive. Mutable results are shared by all callers."],
  ["t", "Explain in which order several decorators act, with an example where it matters.", "@a above @b above f means f = a(b(f)). So b is applied first and lies inside, a lies outside and runs first when calling. For example memoize above retry: the cache sees the final result, and a hit does not reach the retry at all. The other way round would also work, but each attempt would go through the cache. Another example is a route decorator of a web framework: it must stand at the top, because it registers exactly the function that it gets, and otherwise the login check below is missing."],
  ["t", "What does a generator remember between two calls of `next`, and where?", "When a yield is reached, the function is stopped, and its frame stays in memory: local variables, the position in the code, also open try and with blocks. The generator object holds this frame. The next next continues right behind the yield. If the function returns, StopIteration is raised. If the generator is thrown away before the end, close raises GeneratorExit at the yield, so that finally blocks run. In contrast to a normal call the frame is therefore not removed after the first result."],
  ["t", "How do you write `chunked` for any iterable? What do you ask before?", "I ask whether the last short chunk should come as well and what happens with n below 1. Then I create one iterator with iter(items) and repeatedly take list(islice(it, n)) from it, until an empty list comes. Each non-empty list is yielded. The iter is important, since with a list islice would begin at the front each time. It is lazy, so also usable for files and endless streams. Since Python 3.12 there is itertools.batched, which gives tuples. The check of n should run at the call, not only at the first next."],
  ["t", "When is a class better than a closure as a decorator, and what is the difficulty?", "If the wrapper has much state or offers additional methods, such as clearing the cache or reading statistics, a class with __call__ is clearer. The state then stands in attributes and can be inspected. The difficulty is methods: a function becomes a bound method when accessed through an instance, because it is a descriptor. An object of my class does not, so self is missing in the call. I would have to write __get__ as well. That is why simple decorators stay functions, with attributes on the wrapper if necessary."],
  ["t", "What advantages and disadvantages do pipelines of generators have?", "Each stage takes an iterable and yields elements, so they can be combined and tested on their own. Only one element at a time is in memory, the first result comes at once, and if the consumer stops, the rest is never read. Disadvantages: they can be read only once, have no len and no index, and errors appear only while reading, far from the place where the generator was created. A file must still be open when it is read. For small data that is needed several times lists are simpler."],
  ["t", "How do you test a decorator such as retry?", "With a small fake function that is controlled by a list: first two errors, then a result. I check the result and that it was called three times. Second case: more errors than attempts, then the original exception must arrive. Third: an exception that is not in the list must come through after a single call. I hand in the sleep function as a parameter and collect the pauses in a list, so that the test takes no time and I can check that they grow. Finally I check that __name__ has been kept."],
  ["t", "Why does a filter not end on an endless generator, and what do you use instead?", "filter or an if in a comprehension only decides for each element whether it is kept. It cannot know that no further match will come, so it goes on asking for ever. If the sequence is rising and I want everything up to a limit, takewhile is right, because it stops at the first element that does not fit. For a number of elements islice, for the first match next with a generator expression. In doing so list must never stand around the endless part itself, only around the part that has been cut."],
  ["c", "Retry", "Write `retry(times, on, delay=1, sleep=time.sleep)`: a decorator with arguments. `on` is an exception or a tuple of them. Pauses: delay, 2 · delay, 4 · delay … (no chance here, and no pause after the last attempt). After the last failure the original exception arrives. Name and docstring are kept.", `import time

def retry(times, on, delay=1, sleep=time.sleep):
    def decorator(func):
        def wrapper(*args, **kwargs):
            for i in range(times):
                try:
                    return func(*args, **kwargs)
                except Exception:
                    sleep(delay)
        return wrapper
    return decorator`, `pauses, calls = [], []
def make(script, times, on=(ConnectionError, TimeoutError)):
    pauses.clear(); calls.clear()
    steps = iter(script)
    @retry(times, on, delay=1, sleep=pauses.append)
    def fetch(city, unit="C"):
        """Weather."""
        calls.append((city, unit))
        step = next(steps)
        if isinstance(step, Exception):
            raise step
        return step
    return fetch
f = make([ConnectionError(), TimeoutError(), "sun"], 4)
assert f("Rome", unit="F") == "sun" and calls == [("Rome", "F")] * 3 and pauses == [1, 2]
assert f.__name__ == "fetch" and f.__doc__ == "Weather."
last = ConnectionError("third")
f = make([ConnectionError("first"), ConnectionError("second"), last], 3)
try:
    f("Rome")
except ConnectionError as e:
    assert e is last
else:
    raise AssertionError("the error must arrive")
assert pauses == [1, 2], "no pause after the last attempt"
f = make([KeyError("x"), "sun"], 3)
try:
    f("Rome")
except KeyError:
    assert len(calls) == 1 and pauses == []
else:
    raise AssertionError("a KeyError must not be repeated")
assert make([None], 3, on=ValueError)("Rome") is None and len(calls) == 1`, `import time
from functools import wraps

def retry(times, on, delay=1, sleep=time.sleep):
    def decorator(func):
        @wraps(func)
        def wrapper(*args, **kwargs):
            for attempt in range(times):
                try:
                    return func(*args, **kwargs)
                except on:
                    if attempt == times - 1:
                        raise
                    sleep(delay * 2 ** attempt)
        return wrapper
    return decorator`],
  ["c", "Memoize with a limit", "Write `memoize(maxsize)`: a decorator with an argument that keeps the `maxsize` most recently used results (LRU). Keyword arguments count, `None` as a result is stored as well. `f.cache_clear()` empties it. Do not use `lru_cache`.", `def memoize(maxsize):
    cache = {}
    def decorator(func):
        def wrapper(*args, **kwargs):
            if cache.get(args):
                return cache[args]
            cache[args] = func(*args, **kwargs)
            return cache[args]
        return wrapper
    return decorator`, `calls = []
@memoize(2)
def f(x, k=0):
    calls.append((x, k))
    return None if x == 0 else x + k
assert f(1) == 1 and f(1) == 1 and calls == [(1, 0)]
assert f(0) is None and f(0) is None and calls == [(1, 0), (0, 0)], "None is a result, too"
f(1)                      # 1 has just been used, so 0 is the oldest
assert f(2) == 2
calls.clear()
f(1); f(2)
assert calls == [], "1 and 2 must still be there"
f(0)
assert calls == [(0, 0)], "0 had to go"
calls.clear()
assert f(5, k=1) == 6 and f(5, k=2) == 7 and len(calls) == 2, "keyword arguments count"
f.cache_clear(); calls.clear()
f(5, k=2)
assert calls == [(5, 2)] and f.__name__ == "f"`, `from collections import OrderedDict
from functools import wraps

def memoize(maxsize):
    def decorator(func):
        cache = OrderedDict()

        @wraps(func)
        def wrapper(*args, **kwargs):
            key = args, tuple(sorted(kwargs.items()))
            if key in cache:
                cache.move_to_end(key)
                return cache[key]
            result = cache[key] = func(*args, **kwargs)
            if len(cache) > maxsize:
                cache.popitem(last=False)
            return result

        wrapper.cache_clear = cache.clear
        return wrapper
    return decorator`],
  ["c", "Streams", "Write three generators that work for endless input too: `chunked(items, n)` (lists of n, the last may be shorter), `primes()` (all primes, endless) and `interleave(*iterables)` (one from each in turn; whoever is empty drops out).", `from itertools import chain

def chunked(items, n):
    items = list(items)
    for i in range(0, len(items), n):
        yield items[i:i + n]

def primes():
    yield from (n for n in range(2, 100) if all(n % d for d in range(2, n)))

def interleave(*iterables):
    for group in zip(*iterables):
        yield from group`, `from itertools import count, islice
class Endless:
    def __iter__(self):
        for i in range(1000):
            yield i
        raise AssertionError("reads too much: not lazy")
assert next(iter(chunked(Endless(), 3))) == [0, 1, 2]
assert list(chunked([1, 2, 3, 4, 5], 2)) == [[1, 2], [3, 4], [5]] and list(chunked("", 2)) == []
assert list(islice(primes(), 10)) == [2, 3, 5, 7, 11, 13, 17, 19, 23, 29]
assert next(islice(primes(), 1000, None)) == 7927
assert list(interleave("ab", [1, 2, 3], "")) == ["a", 1, "b", 2, 3] and list(interleave()) == []
assert list(islice(interleave(count(), "x"), 4)) == [0, "x", 1, 2]`, `from itertools import count, islice

def chunked(items, n):
    it = iter(items)
    while chunk := list(islice(it, n)):
        yield chunk

def primes():
    found = []
    for n in count(2):
        for p in found:
            if p * p > n:
                yield n
                found.append(n)
                break
            if n % p == 0:
                break
        else:
            yield n
            found.append(n)

def interleave(*iterables):
    iterators = [iter(x) for x in iterables]
    while iterators:
        alive = []
        for it in iterators:
            for x in it:
                yield x
                alive.append(it)
                break
        iterators = alive`],
],
/* == end coding-decorators-generators == */
/* == coding-concurrency == */
'coding-concurrency': [
  ["m", "Three threads must print in a fixed order. Which solution is wrong?", ["One Event per step","Semaphores with start value 0","`time.sleep(0.1)` and `time.sleep(0.2)` in the later threads","A Condition with a counter"], 2, "Sleeping makes the wrong order rarer, not impossible."],
  ["m", "What distinguishes an Event from a `Condition.notify()`?", ["The event stays set, also for threads that come later","An event wakes only one thread","An event needs a lock from outside","There is no difference"], 0, "A notify that nobody is waiting for is lost."],
  ["m", "Odd and even in turn with two semaphores. Which start values, if 1 is printed first?", ["odd 0, even 0","odd 1, even 1","odd 1, even 0","odd 0, even 1"], 2, "There must be exactly one permission in total, at first with the odd one."],
  ["m", "What does `cond.wait()` do with the lock of the condition?", ["It keeps it while waiting","It deletes it","It passes it to the thread that calls notify","It releases it while waiting and takes it again before going on"], 3, "Otherwise nobody else could change the condition."],
  ["m", "Why does `cond.wait()` stand in a `while`?", ["The condition may be false again after waking up","So that several threads can wait","wait returns after one second","Because of the GIL"], 0, "Another thread may have taken the element in the meantime."],
  ["m", "What does backpressure mean for a bounded queue?", ["The consumer goes backwards","A full queue makes the producer wait","Old elements are thrown away","Errors are passed back"], 1, "So memory does not grow without a limit."],
  ["m", "`count += 1` in several threads without a lock. What is right?", ["Safe because of the GIL","A RuntimeError comes","Updates can be lost, even if tests often do not show it","Only wrong with processes"], 2, "Reading, adding, writing: a switch can happen in between."],
  ["m", "What is “check-then-act”?", ["A test style","A way to avoid locks","Another name for try/except","A check whose result may be out of date when acting"], 3, "`if url not in seen: seen.add(url)` needs a lock around both."],
  ["m", "Loading 100 web pages with a synchronous client. What fits best?", ["`ThreadPoolExecutor`","`ProcessPoolExecutor`","100 processes","One loop, since threads never help in Python"], 0, "While waiting for the network the GIL is free."],
  ["m", "In which order does `pool.map(load, urls)` give the results?", ["In the order in which they finish","In the order of urls","At random","Sorted"], 1, "For the order of finishing there is `as_completed`."],
  ["m", "A `Semaphore(3)` around each request. What does it limit?", ["Three requests per second","Three requests in total","Three requests at the same time","Three threads in the program"], 2, "A rate per second needs start times or tokens."],
  ["m", "A rate limiter sleeps while it holds its lock. What is the consequence?", ["A deadlock","Nothing","Too many requests","All others wait for the lock, even if they only want to ask for a time"], 3, "Hand out the time under the lock, sleep outside."],
  ["m", "How do you prevent a deadlock with two locks?", ["All take them in the same fixed order","With shorter names","With `notify_all`","With more threads"], 0, "Then no circle of waiting can arise."],
  ["m", "A method holds a `Lock` and calls another method that takes the same lock. What happens?", ["Nothing, it is the same thread","The thread waits for itself for ever","RuntimeError","The lock is released"], 1, "An RLock allows it. Better: inner methods without a lock."],
  ["m", "Where can another task take over in asyncio?", ["At any line","After every 5 ms","Only at an `await` (also `async with`, `async for`)","Never"], 2, "So `count += 1` is safe there, as long as no await stands in between."],
  ["m", "`time.sleep(1)` in a coroutine. What is the consequence?", ["Only this task waits","SyntaxError","The task is cancelled","All tasks stand still for one second"], 3, "There is only one thread. Use `await asyncio.sleep(1)`."],
  ["m", "A crawler: which design needs no lock for the set of seen addresses?", ["Only the main thread looks at it and hands out the work","Each worker has its own set","A set is always safe","Checking twice"], 0, "What is not shared does not have to be protected."],
  ["m", "How do you end three consumers that read from a queue?", ["With one `None`","With three sentinels, one for each","By deleting the queue","With `sys.exit()` in the producer"], 1, "Each consumer takes exactly one and stops. Since 3.13 also `queue.shutdown()`."],
  ["m", "What belongs in a test for threads so that a deadlock does not hang the test run?", ["A longer sleep","`print` in every line","`join(timeout=…)` and then a check of `is_alive()`","More threads"], 2, "And daemon threads, so the program can end."],
  ["m", "Calculating with pure Python on four cores, normal build. What helps?", ["Four threads","asyncio","A semaphore","`ProcessPoolExecutor`"], 3, "Because of the GIL only one thread calculates at a time in the normal build."],
  ["o", `from threading import Event, Thread
out, e = [], Event()
def late():
    e.wait(); out.append("b")
t = Thread(target=late); t.start()
out.append("a"); e.set(); t.join()
print(out, e.is_set())`, ["['a', 'b'] True","['b', 'a'] True","['a', 'b'] False","['b', 'a'] False"], 0, "b can only come after set, and a stands in front of it. The event stays set.", {"local":"starts threads"}],
  ["o", `from threading import Semaphore, Thread
out, a, b = [], Semaphore(0), Semaphore(1)
def f(name, mine, other):
    for _ in range(2):
        mine.acquire(); out.append(name); other.release()
ts = [Thread(target=f, args=x) for x in (("x", a, b), ("y", b, a))]
[t.start() for t in ts]; [t.join() for t in ts]
print("".join(out))`, ["xyxy","xxyy","yxyx","yyxx"], 2, "b has the start value 1, so y begins although x was started first.", {"local":"starts threads"}],
  ["o", `from concurrent.futures import ThreadPoolExecutor
import time
def f(x):
    time.sleep(0.05 * (3 - x))
    return x * 10
with ThreadPoolExecutor(3) as pool:
    print(list(pool.map(f, [0, 1, 2])))`, ["[20, 10, 0]","[0, 10, 20]","[0, 1, 2]","[10, 20, 0]"], 1, "2 finishes first, but map keeps the order of the input.", {"local":"starts threads"}],
  ["o", `from threading import Lock
lock = Lock()
with lock:
    print(lock.acquire(blocking=False), lock.locked(), end=" ")
print(lock.locked())`, ["True True False","False False False","True True True","False True False"], 3, "A second acquire fails, also in the same thread. After the with it is free."],
  ["o", `from threading import RLock
lock = RLock()
with lock:
    with lock:
        print("in", end=" ")
print("out")`, ["hangs","in","in out","RuntimeError"], 2, "An RLock may be taken several times by the same thread."],
  ["o", `from queue import Queue
from threading import Thread
q, out = Queue(maxsize=1), []
def work():
    while (x := q.get()) is not None:
        out.append(x * x)
t = Thread(target=work); t.start()
for i in (1, 2, 3, None): q.put(i)
t.join()
print(out, q.empty())`, ["[1, 4, 9] True","[1, 4, 9, None] True","[1, 4, 9] False","[1] True"], 0, "One consumer keeps the order. The None ends it and is not written down.", {"local":"starts threads"}],
  ["o", `import asyncio
async def f(x, wait):
    await asyncio.sleep(wait)
    out.append(x)
    return x
async def main():
    return await asyncio.gather(f("a", 0.06), f("b", 0.01))
out = []
print(asyncio.run(main()), out)`, ["['b', 'a'] ['b', 'a']","['a', 'b'] ['a', 'b']","['b', 'a'] ['a', 'b']","['a', 'b'] ['b', 'a']"], 3, "gather sorts by input, the list shows the order of finishing.", {"local":"needs its own event loop"}],
  ["o", `from concurrent.futures import ThreadPoolExecutor
def f(x):
    return 10 // x
with ThreadPoolExecutor(2) as pool:
    futures = [pool.submit(f, x) for x in (5, 0, 2)]
print([type(x.exception()).__name__ if x.exception() else x.result() for x in futures])`, ["[2, 5]","[2, 'ZeroDivisionError', 5]","ZeroDivisionError","[2, None, 5]"], 1, "The error waits in the future and comes only with result() or exception().", {"local":"starts threads"}],
  ["o", `from threading import Thread, Barrier
b, out = Barrier(2), []
def f(x):
    n = value[0]
    b.wait()
    value[0] = n + x
value = [0]
ts = [Thread(target=f, args=(1,)) for _ in range(2)]
[t.start() for t in ts]; [t.join() for t in ts]
print(value)`, ["[1]","[2]","[0]","BrokenBarrierError"], 0, "The barrier forces the worst order: both read 0, then both write 1.", {"local":"starts threads"}],
  ["o", `from threading import Thread
import time
t = Thread(target=time.sleep, args=(0.4,), daemon=True)
t.start()
t.join(timeout=0.05)
print(t.is_alive(), t.daemon)`, ["False True","TimeoutError","True True","True False"], 2, "join with a timeout raises no error. You have to ask is_alive.", {"local":"starts threads"}],
  ["o", `from threading import Thread, local
data = local()
data.x = 1
out = []
def f():
    out.append(hasattr(data, "x"))
    data.x = 2
t = Thread(target=f); t.start(); t.join()
print(out, data.x)`, ["[True] 2","[True] 1","[False] 2","[False] 1"], 3, "Each thread has its own attributes in a `local` object.", {"local":"starts threads"}],
  ["o", `slots, next_free = [], 0.0
for now in (0.0, 0.0, 0.05, 1.0):
    slot = max(now, next_free)
    next_free = slot + 0.1
    slots.append(round(slot, 2))
print(slots)`, ["[0.0, 0.0, 0.05, 1.0]","[0.0, 0.1, 0.2, 1.0]","[0.1, 0.2, 0.3, 1.1]","[0.0, 0.1, 0.15, 1.0]"], 1, "Each start at least 0.1 after the last one. After a pause it begins at once."],
  ["t", "Three threads are to print “first”, “second”, “third”. Explain a solution and why it is right.", "I take two events. The first thread prints and sets the first event. The second waits for the first event, prints and sets the second. The third waits for the second. It is right because “second” can only be printed after the first event is set, and it is set only after “first” has been printed; likewise for the third. If a thread starts late, the event is already set and it does not wait. A sleep would be no solution, because nobody promises how long the others need."],
  ["t", "How do two threads print the numbers 1 to n in turn? What has to be watched at the end?", "Two semaphores, odd with 1 and even with 0. The odd thread takes its own, writes, and releases the other’s, the even one the other way round. There is always only one permission in the system, so they take turns strictly. At the end nobody may wait for a release that never comes. So each thread goes through its own range of numbers and waits exactly as often as the other releases. I test with even and odd n and with n = 1. With a condition and a variable turn it works too, and for more rules."],
  ["t", "Why does `Condition.wait()` stand in a loop?", "After waking up the thread first has to get the lock back. Between notify and that moment another thread can have come, taken the element, and the condition is false again. With if it would go on and take from an empty queue. In addition notify_all wakes several although there is only something for one. So the condition is checked again after each waking up, and waits on if it does not hold. cond.wait_for with a function contains exactly this loop and is the clearer form."],
  ["t", "Describe a bounded queue with `put` and `get` for several threads.", "Inside there are a deque, a lock, and two conditions over the same lock, not_full and not_empty. put takes the lock, waits in a loop while the queue is full, appends and wakes one that is waiting on not_empty. get waits while it is empty, takes the first element and wakes one on not_full. Because each condition has only one kind of waiting thread, notify is enough. A full queue slows the producer down. In the project I use queue.Queue with maxsize, which also offers timeouts."],
  ["t", "How would you build a crawler that loads at most four pages at a time and three per second?", "A ThreadPoolExecutor with four workers limits what runs at the same time. The rate is a second thing: a small object gives each request its start time under a lock, at least a third of a second after the previous one, and the waiting takes place outside the lock. The main thread keeps the set of seen addresses, waits for finished futures and submits new links, so the set needs no lock. Errors are caught per page. In addition a limit for depth and pages, a timeout per request, limits per host and robots.txt."],
  ["t", "What is a race condition? Give an example and the cure.", "The result depends on which thread gets its turn when. Example: two threads check whether an address has been seen, both find no, both load it. Or count += 1, where both read the same old value. The check and the action belong together, but somebody can get in between. The cure is a lock around both steps, a single atomic operation, or an owner to whom all send messages. The GIL does not help, since it protects single instructions and not sequences of them."],
  ["t", "What is a deadlock, and how do you prevent it?", "Several threads wait for each other in a circle, each holds something that the next one needs. It takes exclusive use, holding while waiting, no taking away and a circle. I break the circle by always taking several locks in the same order, for example by number. Further ways: take only one lock at a time, acquire with a timeout and give everything back, or do no foreign calls while holding a lock. In tests a join with a timeout finds the deadlock, and faulthandler shows where the threads are standing."],
  ["t", "Threads, processes or asyncio: how do you decide?", "I ask what the program waits for. If it calculates, I need processes, because in the normal build only one thread runs Python code at a time. If it waits for network or disk, threads or asyncio are right. With a synchronous library and up to about a hundred parallel requests I take a thread pool, since the code hardly changes. For thousands of connections asyncio is better, if there are async libraries. Single blocking calls I put into asyncio.to_thread. And before all that I measure whether it is worth it."],
  ["t", "How do you test concurrent code reliably?", "I do not hope for the bad moment, I force it. I start the threads in the wrong order, and with a Barrier I bring them to the critical place at the same time. The results go into a list, which I compare. Each join gets a timeout, and then I check is_alive, so a deadlock becomes a failed test and does not hang. I repeat the test several times and under load. In addition I argue in words which variable is protected by which lock, because no number of green runs is a proof."],
  ["t", "What is safe in asyncio without a lock, and what is not?", "All tasks run in one thread, and a change happens only at await. So everything between two awaits is not interrupted: count += 1 or checking and adding to a set. As soon as an await stands between check and action, for example loading a page, another task can do the same check in the meantime. Then I need an asyncio.Lock, or I mark the address before the await. A blocking call is a different problem: it stops all tasks, so it belongs in to_thread."],
  ["c", "n threads in order", "Write `run_in_order(jobs)`: starts one thread per function in `jobs`, in **reverse** order, and makes sure that the functions run one after the other in the order of the list. It returns the list of results. Each function must run in a thread of its own.", `from threading import Thread

def run_in_order(jobs):
    results = []
    threads = [Thread(target=lambda job=job: results.append(job())) for job in reversed(jobs)]
    for t in threads:
        t.start()
    for t in threads:
        t.join()
    return results`, `from threading import current_thread, main_thread
log, who = [], set()
def job(i):
    def f():
        who.add(current_thread().name)
        assert current_thread() is not main_thread()
        log.append(i)
        return i * i
    return f
for _ in range(20):
    log.clear(); who.clear()
    assert run_in_order([job(i) for i in range(8)]) == [i * i for i in range(8)]
    assert log == list(range(8)) and len(who) == 8, "one thread per function"
assert run_in_order([]) == []`, `from threading import Event, Thread

def run_in_order(jobs):
    turns = [Event() for _ in range(len(jobs) + 1)]
    results = [None] * len(jobs)

    def worker(i):
        turns[i].wait()
        try:
            results[i] = jobs[i]()
        finally:
            turns[i + 1].set()

    threads = [Thread(target=worker, args=(i,), daemon=True) for i in reversed(range(len(jobs)))]
    for t in threads:
        t.start()
    turns[0].set()
    for t in threads:
        t.join(timeout=10)
    return results`, {"local":"starts threads"}],
  ["c", "A cache that loads once", "Write `class OnceCache(load)` with `get(key)`: calls `load(key)` for each key only **once**, even if many threads ask at the same time; all get the same result. Different keys must be able to load at the same time.", `class OnceCache:
    def __init__(self, load):
        self.load, self.data = load, {}
    def get(self, key):
        if key not in self.data:
            self.data[key] = self.load(key)
        return self.data[key]`, `from threading import Barrier, Thread
import time
calls = []
def slow(key):
    calls.append(key)
    time.sleep(0.05)
    return [key]
c, start, got = OnceCache(slow), Barrier(8), []
def ask():
    start.wait()
    got.append(c.get("a"))
ts = [Thread(target=ask, daemon=True) for _ in range(8)]
[t.start() for t in ts]; [t.join(10) for t in ts]
assert calls == ["a"], f"loaded {len(calls)} times"
assert len(got) == 8 and all(x is got[0] for x in got)
meet = Barrier(2)
def together(key):
    meet.wait(timeout=5)          # works only if both load at the same time
    return key
c2, res = OnceCache(together), []
ts = [Thread(target=lambda k=k: res.append(c2.get(k)), daemon=True) for k in "xy"]
[t.start() for t in ts]; [t.join(10) for t in ts]
assert sorted(res) == ["x", "y"], "different keys must load at the same time"`, `from threading import Lock

class OnceCache:
    def __init__(self, load):
        self._load, self._data, self._locks, self._lock = load, {}, {}, Lock()

    def get(self, key):
        with self._lock:                                  # short: only find the lock of the key
            key_lock = self._locks.setdefault(key, Lock())
        with key_lock:
            if key not in self._data:
                self._data[key] = self._load(key)
            return self._data[key]`, {"local":"starts threads"}],
  ["c", "Crawl with a limit", "Write `async def crawl(start, load, limit)`: `await load(url)` returns the links of a page. Load all reachable pages, each only once, at most `limit` at the same time, and return the set of all addresses. A page whose loading raises an exception counts as visited, without links.", `import asyncio

async def crawl(start, load, limit):
    seen, todo = set(), [start]
    while todo:
        url = todo.pop()
        seen.add(url)
        todo += await load(url)
    return seen`, `import asyncio
web = {"/": ["/1", "/2", "/3", "/4"], "/1": ["/", "/5"], "/2": ["/5", "/bad"], "/3": ["/6"], "/4": [], "/5": ["/1"], "/6": ["/6"]}
active = most = 0
loaded = []
async def load(url):
    global active, most
    loaded.append(url)
    active += 1
    most = max(most, active)
    await asyncio.sleep(0.01)
    active -= 1
    return web[url]
async def check():
    r = await asyncio.wait_for(crawl("/", load, 3), 10)
    assert r == set(web) | {"/bad"}, r
    assert sorted(loaded) == sorted(r), "each page once"
    assert most == 3, f"{most} at the same time"
asyncio.run(check())`, `import asyncio

async def crawl(start, load, limit):
    places, seen = asyncio.Semaphore(limit), {start}

    async def visit(url):
        try:
            async with places:
                links = await load(url)
        except Exception:
            return
        new = [x for x in dict.fromkeys(links) if x not in seen]
        seen.update(new)                                  # no await in between: safe
        await asyncio.gather(*(visit(x) for x in new))

    await visit(start)
    return seen`, {"local":"needs its own event loop"}],
],
/* == end coding-concurrency == */
/* == coding-files-data == */
'coding-files-data': [
  ["m", "A log file has 20 GB. Which line keeps the memory small?", ["`for line in f:`","`for line in f.readlines():`","`for line in f.read().split(\"\\n\"):`","`for line in list(f):`"], 0, "Only the loop over the file itself holds one line at a time."],
  ["m", "Why should `encoding=\"utf-8\"` stand in `open`?", ["Otherwise the file is opened as binary","It makes reading faster","The default depended on the system before Python 3.15","Without it umlauts are forbidden"], 2, "The same program then behaves differently on Windows and Linux."],
  ["m", "What does an empty line in the middle of a file look like when you loop over it?", ["`\"\"`","`\"\\n\"`","`None`","It is skipped"], 1, "It is true as a condition. Only the end of the file gives an empty string."],
  ["m", "What is the best way to deal with a few unreadable lines in a log?", ["Let the program stop at the first one","Skip them without a word","Correct them by guessing","Skip them, count them and report the number"], 3, "Nobody wants a crash after three hours, and nobody wants silent gaps."],
  ["m", "Nine of ten lines cannot be parsed. What is right?", ["Stop with a clear message, the format is not the expected one","Go on and report the tenth","Try the same line again","Raise the limit for the memory"], 0, "Then the assumption about the format is wrong, not the single line."],
  ["m", "Why is the regular expression compiled outside the loop?", ["Otherwise it finds nothing","`match` does not exist without compile","It is clearer and saves looking up the pattern for each line","Compiled patterns ignore broken lines"], 2, "`re` has a cache of its own, but the lookup per line costs time as well."],
  ["m", "What does `Counter(words).most_common(3)` return?", ["A dict with three entries","A list of three pairs (word, number)","The three words without numbers","A Counter"], 1, "Sorted by number, the largest first."],
  ["m", "Two words are equally frequent. Which one stands first in `most_common`?", ["The shorter one","The one that comes first in the alphabet","That is random","The one that was seen first"], 3, "If another order is wanted, sort yourself with `(-n, word)`."],
  ["m", "What does the memory of a word count depend on?", ["The number of different words","The length of the text","The number of lines","The value of k"], 0, "As long as you update line by line and do not collect all words."],
  ["m", "Which value can not be calculated exactly from running numbers in one pass?", ["The average","The maximum","The median","The number of errors"], 2, "It needs all values, or a histogram gives an approximate answer."],
  ["m", "Address a has an average of 10 ms, b one of 30 ms. What is the overall average?", ["20 ms","It cannot be said without the number of requests","40 ms","30 ms"], 1, "Averages of averages are wrong if the groups differ in size."],
  ["m", "The keys do not fit into one dict. How do you divide the file into parts?", ["By line number","By the size of the lines","At random","By the hash of the key"], 3, "Then all lines with the same key are in the same part."],
  ["m", "Several processes divide keys with `hash(key) % 8`. What is the problem?", ["For strings `hash` differs from process to process","`hash` is always negative","`hash` does not work with strings","8 is not a prime number"], 0, "Take `zlib.crc32` or `hashlib`, these are the same everywhere."],
  ["m", "Why not `line.split(\",\")` for CSV?", ["It is too slow","It removes the spaces","A field in quotation marks may contain commas","It only works with ASCII"], 2, "The csv module knows quotation marks and line breaks inside fields."],
  ["m", "What does `csv.DictReader` return for the column price with 3.50?", ["`3.5` as a float","`\"3.50\"` as a str","`Decimal(\"3.50\")`","`350`"], 1, "Everything that comes out is text. Converting is your task."],
  ["m", "A CSV written on Windows has an empty line after each row. What is missing?", ["`encoding=\"utf-8\"`","`writeheader()`","`delimiter=\";\"`","`newline=\"\"` in `open`"], 3, "Otherwise `\\r\\n` becomes `\\r\\r\\n`."],
  ["m", "The first column of a file from Excel is called `\\ufeffname`. What helps?", ["`encoding=\"utf-8-sig\"`","`errors=\"ignore\"`","`delimiter=\"\\t\"`","`newline=\"\"`"], 0, "This encoding removes the mark at the beginning."],
  ["m", "What is `os.replace(tmp, path)` good for when saving?", ["It makes a backup","It compresses the file","Readers see the old or the new file, never half a one","It checks the content"], 2, "Both files must be on the same drive, so write the second one next to the first."],
  ["m", "Why should `write_report` take an open file and not a path?", ["Paths are slower","A test can hand over `io.StringIO()`","csv cannot open paths","So the encoding does not matter"], 1, "And the same function writes to a file, to the screen or into memory."],
  ["m", "A job runs every night and is started twice by mistake. What should happen?", ["The numbers are doubled","An error","The second run deletes the report","The same report as with one run"], 3, "Calculate anew for the given day instead of appending."],
  ["o", `import io
f = io.StringIO("a\\n\\nb")
print([line for line in f])`, ["['a', '', 'b']","['a\\n', '\\n', 'b']","['a\\n', 'b']","['a', 'b']"], 1, "The line ends stay. The last line has none here."],
  ["o", `from collections import Counter
c = Counter("banana")
print(c.most_common(2), c["x"])`, ["[('b', 1), ('a', 3)] 0","[('a', 3), ('b', 1)] 0","KeyError","[('a', 3), ('n', 2)] 0"], 3, "A missing key counts 0 and raises no error."],
  ["o", `print("a,b,,c".split(","), "a b  c".split())`, ["['a', 'b', '', 'c'] ['a', 'b', 'c']","['a', 'b', 'c'] ['a', 'b', 'c']","['a', 'b', '', 'c'] ['a', 'b', '', 'c']","['a', 'b', 'c'] ['a', 'b', '', 'c']"], 0, "With a separator empty fields stay, without one runs of spaces count as one."],
  ["o", `import csv
print(next(csv.reader(['"Tea, green",3.50,"say ""hi"""'])))`, ["['\"Tea', ' green\"', '3.50', '\"say \"\"hi\"\"\"']","['Tea, green', 3.5, 'say \"hi\"']","['Tea, green', '3.50', 'say \"hi\"']","['Tea, green', '3.50', 'say \"\"hi\"\"']"], 2, "A doubled quotation mark in a field means one. The number stays text."],
  ["o", `prices = ["10", "9", "100"]
print(max(prices), max(prices, key=int), sorted(prices))`, ["100 100 ['9', '10', '100']","9 100 ['10', '100', '9']","9 9 ['9', '10', '100']","100 100 ['10', '100', '9']"], 1, "Text is compared character by character, and \"9\" is greater than \"1\"."],
  ["o", `import re
print(re.findall(r"\\w+", "Don't stop, tea!".lower()))`, ["[\"don't\", 'stop', 'tea']","['Don', 't', 'stop', 'tea']","['don', 't', 'stop,', 'tea!']","['don', 't', 'stop', 'tea']"], 3, "The apostrophe is not a word character, so the word is torn apart."],
  ["o", `from collections import Counter
a, b = Counter(tea=2, ham=1), Counter(tea=1, ham=-1)
print(dict(a + b), dict(sum([a, a], Counter())))`, ["{'tea': 3} {'tea': 4, 'ham': 2}","{'tea': 3, 'ham': 0} {'tea': 4, 'ham': 2}","{'tea': 3} {'tea': 2, 'ham': 1}","TypeError"], 0, "Adding Counters drops everything that is not greater than 0."],
  ["o", `import io
f = io.StringIO("one\\ntwo\\n")
print(len(f.read()), repr(f.read()), f.seek(0), f.readline().strip())`, ["8 'one\\ntwo\\n' 0 one","6 '' 0 one","8 '' 0 one","8 None 0 one"], 2, "After the first read the position is at the end. seek returns the new position."],
  ["o", `import csv, io
out = io.StringIO()
csv.writer(out).writerow(["a,b", 1, None, 'x"y'])
print(repr(out.getvalue()))`, ["'a,b,1,None,x\"y\\n'","'\"a,b\",1,,\"x\"\"y\"\\r\\n'","'\"a,b\",1,None,\"x\"\"y\"\\r\\n'","'\"a,b\",\"1\",\"\",\"x\"\"y\"\\n'"], 1, "Quotation marks only where needed, None becomes empty, and the line ends with \\r\\n."],
  ["o", `from itertools import groupby
data = ["a", "a", "b", "a"]
print([(k, len(list(g))) for k, g in groupby(data)])`, ["[('a', 3), ('b', 1)]","[('a', 2), ('b', 1)]","[('b', 1), ('a', 3)]","[('a', 2), ('b', 1), ('a', 1)]"], 3, "groupby only joins neighbours. For totals sort first or use a Counter."],
  ["o", `import re
m = re.match(r"(?P<path>\\S+) (?P<status>\\d{3})", "/tea 200 13")
print(m["path"], m["status"] == 200, m.groupdict())`, ["/tea False {'path': '/tea', 'status': '200'}","/tea True {'path': '/tea', 'status': '200'}","/tea True {'path': '/tea', 'status': 200}","/tea False {'path': '/tea', 'status': '200 13'}"], 0, "Groups are always text, so the comparison with 200 is false."],
  ["o", `rows = [("b", 2), ("a", 2), ("c", 5)]
print(sorted(rows, key=lambda t: (-t[1], t[0])))`, ["[('a', 2), ('b', 2), ('c', 5)]","[('c', 5), ('b', 2), ('a', 2)]","[('c', 5), ('a', 2), ('b', 2)]","[('b', 2), ('a', 2), ('c', 5)]"], 2, "Large numbers first because of the minus, then by the alphabet."],
  ["t", "You get a log file of 50 GB and are to name the ten most frequent addresses. How do you proceed?", "I first ask what a line looks like and how many different addresses there are. Then I loop over the open file, so only one line is in memory, parse the address and update a Counter. At the end most_common(10). The memory depends on the different addresses, not on the size of the file. Broken lines are counted and reported. If the addresses do not fit into memory, I divide the lines by a hash of the address into smaller files, count each alone and take the best of all of them."],
  ["t", "How do you divide a program that analyses a file so that it can be tested?", "Into reading, parsing, collecting and writing. parse takes one line and returns an object or None. analyse takes any iterable of lines, so a list in the test and an open file in real use. write_report takes rows and an open file, in the test a StringIO. Only a small main function knows paths. Then I can test a normal, a broken and an empty line without a single file, and also the case without any lines, in which an average would otherwise divide by zero."],
  ["t", "How do you deal with broken lines in the input?", "A single bad line must not stop a run of several hours, but it must not vanish silently either. So the parser returns None or raises a ValueError, and the caller counts these cases and keeps the first few as examples. At the end the number stands in the report. If the share is above a limit, for example one per cent, I stop, because then the format has probably changed and the numbers would be wrong. For data about money I would be stricter and stop at the first error."],
  ["t", "Which figures can be calculated in one pass with little memory, and which cannot?", "Number, sum, minimum and maximum can be continued step by step, and from sum and number I get the average. The variance works too with Welford’s method. The results of several parts can be joined, as long as I keep sum and number and not the finished averages. The median and percentiles need all values in order. For large data I count in classes, so a histogram, and give an approximate value, or I take a sample. The number of different values needs a set, or an estimate such as HyperLogLog."],
  ["t", "Why is the csv module better than splitting at the comma? Which traps remain?", "Fields may stand in quotation marks and contain commas, quotation marks and line breaks. split tears these apart, the module does not. With DictReader I also access by name, so a new column does no harm. Traps that remain: everything is text and has to be converted, open needs newline=\"\" or there are empty lines on Windows, files from Excel may begin with a byte order mark or use a semicolon, and missing columns come as None. When exporting, texts beginning with an equals sign can be formulas in Excel."],
  ["t", "How do you make sure that a report file is never half written?", "I write the new content completely into a temporary file in the same folder and close it. Then I call os.replace, which puts it in place of the old one in a single step. Whoever reads meanwhile gets the old or the new version. If the program dies during writing, the old report is untouched, only the temporary file is left. It must be in the same folder, because renaming across drives is not possible in one step. If a power failure matters, I call flush and os.fsync before."],
  ["t", "What does it mean that a nightly job is idempotent, and how do you achieve it?", "Running it twice has the same result as running it once. That is important because jobs are repeated after errors or started twice by mistake. I achieve it by calculating the result for a given day completely and replacing the old one, instead of appending or adding to it. The day is a parameter and not simply today, so a failed run can be repeated later. In a database I use an upsert with a unique key, or I delete the day and insert it again in one transaction."],
  ["t", "When do you take the shell, Python, SQL or pandas for an analysis?", "For one quick question to a log grep, cut, sort and uniq in the shell are enough. If the analysis runs regularly, has rules and must handle errors, I write a small Python program with tests. If there are many different questions to the same data or it is larger than the memory, I load it into a database such as SQLite and use GROUP BY. For exploring tables, joining and drawing pandas or Polars is convenient, but pandas usually needs all the data in memory. I would ask what is available and who maintains it."],
  ["t", "How can the analysis of many log files be sped up?", "First I measure, usually parsing takes most of the time and not the counting. A simple split instead of a regular expression may help, or a quick check with in before the regex, so that uninteresting lines are dropped early. Then I divide by files: a ProcessPoolExecutor handles one file per process, because parsing is calculation and threads do not help with it in the normal build. Each process returns its Counter, and I add them up. It is important that partial results can be joined, so sums and numbers instead of averages."],
  ["t", "How do you find the most frequent words in a text, and which questions do you ask first?", "I ask what counts as a word: upper and lower case, apostrophes, hyphens, numbers, and whether small words such as “the” are to be left out. Then I read line by line, change to lower case, find the words with a regular expression and update a Counter. most_common(k) uses a heap and is faster than sorting everything if k is small. For equal counts I ask for the desired order and sort by minus number and word. Without Counter it is a dict with get and sorted."],
  ["c", "Log analysis", "Write `analyse(lines)`. A line looks like `10:15:02 GET /tea 200 13` (time, method, path, status, ms). Return a dict with `\"paths\"`: list of `(path, requests, average_ms)`, most requests first, equal ones by path, average rounded to 1 digit; `\"errors\"`: dict hour → number of answers with status ≥ 500 (only hours with errors); `\"broken\"`: number of lines that do not fit. Empty lines do not count. `lines` may be a generator.", `def analyse(lines):
    counts, errors = {}, {}
    for line in lines:
        time, method, path, status, ms = line.split()
        counts[path] = counts.get(path, 0) + 1
        if status >= "500":
            errors[time[:2]] = errors.get(time[:2], 0) + 1
    return {"paths": sorted(counts.items()), "errors": errors, "broken": 0}`, `log = ["10:15:02 GET /tea 200 13\\n", "10:15:09 GET /ham 500 40\\n", "\\n", "11:59:59 GET /tea 200 28\\n",
       "broken line\\n", "11:00:01 POST /egg 503 20\\n", "11:00:02 GET /tea abc 20\\n", "11:10:02 GET /egg 502 21"]
r = analyse(line for line in log)
assert r["paths"] == [("/egg", 2, 20.5), ("/tea", 2, 20.5), ("/ham", 1, 40.0)], r["paths"]
assert r["errors"] == {10: 1, 11: 2}, "hours as numbers, only those with errors"
assert r["broken"] == 2, "two lines do not fit, the empty one does not count"
assert analyse([]) == {"paths": [], "errors": {}, "broken": 0}
assert analyse(["09:00:00 GET / 404 1"])["errors"] == {}, "404 is not a server error"`, `import re
from collections import Counter

LINE = re.compile(r"(\\d\\d):\\d\\d:\\d\\d [A-Z]+ (\\S+) (\\d{3}) (\\d+)")

def analyse(lines):
    number, total, errors, broken = Counter(), Counter(), Counter(), 0
    for line in lines:
        line = line.strip()
        if not line:
            continue
        m = LINE.fullmatch(line)
        if m is None:
            broken += 1
            continue
        hour, path, status, ms = m.groups()
        number[path] += 1
        total[path] += int(ms)
        if int(status) >= 500:
            errors[int(hour)] += 1
    paths = [(p, n, round(total[p] / n, 1)) for p, n in sorted(number.items(), key=lambda t: (-t[1], t[0]))]
    return {"paths": paths, "errors": dict(errors), "broken": broken}`],
  ["c", "Top words", "Write `top_words(lines, k, stop=())`: the k most frequent words as a list of `(word, number)`. Upper and lower case are the same, an apostrophe inside a word belongs to it (`don't`), punctuation does not. Words in `stop` do not count. Equal numbers: by the alphabet. `lines` may be a generator that is too large for the memory.", `from collections import Counter

def top_words(lines, k, stop=()):
    words = " ".join(lines).split()
    return Counter(words).most_common(k)`, `text = ["Tea, tea and ham.\\n", "Don't forget the TEA and the ham!\\n", "\\n", "'Quoted' words: don't"]
assert top_words(text, 3) == [("tea", 3), ("and", 2), ("don't", 2)], top_words(text, 3)
assert top_words(text, 2, stop={"tea", "and", "the"}) == [("don't", 2), ("ham", 2)]
assert ("quoted", 1) in top_words(text, 99), "the quotation marks do not belong to the word"
assert top_words([], 5) == [] and top_words(["b a"], 5) == [("a", 1), ("b", 1)]
import tracemalloc
def many():
    for i in range(20000):
        yield "tea ham egg milk " * 5
tracemalloc.start()
assert top_words(many(), 1) == [("egg", 100000)]
peak = tracemalloc.get_traced_memory()[1]
tracemalloc.stop()
assert peak < 500_000, "do not collect all the lines"`, `import re
from collections import Counter

WORD = re.compile(r"\\w+(?:'\\w+)*")

def top_words(lines, k, stop=()):
    stop, counts = set(stop), Counter()
    for line in lines:
        counts.update(w for w in WORD.findall(line.lower()) if w not in stop)
    return sorted(counts.items(), key=lambda t: (-t[1], t[0]))[:k]`],
  ["c", "CSV report", "Write `report(source, out)`: `source` is an open CSV file with the columns `name`, `category`, `price`, `count` (in any order, perhaps with others too). Write to `out` a CSV with the header `category,items,total`: items is the sum of `count`, total the sum of price · count with exactly two digits. Largest total first, equal ones by category. Calculate with `Decimal`. Line end `\\n`.", `def report(source, out):
    totals = {}
    next(source)
    for line in source:
        name, category, price, count = line.split(",")
        totals[category] = totals.get(category, 0) + float(price) * int(count)
    for category, total in totals.items():
        out.write(f"{category},{total}\\n")`, `import csv, io
def run(text):
    out = io.StringIO()
    report(io.StringIO(text), out)
    return out.getvalue()
a = run('name,category,price,count\\n"Tea, green",drinks,3.50,2\\nHam,food,12,1\\nMilk,drinks,0.10,3\\n')
assert a == "category,items,total\\nfood,1,12.00\\ndrinks,5,7.30\\n", a
b = run('count,note,price,category,name\\n1,x,0.10,"b, c",n\\n2,"two\\nlines",0.05,a,m\\n')
assert b == 'category,items,total\\na,2,0.10\\n"b, c",1,0.10\\n', b
assert run("name,category,price,count\\n") == "category,items,total\\n"
big = run("name,category,price,count\\n" + "x,c,0.10,1\\n" * 1000)
assert big == "category,items,total\\nc,1000,100.00\\n", "no rounding errors"`, `import csv
from collections import Counter, defaultdict
from decimal import Decimal

def report(source, out):
    items, totals = Counter(), defaultdict(Decimal)
    for row in csv.DictReader(source):
        n = int(row["count"])
        items[row["category"]] += n
        totals[row["category"]] += Decimal(row["price"]) * n
    writer = csv.writer(out, lineterminator="\\n")
    writer.writerow(["category", "items", "total"])
    for category, total in sorted(totals.items(), key=lambda t: (-t[1], t[0])):
        writer.writerow([category, items[category], f"{total:.2f}"])`],
],
/* == end coding-files-data == */
};
