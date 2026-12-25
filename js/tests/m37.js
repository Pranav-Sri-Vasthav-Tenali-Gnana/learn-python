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
};
