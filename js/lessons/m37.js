import { lesson } from '../mk.js';

export default {
/* == coding-strings == */
'coding-strings': lesson({
  min: 30,
  learn: ["Ask the four questions that every string task needs","Test anagrams by sorting and by counting","Find the first unique character in two passes","Compress and expand a text without an off-by-one error","Check palindromes with a slice and with two pointers","Build strings in linear time"],
  met: ["Input", "Operation", "Result"],
  boxes: [["text","Text","layers","input"],["ask","Clarify","search","case, spaces, empty"],["work","Work","gear","count or walk"],["out","Answer","check","str or bool"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "The word game", h: "What does an interviewer want to see in five lines?", 
      p: ["A small word game needs four functions. Are two words anagrams? Which letter occurs only once? How do you store “aaabbc” briefly? Is a sentence a palindrome? These are the four most frequent string questions in Python interviews, and each of them has a solution of one to five lines. That is exactly why nobody is impressed by the bare line. What counts is what you say before and after it.",
          "So this module works differently from the last one. The algorithms are simple, and you know the tools: dict, two pointers, slices. The point is to go through each task in the same way: ask what is meant, write the short clear solution, name its cost, and then offer the second one, which shows that you could do without the built-in helper. Whoever does this calmly in five minutes has passed this part."],
      c: ["key","Clarify, write the clear version, name the cost, offer the second way."], on: ["text"], o: {"mem":{"l":"The word game","c":["“Are listen and silent anagrams?”","clarify, count, compare","True, O(n)"],"hl":[2]}},
      f: [["text","mem","good","clarify, count, compare"]], note: "Counter(\"listen\") == Counter(\"silent\")", m: ["“Are listen and silent anagrams?”","clarify, count, compare","True, O(n)"] },
    { tag: "CONCEPT", n: "Four questions first", h: "What do you ask before you write?", 
      p: ["First: do upper and lower case count as the same? “Listen” and “Silent” are anagrams only if you ignore it. Second: what about spaces and punctuation? For “A man, a plan, a canal: Panama” everything depends on this. Third: what is the answer for the empty text? Usually an empty text is a palindrome and has no unique letter. Fourth: only a to z, or any Unicode text? An array of 26 counters works only in the first case.",
          "These questions cost half a minute and are often part of the grading. If nobody answers, decide yourself and say it aloud: “I assume that case does not matter, and I put this into a separate step.” That is the best move, since the function that cleans the text then stands apart from the function that computes. If the assumption changes, one line changes. For the comparison without case use `casefold()`, which also handles letters such as the German ß."],
      c: ["key","Case, spaces and punctuation, empty text, which alphabet. Then clean in a step of its own."], on: ["ask"], o: {"mem":{"l":"Four questions first","c":["“A man, a plan”","keep letters, casefold","“amanaplan”"],"hl":[2]}},
      f: [["ask","mem","good","keep letters, casefold"]], note: "clean = \"\".join(c for c in text if c.isalnum()).casefold()", m: ["“A man, a plan”","keep letters, casefold","“amanaplan”"] },
    { tag: "SOLUTION", n: "Anagrams", h: "Sort or count?", 
      p: ["Two words are anagrams if they have the same letters equally often. The shortest solution is `sorted(a) == sorted(b)`: bring both into the same order and compare. It is right, readable and costs O(n log n). The second is `Counter(a) == Counter(b)`: count and compare the counts, O(n). Name both and say which one you take. For words of ten letters the difference does not matter, for texts of a million characters it does.",
          "The third version comes when you are asked “without Counter”. One dict: go up by one for each letter of the first word, down by one for each of the second. At the end all must be 0. You can stop early: different lengths are never anagrams, and if a number falls below zero, the letter occurs too often. This early exit is the reason why the version by hand can even be faster than the elegant one."],
      c: ["key","`sorted` is the shortest, `Counter` is linear, one dict with + and − can stop early."], on: ["work"], o: {"mem":{"l":"Anagrams","c":["listen, silent","+1 for each on the left, −1 on the right","all 0: True"],"hl":[2]}},
      f: [["work","mem","good","+1 for each on the left, −1 on the right"]], note: "sorted(a) == sorted(b)      # or Counter(a) == Counter(b)", m: ["listen, silent","+1 for each on the left, −1 on the right","all 0: True"],
      table: [["Version","Time","Say about it"],["`sorted(a) == sorted(b)`","O(n log n)","shortest, no import"],["`Counter(a) == Counter(b)`","O(n)","clear and linear"],["one dict, + and −","O(n)","can stop early"],["`all(a.count(c) == b.count(c) for c in a)`","O(n²)","avoid, and a length check is missing"]] },
    { tag: "PROBLEM", n: "set is not enough", h: "Why are “aab” and “abb” not anagrams?", 
      p: ["A popular quick answer is `set(a) == set(b)`. It asks only which letters occur, not how often. So “aab” and “abb” would be anagrams, and even “ab” and “aaabbb”. The test with “listen” and “silent” passes, because no letter occurs twice there. That is the general danger in these tasks: the example of the interviewer is friendly, and the wrong solution works for it. So always test one input with duplicates.",
          "The second trap is the comparison letter by letter: “each letter of a occurs in b”. That is the same mistake in other words, and in addition it is O(n²). The third trap is removing letters from a list: `rest.remove(c)` is right but walks the list each time, so O(n²) again, and it raises a ValueError if the letter is missing. For short words this is acceptable. Say it anyway, before somebody asks."],
      c: ["warn","`set` forgets how often. Test every string task with duplicates: “aab” and “abb”."], bad: ["work"], o: {"mem":{"l":"set is not enough","c":["“aab”, “abb”","set: {a, b} == {a, b}","True, but wrong"],"hl":[2]}},
      f: [["work","mem","bad","set: {a, b} == {a, b}"]], note: "set(\"aab\") == set(\"abb\")   # True!", m: ["“aab”, “abb”","set: {a, b} == {a, b}","True, but wrong"] },
    { tag: "SOLUTION", n: "The first unique", h: "Which letter is the first that occurs only once?", 
      p: ["In “swiss” the s occurs three times, w and i once. The first unique letter is w. One pass is not enough, since at the w you do not know yet whether another one follows. So two passes: count first, then go through the text again and return the first with the count 1. Both are O(n), together still O(n). `next((c for c in text if counts[c] == 1), None)` puts the second pass into one line, with None for “there is none”.",
          "Popular follow-ups: “the index in place of the letter” needs `enumerate`. “In one pass, for a stream” needs a dict that remembers the order: a letter seen for the first time comes in, seen for the second time it goes out, and the first key is the answer. The slow version is `text.count(c) == 1` for each letter, short but O(n²). With 100,000 letters that is a noticeable wait, so mention why you count beforehand."],
      c: ["key","Two passes: first count, then ask in the original order."], on: ["work"], o: {"mem":{"l":"The first unique","c":["“swiss”","s: 3, w: 1, i: 1","the first with 1 is w"],"hl":[2]}},
      f: [["work","mem","good","s: 3, w: 1, i: 1"]], note: "next((c for c in text if counts[c] == 1), None)", m: ["“swiss”","s: 3, w: 1, i: 1","the first with 1 is w"] },
    { tag: "SOLUTION", n: "Compression", h: "How does aaabbc become a3b2c1?", 
      p: ["Run-length encoding: each run of equal characters becomes the character and its number. By hand you remember the current character and a counter. If the next one is equal, the counter goes up. If not, write the finished run away and begin a new one. The famous mistake sits at the end: the last run is followed by nothing that would trigger the writing. So after the loop it must be written once more, and for the empty text this must not fail.",
          "With `itertools.groupby` this mistake cannot happen: it delivers runs of equal neighbours, and `len(list(group))` is the length. One line, linear. But show that you can do it by hand, because the follow-up “without itertools” comes surely. And ask about the format: does a single character become “c” or “c1”? Shall the original come back if the result is not shorter? “abc” would become “a1b1c1”, twice as long as before."],
      c: ["key","Write a run away when the character changes, and once more after the loop."], on: ["work"], o: {"mem":{"l":"Compression","c":["“aaabbc”","runs aaa, bb, c","“a3b2c1”"],"hl":[2]}},
      f: [["work","mem","good","runs aaa, bb, c"]], note: "\"\".join(f\"{c}{len(list(g))}\" for c, g in groupby(text))", m: ["“aaabbc”","runs aaa, bb, c","“a3b2c1”"] },
    { tag: "SOLUTION", n: "And back again", h: "How do I read a number with several digits?", 
      p: ["“a3b12” is to become three a and twelve b. Whoever reads one character and one digit fails at the 12. So collect digits as long as they come: `n = n * 10 + int(ch)`. If a letter comes, the run before it is finished. Again there is a last run after the loop. The shorter way is a regular expression: `re.findall(r\"(\\D)(\\d+)\", s)` returns pairs of a character and a number, and for each pair `c * int(n)` is the run.",
          "This function is also the best test for the first one: `expand(compress(t)) == t` must hold for every text. With such a round trip you need no expected values, and a loop over random texts finds nearly every mistake. It also uncovers a weakness of the format: if the text itself contains digits, “a111” could mean several things. Then you need an escape or another form, for example pairs in a list. Whoever finds this alone makes a very good impression."],
      c: ["key","Gather digits with `n = n * 10 + int(ch)`. Test with the round trip."], on: ["out"], o: {"mem":{"l":"And back again","c":["“a3b12”","(a, 3), (b, 12)","aaa and twelve times b"],"hl":[2]}},
      f: [["out","mem","good","(a, 3), (b, 12)"]], note: "\"\".join(c * int(n) for c, n in re.findall(r\"(\\D)(\\d+)\", s))", m: ["“a3b12”","(a, 3), (b, 12)","aaa and twelve times b"] },
    { tag: "SOLUTION", n: "Palindromes", h: "Slice or two pointers?", 
      p: ["A palindrome reads the same forwards and backwards. In Python: `s == s[::-1]`, one pass, but a copy of the whole text. Nobody can write it shorter, and for a clean word it is the right answer. For a sentence clean it first, as in the second step. Then “A man, a plan, a canal: Panama” is one too. Say about the slice that it costs O(n) memory. This remark usually leads to the next question by itself.",
          "Without a copy take two pointers, one at each end, moving towards each other. If a character is no letter or digit, the pointer jumps over it. If the two letters differ, it is no palindrome, and you can stop at once. That is O(n) time and O(1) memory. In Python this loop is slower than the slice, because the slice runs in C. So two pointers show understanding, but in the program the slice stays."],
      c: ["key","`s == s[::-1]` in the program, two pointers if asked for O(1) memory."], on: ["work"], o: {"mem":{"l":"Palindromes","c":["“race, car”","clean: racecar, then compare with the reverse","True"],"hl":[2]}},
      f: [["work","mem","good","clean: racecar, then compare with the reverse"]], note: "while i < j: skip signs, compare, move both", m: ["“race, car”","clean: racecar, then compare with the reverse","True"] },
    { tag: "CASE", n: "One mistake allowed", h: "Is “abca” nearly a palindrome?", 
      p: ["“May one character be deleted so that it becomes a palindrome?” For “abca” yes, without the b or the c. Trying out each deletion costs O(n²). Better: walk with two pointers from outside to inside. As long as both are equal, all is well. At the first difference one of the two must go, the left or the right one, there is no other possibility. So check the rest without the left one and the rest without the right one. Two checks, O(n).",
          "The other famous question is “the longest palindrome inside a text”. There you start from the middle: each place, and each gap between two places, is the middle of a possible palindrome, and from there you go outwards as long as both sides are equal. That gives 2n − 1 middles with up to n steps each, O(n²) time and O(1) memory. It is short to write, and it is enough: nobody expects the linear algorithm of Manacher in an interview."],
      c: ["key","At the first difference only two deletions are possible. For the longest: grow from the middle."], on: ["work"], o: {"mem":{"l":"One mistake allowed","c":["“abca”","a = a, but b ≠ c","the rests “c” and “b” are palindromes: True"],"hl":[2]}},
      f: [["work","mem","good","a = a, but b ≠ c"]], note: "rest(i + 1, j) or rest(i, j - 1)", m: ["“abca”","a = a, but b ≠ c","the rests “c” and “b” are palindromes: True"] },
    { tag: "TRADE-OFF", n: "Building strings", h: "Why not simply result += ch?", 
      p: ["Strings cannot be changed. `result += ch` makes a new string and in principle copies all that is there, so n characters cost up to n²/2 steps. CPython has a trick that sometimes avoids the copy, but it depends on how many names point to the string, and other Pythons do not have it. So do not rely on it. Collect the pieces in a list and join them at the end with `\"\".join(parts)`, that is certainly linear.",
          "Reversing words is the classic exercise for it: “I love Python” becomes “Python love I” with `\" \".join(text.split()[::-1])`. Without an argument `split()` removes spaces of any number, at the ends too, `split(\" \")` does not and delivers empty strings. If the question is “in place”, say that this is impossible with `str` in Python, and offer to work on a list of characters: reverse everything, then reverse each word alone."],
      c: ["key","Collect the pieces in a list, then `\"\".join(parts)`. A `str` is never changed in place."], on: ["out"], o: {"mem":{"l":"Building strings","c":["“  I  love Python ”","split() → 3 words, reversed","“Python love I”"],"hl":[2]}},
      f: [["out","mem","good","split() → 3 words, reversed"]], note: "\" \".join(text.split()[::-1])", m: ["“  I  love Python ”","split() → 3 words, reversed","“Python love I”"] },
    { tag: "PROBLEM", n: "More than a to z", h: "Where do 26 counters break?", 
      p: ["The trick `counts[ord(c) - ord(\"a\")] += 1` uses 26 numbers and is faster than a dict in C or Java. In Python it is hardly quicker, and it has a nasty edge: for the letter “A” the index is −32, an IndexError, but for “]” it is −4, which in Python is allowed and counts silently for the w. So if you use it, first check the letters. A `Counter` does not know this problem, and it works for every alphabet.",
          "With Unicode there is one more surprise. The é can be one character or two, an e and an accent that follows it. Both look the same, yet they are not equal, their length differs, and reversing puts the accent on the wrong letter. `unicodedata.normalize(\"NFC\", text)` makes them equal. You need not solve this in the interview, one sentence is enough: “For real names I would normalize first.” That shows experience with real data."],
      c: ["warn","ord(c) − ord(\"a\") can be negative, and Python then counts from the end without a complaint."], bad: ["ask"], o: {"mem":{"l":"More than a to z","c":["“]”","93 − 97 = −4","counts for the w"],"hl":[2]}},
      f: [["ask","mem","bad","93 − 97 = −4"]], note: "unicodedata.normalize(\"NFC\", \"e\\u0301\") == \"é\"", m: ["“]”","93 − 97 = −4","counts for the w"] },
    { tag: "INTERVIEW", n: "Five minutes", h: "How do you present such a small task?", 
      p: ["A good course sounds like this. “Does case matter? Spaces? I assume no for both.” Then write: a function with a clear name, the cleaning first. “This is O(n) for time and for the counters at most as many as there are different characters.” Then test three examples aloud: the friendly one, one with duplicates, the empty text. Finally: “Shall I also show it without Counter?” After that you are done, and the time is left for the next question.",
          "What makes a bad impression: silent typing, a one-liner that you cannot explain, `for i in range(len(s))` where `for ch in s` would do, and `if x == True: return True else: return False` in place of `return x`. These small things are what such a simple question measures. It is no trick question. The interviewer wants to see whether you write Python as somebody who does it every day."],
      c: ["key","Assumption, clear version, cost, three tests, offer the second way."], on: ["out"], o: {"mem":{"l":"Five minutes","c":["“Is it a palindrome?”","clean, compare, O(n), three tests","done in five minutes"],"hl":[2]}},
      f: [["out","mem","good","clean, compare, O(n), three tests"]], note: "return clean == clean[::-1]      # not: if ...: return True else: ...", m: ["“Is it a palindrome?”","clean, compare, O(n), three tests","done in five minutes"] },
    { tag: "RECAP", n: "The word game is finished", h: "What do you keep?", 
      p: ["Four functions, four tools. Anagrams: count and compare. First unique: count, then ask in order. Compression: runs of equal neighbours, by hand with a last write after the loop. Palindrome: reverse or two pointers. Behind them are always the same three ideas, counting in a dict, walking with two positions and grouping neighbours, and nearly all other string tasks in interviews are made of these too.",
          "And the frame stays the same for all lessons of this module: clarify, clear version, cost, tests, second way. The typical errors are also few: `set` loses the number, the last run is forgotten, `split(\" \")` leaves empty strings, `+=` in a loop can be quadratic. Next come tasks with numbers: primes, digits, roman numerals, and FizzBuzz in a form that does without if."],
      c: ["key","Count, walk with two positions, group neighbours. Test duplicates and the empty text."], on: ["out"], o: {"mem":{"l":"The word game is finished","c":["a new string task","count? two pointers? runs?","one of the three fits"],"hl":[2]}},
      f: [["out","mem","good","count? two pointers? runs?"]], note: "Counter, s[::-1], groupby, \"\".join", m: ["a new string task","count? two pointers? runs?","one of the three fits"],
      table: [["Task","Tool","Trap"],["anagram","`Counter` or `sorted`","`set` loses the number"],["first unique","count, second pass","`text.count` in a loop: O(n²)"],["compress","`groupby`","the last run"],["palindrome","`[::-1]`, two pointers","clean the text first"],["reverse words","`split()`, `join`","`split(\" \")` gives empty strings"]] },
  ],
  code: { title: 'PYTHON', name: "word_game.py", src: `import re
from collections import Counter
from itertools import groupby

def clean(text):
    return "".join(c for c in text if c.isalnum()).casefold()

def is_anagram(a, b):
    return Counter(clean(a)) == Counter(clean(b))

def first_unique(text):
    counts = Counter(text)
    return next((c for c in text if counts[c] == 1), None)

def compress(text):
    return "".join(f"{c}{len(list(group))}" for c, group in groupby(text))

def expand(packed):
    return "".join(c * int(n) for c, n in re.findall(r"(\\D)(\\d+)", packed))

def is_palindrome(text):
    text = clean(text)
    return text == text[::-1]

print(is_anagram("Listen", "Silent"), is_anagram("aab", "abb"), set("aab") == set("abb"))
print(first_unique("swiss"), first_unique("aabb"), first_unique(""))
print(compress("aaabbc"), expand("a3b12c1"), repr(compress("")))
print(is_palindrome("A man, a plan, a canal: Panama"), is_palindrome("Python"), is_palindrome(""))
print(all(expand(compress(t)) == t for t in ("", "a", "aaabbc", "x" * 120 + "y")))`, out: `True False True
w None None
a3b2c1 aaabbbbbbbbbbbbc ''
True False True
True
` },
  codes: [{ title: 'PYTHON', name: "by_hand.py", src: `def is_anagram(a, b):
    if len(a) != len(b):
        return False
    rest = {}
    for c in a:
        rest[c] = rest.get(c, 0) + 1
    for c in b:
        if rest.get(c, 0) == 0:
            return False                    # too often: stop early
        rest[c] -= 1
    return True

def compress(text):
    parts, count = [], 0
    for i, c in enumerate(text):
        count += 1
        if i + 1 == len(text) or text[i + 1] != c:    # the run ends here, the last one too
            parts.append(f"{c}{count}")
            count = 0
    return "".join(parts)

def is_palindrome(text):
    i, j = 0, len(text) - 1
    while i < j:
        if not text[i].isalnum():
            i += 1
        elif not text[j].isalnum():
            j -= 1
        elif text[i].casefold() != text[j].casefold():
            return False
        else:
            i, j = i + 1, j - 1
    return True

def longest_palindrome(text):
    best = ""
    for middle in range(len(text)):
        for i, j in ((middle, middle), (middle, middle + 1)):    # odd and even length
            while i >= 0 and j < len(text) and text[i] == text[j]:
                i, j = i - 1, j + 1
            best = max(best, text[i + 1:j], key=len)
    return best

print(is_anagram("listen", "silent"), is_anagram("aab", "abb"))
print(compress("aaabbc"), repr(compress("")))
print(is_palindrome("Was it a car or a cat I saw?"), is_palindrome("ab"))
print(longest_palindrome("forgeeksskeegfor"), longest_palindrome("abc"))
print(" ".join("  I  love Python ".split()[::-1]), "  a b".split(" "))`, out: `True False
a3b2c1 ''
True False
geeksskeeg a
Python love I ['', '', 'a', 'b']
` }],
  quiz: [["Why is `set(a) == set(b)` no test for anagrams?",["It is too slow","A set forgets how often a letter occurs","Sets cannot be compared"],1,"“aab” and “abb” would pass. Counter or sorted keep the number."],["What is forgotten most often in run-length encoding by hand?",["The first character","Lower case","The last run after the loop"],2,"No change of character follows it, so nothing triggers the writing."],["You need the first letter that occurs once, for a long text. What is best?",["Count first, then a second pass through the text","`text.count(c)` for each letter","Sort the text"],0,"Two passes are O(n). count in a loop is O(n²), and sorting loses the order."]],
  cheat: ["Ask first: case, spaces and punctuation, empty text, alphabet.","Anagram: `Counter(a) == Counter(b)`, O(n); `sorted`, O(n log n); never `set`.","First unique: count, then `next((c for c in s if n[c] == 1), None)`.","Compress: `groupby`; by hand do not forget the last run.","Expand: `re.findall(r\"(\\D)(\\d+)\", s)`; test with the round trip.","Palindrome: `s == s[::-1]`; two pointers for O(1) memory.","Longest palindrome: grow from each middle, O(n²).","Build with `\"\".join(parts)`; `split()` removes all spaces, `split(\" \")` does not."],
}),
/* == end coding-strings == */
/* == coding-numbers == */
'coding-numbers': lesson({
  min: 30,
  learn: ["Test a number for being prime up to its root","Find all primes up to n with a sieve","Take a number apart with `divmod` and put it together again","Check Armstrong and perfect numbers, digit sums and palindromes","Convert roman numerals in both directions","Write FizzBuzz without if, and say when that is silly"],
  met: ["Input", "Operation", "Result"],
  boxes: [["num","Number","layers","input"],["split","Take apart","bolt","divmod, factors"],["rule","Rule","gear","test or table"],["out","Result","check","bool, list, text"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "The ticket machine", h: "Why do interviewers like small number tasks?", 
      p: ["A ticket machine prints numbers, checks a digit sum, writes the year in roman numerals and calls “Fizz” at every third customer. None of this is hard. Number tasks are popular because everybody understands them in ten seconds, because they need no library, and because one sees at once whether somebody can think about borders. Is 1 a prime? What about 0? What about negative numbers? This is where most answers fail, not in the algorithm.",
          "Three tools solve nearly everything. `divmod(n, 10)` cuts off the last digit and gives both parts. `n % d == 0` asks whether d is a divisor. And a small table replaces a long chain of ifs. In Python there is a fourth way: `str(n)` turns the number into a text, and then all that you know about strings applies. Both ways are right. Show the one, name the other, and say that yours works without text if somebody insists on it."],
      c: ["key","`divmod`, `%` and a table. And always test 0, 1 and negative numbers."], on: ["num"], o: {"mem":{"l":"The ticket machine","c":["2026","divmod(2026, 10)","(202, 6)"],"hl":[2]}},
      f: [["num","mem","good","divmod(2026, 10)"]], note: "n, digit = divmod(n, 10)", m: ["2026","divmod(2026, 10)","(202, 6)"] },
    { tag: "SOLUTION", n: "Is it prime?", h: "Up to where do you have to test?", 
      p: ["A prime number has exactly two divisors, 1 and itself. So 1 is no prime, 2 is the smallest and the only even one. The simple test tries all divisors from 2 to n − 1. That is right but wasteful. Divisors come in pairs: if d divides the number, then n // d does as well, and one of the two is at most the root of n. So if none is found up to the root, none comes later. For a million that is 1,000 tests in place of a million.",
          "As a loop: `d * d <= n` as the condition needs no floating-point root. Or with `math.isqrt(n)`, which is exact. `range(2, isqrt(n) + 1)` must contain the root itself, or else 9 and 25 pass as primes. That is the classic border error, and it is found by testing squares. As a further step test 2 alone and then only odd numbers, that halves the work. More is not asked for."],
      c: ["key","No divisor up to √n means none at all. 1 is no prime, and squares test the border."], on: ["rule"], o: {"mem":{"l":"Is it prime?","c":["91","2, 3, 5 no, 7 yes: 7 · 13","no prime"],"hl":[2]}},
      f: [["rule","mem","good","2, 3, 5 no, 7 yes: 7 · 13"]], note: "return n > 1 and all(n % d for d in range(2, isqrt(n) + 1))", m: ["91","2, 3, 5 no, 7 yes: 7 · 13","no prime"] },
    { tag: "SOLUTION", n: "The sieve", h: "How do I find all primes up to n?", 
      p: ["“All primes up to 100,000”: testing each one alone works, but the numbers are looked at again and again. The sieve of Eratosthenes turns it round. Write down all numbers, and cross out the multiples of each prime. What is never crossed out is prime. Start at p · p, since smaller multiples such as 2 · p have already been crossed out by smaller primes. And stop with p at the root of n, because then p · p lies beyond the end.",
          "The cost is O(n · log log n), so practically linear, with O(n) memory. In Python take a `bytearray`, one byte per number, and cross out with a slice: `sieve[p*p::p] = bytes(len(range(p*p, n+1, p)))`. That runs in C and is much quicker than an inner loop. When do you take which? One number: the test up to the root. Many numbers up to a known limit: the sieve. Say this sentence, it is what the question is about."],
      c: ["key","Cross out multiples from p · p on, for p up to √n. For many numbers, not for one."], on: ["split"], o: {"mem":{"l":"The sieve","c":["2 to 30","cross out multiples of 2, 3, 5","2 3 5 7 11 13 17 19 23 29"],"hl":[2]}},
      f: [["split","mem","good","cross out multiples of 2, 3, 5"]], note: "for m in range(p * p, n + 1, p): sieve[m] = False", m: ["2 to 30","cross out multiples of 2, 3, 5","2 3 5 7 11 13 17 19 23 29"] },
    { tag: "CONCEPT", n: "Digits", h: "How do I take a number apart?", 
      p: ["`n % 10` is the last digit, `n // 10` is the rest without it, and `divmod(n, 10)` gives both. Repeat until 0 is left, and you have all the digits from the back to the front. The sum of digits, their number, the reversed number: everything is one loop with this step. To build up a number go the other way: `result = result * 10 + digit`. So `reverse` consists of both together, and a number palindrome is `n == reverse(n)`.",
          "The short way in Python is `sum(map(int, str(n)))`, and it is mostly fine. The traps are the same in both: for 0 the loop never runs, so “number of digits” would be 0 in place of 1. For negative numbers `-7 // 10` is −1 and stays −1 for ever, the loop never ends. In the text the minus sign gets in the way. So begin with `abs(n)`, and ask how a negative number should be treated."],
      c: ["warn","`while n:` with a negative n never ends, since −1 // 10 is −1 again. Begin with abs(n)."], on: ["split"], o: {"mem":{"l":"Digits","c":["2026","6, 2, 0, 2","sum 10, reversed 6202"],"hl":[2]}},
      f: [["split","mem","good","6, 2, 0, 2"]], note: "while n: n, digit = divmod(n, 10); total += digit", m: ["2026","6, 2, 0, 2","sum 10, reversed 6202"] },
    { tag: "SOLUTION", n: "Armstrong & Co.", h: "Which numbers have names?", 
      p: ["153 = 1³ + 5³ + 3³. An Armstrong number is the sum of its digits, each raised to the number of digits. For 9474 it is the fourth power. The frequent mistake is to write the 3 firmly into the code, because the example has three digits. A perfect number is the sum of its real divisors: 6 = 1 + 2 + 3, 28 as well. Here the pairs up to the root help again, and the number itself does not count.",
          "The happy number is the most interesting of them. Replace the number by the sum of the squares of its digits, again and again. If it reaches 1, it is happy. If not, it runs in a circle for ever. So you must notice the circle: with a set of all seen numbers or with a slow and a fast pointer, as in the lesson “Linked Lists”. If you say this connection aloud, the simple question has turned into a good one."],
      c: ["key","Armstrong: exponent is the number of digits, not 3. Happy: remember what has been, or it never ends."], on: ["rule"], o: {"mem":{"l":"Armstrong & Co.","c":["153","1 + 125 + 27","153: Armstrong"],"hl":[2]}},
      f: [["rule","mem","good","1 + 125 + 27"]], note: "n == sum(int(d) ** len(s) for d in s)      # s = str(n)", m: ["153","1 + 125 + 27","153: Armstrong"] },
    { tag: "SOLUTION", n: "gcd and factors", h: "How do you share out things evenly?", 
      p: ["The greatest common divisor of 48 and 36 is 12. Euclid’s method is over 2,000 years old and one line long: `while b: a, b = b, a % b`. Replace the larger number by the remainder until nothing is left. It is fast, O(log n) steps, since the numbers at least halve every two steps. In real code there is `math.gcd`, and the least common multiple is `math.lcm`. By hand it is `a // gcd(a, b) * b`.",
          "For the prime factors divide by the smallest divisor as long as it works, then take the next. 360 gives 2, 2, 2, 3, 3, 5. You only have to test up to the root of what is left, and if something larger than 1 remains at the end, it is prime itself. Forgetting this rest is the typical mistake: 14 would then give only the 2. A test for primes is not needed, because a composite divisor can never appear, its parts were divided out before."],
      c: ["key","gcd: `a, b = b, a % b` until b is 0. Factors: divide out, and do not forget the rest."], on: ["split"], o: {"mem":{"l":"gcd and factors","c":["gcd(48, 36)","(48, 36), (36, 12), (12, 0)","12"],"hl":[2]}},
      f: [["split","mem","good","(48, 36), (36, 12), (12, 0)"]], note: "while b: a, b = b, a % b", m: ["gcd(48, 36)","(48, 36), (36, 12), (12, 0)","12"] },
    { tag: "SOLUTION", n: "From roman", h: "What is MCMXCIV?", 
      p: ["Seven letters: I 1, V 5, X 10, L 50, C 100, D 500, M 1000. Normally you add. But if a smaller letter stands in front of a larger one, it is subtracted: IV is 4, XC is 90, CM is 900. So the whole rule is one sentence: compare each letter with the next one, if it is smaller, subtract it, otherwise add it. MCMXCIV is 1000 − 100 + 1000 − 10 + 100 − 1 + 5, so 1994.",
          "With `zip(s, s[1:] + \"I\")` you get each letter with its right-hand neighbour, and the last one gets a neighbour that is not larger than any letter. A chain of six special cases such as “if CM, then 900” works too, but is longer and harder to check. Ask whether the input can be wrong. “IIII” or “IC” are not valid. The elegant test for this is the way back: convert the number to roman again and compare."],
      c: ["key","A smaller letter in front of a larger one is subtracted. Otherwise add."], on: ["rule"], o: {"mem":{"l":"From roman","c":["XIV","10, then 1 < 5: −1, then 5","14"],"hl":[2]}},
      f: [["rule","mem","good","10, then 1 < 5: −1, then 5"]], note: "total += -v[a] if v[a] < v[b] else v[a]", m: ["XIV","10, then 1 < 5: −1, then 5","14"] },
    { tag: "SOLUTION", n: "To roman", h: "Why does a table beat ten ifs?", 
      p: ["1994 to MCMXCIV. Take a table with 13 rows, from large to small: 1000 M, 900 CM, 500 D, 400 CD, 100 C and so on down to 1 I. The six special cases, 900, 400, 90, 40, 9 and 4, stand in it like ordinary values. Then go through once: `count, n = divmod(n, value)`, write the sign count times, go on with the rest. The algorithm takes three lines, all the knowledge is in the table.",
          "This is the real lesson of this task, and it holds far beyond roman numerals: rules as data in place of rules as code. Such a table can be read by somebody who knows no Python, it can be tested, and a new case costs a row. The same shape solves “change with the fewest coins”, “seconds to hours and minutes”, and “which rate for which amount”. Say this aloud, that is what distinguishes a good answer from one that merely works."],
      c: ["key","Table from large to small with the special cases in it, `divmod` in a loop."], on: ["rule"], o: {"mem":{"l":"To roman","c":["1994","M, rest 994, CM, rest 94, XC, rest 4, IV","MCMXCIV"],"hl":[2]}},
      f: [["rule","mem","good","M, rest 994, CM, rest 94, XC, rest 4, IV"]], note: "for value, sign in TABLE: count, n = divmod(n, value); out.append(sign * count)", m: ["1994","M, rest 994, CM, rest 94, XC, rest 4, IV","MCMXCIV"] },
    { tag: "CONCEPT", n: "FizzBuzz", h: "And what is so difficult about it?", 
      p: ["For 1 to n: “Fizz” for multiples of 3, “Buzz” for multiples of 5, “FizzBuzz” for both, otherwise the number. The only trap is the order: whoever asks for 3 first never reaches the FizzBuzz case with `elif`. So ask for 15 first. Or better, collect: begin with an empty text, add “Fizz” if it fits, add “Buzz” if it fits, and if the text is still empty, take the number. Then there is no case 15 at all.",
          "The collecting version is the better answer to the question that always comes next: “Now also Jazz for 7.” With the chain of ifs you need 3, 5, 7, 15, 21, 35 and 105, eight branches in all. With collecting it is one line, or one row, if you keep the pairs in a list: `[(3, \"Fizz\"), (5, \"Buzz\"), (7, \"Jazz\")]`. This is once more the table from the last step."],
      c: ["key","Collect in place of listing cases: `text = \"Fizz\" * (…) + \"Buzz\" * (…)`, then `text or n`."], on: ["rule"], o: {"mem":{"l":"FizzBuzz","c":["15","“Fizz” + “Buzz”","“FizzBuzz”, without a case of its own"],"hl":[2]}},
      f: [["rule","mem","good","“Fizz” + “Buzz”"]], note: "\"\".join(w for d, w in RULES if n % d == 0) or str(n)", m: ["15","“Fizz” + “Buzz”","“FizzBuzz”, without a case of its own"] },
    { tag: "CASE", n: "Without if", h: "How does FizzBuzz work without any if?", 
      p: ["The question is a game, but it shows what you know about Python. A bool is a number: `\"Fizz\" * (n % 3 == 0)` is “Fizz” or empty. An empty text is false: `text or n` takes the number if the text is empty. Together: `\"Fizz\" * (n % 3 == 0) + \"Buzz\" * (n % 5 == 0) or n`. The operator precedence is right, `or` binds the weakest. That is the whole solution, without if and without a loop over cases.",
          "Other ways: a dict with `{(True, True): \"FizzBuzz\", …}` and the pair as the key, or `itertools.cycle`, since the pattern repeats itself: three Fizz places and five Buzz places run round as two endless belts. Say honestly after that: “In the project I would write the version with the collected text.” Tricks are fun, but the reader pays for them. An interviewer who asks for the trick also wants to hear this sentence."],
      c: ["key","`\"Fizz\" * bool` and `or`. Nice to know, but choose the readable version for the project."], on: ["out"], o: {"mem":{"l":"Without if","c":["n = 9","\"Fizz\" * True + \"Buzz\" * False","\"Fizz\" or 9 → Fizz"],"hl":[2]}},
      f: [["out","mem","good","\"Fizz\" * True + \"Buzz\" * False"]], note: "\"Fizz\" * (n % 3 == 0) + \"Buzz\" * (n % 5 == 0) or n", m: ["n = 9","\"Fizz\" * True + \"Buzz\" * False","\"Fizz\" or 9 → Fizz"] },
    { tag: "TRADE-OFF", n: "Text or arithmetic?", h: "May I use str(n)?", 
      p: ["`str(n)[::-1]` is shorter than a loop with `divmod`, and for usual numbers it is also faster in Python. Interviewers often say “without converting to a string”, because they want to see the arithmetic. So know both. The text wins when the position of digits matters: leading zeros, the third digit, a palindrome. The arithmetic wins when the base is another one: seconds to minutes, binary, or any base up to 36, always the same loop with a different divisor.",
          "For very large numbers there is a surprise: since Python 3.11 (and security releases of older versions) `str(n)` refuses more than 4,300 digits with a ValueError, since the conversion takes quadratic time and could be abused for an attack. `sys.set_int_max_str_digits` changes the limit. For factorials or Fibonacci numbers with thousands of digits that is a real case, for example with “the digit sum of 5000!”. The number itself has no limit, only its text form does."],
      c: ["key","Text for positions, arithmetic for other bases. `str` stops at 4,300 digits."], on: ["split"], o: {"mem":{"l":"Text or arithmetic?","c":["255 to base 2 or 16","divmod(n, base) again and again","11111111, ff"],"hl":[2]}},
      f: [["split","mem","good","divmod(n, base) again and again"]], note: "str(factorial(5000))   # ValueError: Exceeds the limit (4300 digits) …", m: ["255 to base 2 or 16","divmod(n, base) again and again","11111111, ff"] },
    { tag: "INTERVIEW", n: "Three borders", h: "What do you test before you say “finished”?", 
      p: ["Number tasks have fixed borders, and you can test them in the same order each time. Zero: how many digits does it have, is it a palindrome, what is its factorial? One: no prime, no prime factors, gcd with anything is 1. Negative: does the loop end, does the answer make sense? A square, 9 or 25, for everything with a root. And a really large number, to see whether it takes seconds.",
          "Then the cost in the right unit. “O(√n)” for the prime test sounds good, but for a number with 200 digits it is hopeless, because the root still has 100 digits. In terms of the number of digits it is exponential. That is why cryptography uses other tests, such as Miller-Rabin. This sentence is not required, but it answers the follow-up “and for really large numbers?” completely. The loop over the digits, on the other hand, is O(log n)."],
      c: ["key","Test 0, 1, negative, a square, a large number. O(√n) is a lot if n has 200 digits."], on: ["out"], o: {"mem":{"l":"Three borders","c":["is_prime(1), is_prime(9), is_prime(-7)","False, False, False","borders in order"],"hl":[2]}},
      f: [["out","mem","good","False, False, False"]], note: "assert [n for n in range(-3, 12) if is_prime(n)] == [2, 3, 5, 7, 11]", m: ["is_prime(1), is_prime(9), is_prime(-7)","False, False, False","borders in order"] },
    { tag: "RECAP", n: "The machine runs", h: "What do you keep?", 
      p: ["Primes: one number up to the root, many with a sieve. Digits: `divmod(n, 10)` until nothing is left, back with `* 10 +`. Special numbers: read the definition closely, the exponent is the number of digits. Roman numerals and FizzBuzz: put the rules into a table and run through it. gcd: exchange and take the remainder. These are all loops of two or three lines, and each has its border.",
          "What you should take along is the thought of the table. Whoever answers the third extra wish with one more row instead of the next `elif` has shown more than with any formula. The next lesson takes the same way through questions with lists and dicts: flatten, group, invert, the second largest, rotate and merge. There the traps are less in the numbers than in shared references and in duplicates."],
      c: ["key","Root, sieve, `divmod`, table. And the borders 0, 1, negative, square."], on: ["out"], o: {"mem":{"l":"The machine runs","c":["new rule “7 → Jazz”","one row in RULES","no line of code changes"],"hl":[2]}},
      f: [["out","mem","good","one row in RULES"]], note: "RULES = [(3, \"Fizz\"), (5, \"Buzz\"), (7, \"Jazz\")]", m: ["new rule “7 → Jazz”","one row in RULES","no line of code changes"],
      table: [["Task","Core","Trap"],["prime","`range(2, isqrt(n) + 1)`","1, and squares"],["all primes","sieve from p · p","index 0 and 1"],["digits","`divmod(n, 10)`","0 and negative"],["Armstrong","power = number of digits","a fixed 3"],["factors","divide out","the rest > 1"],["roman","table, subtract if smaller","the last letter"]] },
  ],
  code: { title: 'PYTHON', name: "ticket_machine.py", src: `from math import isqrt, gcd

def is_prime(n):
    return n > 1 and all(n % d for d in range(2, isqrt(n) + 1))

def primes(limit):
    sieve = bytearray([1]) * (limit + 1)
    sieve[:2] = bytes(min(2, limit + 1))
    for p in range(2, isqrt(limit) + 1):
        if sieve[p]:
            sieve[p * p::p] = bytes(len(range(p * p, limit + 1, p)))
    return [n for n, prime in enumerate(sieve) if prime]

def factors(n):
    result, d = [], 2
    while d * d <= n:
        while n % d == 0:
            result.append(d)
            n //= d
        d += 1
    return result + [n] * (n > 1)          # the rest is prime itself

def reverse(n):
    result = 0
    while n:
        n, digit = divmod(n, 10)
        result = result * 10 + digit
    return result

def is_armstrong(n):
    digits = str(n)
    return n == sum(int(d) ** len(digits) for d in digits)

def is_happy(n):
    seen = set()
    while n != 1 and n not in seen:
        seen.add(n)
        n = sum(int(d) ** 2 for d in str(n))
    return n == 1

print([n for n in range(-3, 30) if is_prime(n)] == primes(29), primes(30))
print(factors(360), factors(14), factors(97), factors(1))
print(reverse(2026), 1221 == reverse(1221), sum(map(int, str(2026))))
print([n for n in range(1, 10_000) if is_armstrong(n)][9:])
print([n for n in range(1, 30) if is_happy(n)])
a, b = 48, 36
while b:
    a, b = b, a % b
print(a, a == gcd(48, 36), len(primes(100_000)))`, out: `True [2, 3, 5, 7, 11, 13, 17, 19, 23, 29]
[2, 2, 2, 3, 3, 5] [2, 7] [97] []
6202 True 10
[153, 370, 371, 407, 1634, 8208, 9474]
[1, 7, 10, 13, 19, 23, 28]
12 True 9592
` },
  codes: [{ title: 'PYTHON', name: "rules_as_data.py", src: `VALUE = {"I": 1, "V": 5, "X": 10, "L": 50, "C": 100, "D": 500, "M": 1000}
TABLE = [(1000, "M"), (900, "CM"), (500, "D"), (400, "CD"), (100, "C"), (90, "XC"),
         (50, "L"), (40, "XL"), (10, "X"), (9, "IX"), (5, "V"), (4, "IV"), (1, "I")]
RULES = [(3, "Fizz"), (5, "Buzz"), (7, "Jazz")]

def from_roman(s):
    values = [VALUE[c] for c in s]
    return sum(-v if v < after else v for v, after in zip(values, values[1:] + [0]))

def to_roman(n):
    out = []
    for value, sign in TABLE:
        count, n = divmod(n, value)
        out.append(sign * count)
    return "".join(out)

def valid_roman(s):
    return bool(s) and set(s) <= set(VALUE) and to_roman(from_roman(s)) == s

def fizz(n, rules=RULES[:2]):
    return "".join(word for d, word in rules if n % d == 0) or str(n)

print(from_roman("MCMXCIV"), to_roman(1994), to_roman(2026))
print(all(from_roman(to_roman(n)) == n for n in range(1, 4000)))
print(valid_roman("XIV"), valid_roman("IIII"), valid_roman("IC"))
print(*(fizz(n) for n in range(1, 16)))
print(*("Fizz" * (n % 3 == 0) + "Buzz" * (n % 5 == 0) or n for n in range(1, 16)))
print(fizz(21, RULES), fizz(105, RULES))

def in_base(n, base):
    digits = ""
    while n:
        n, d = divmod(n, base)
        digits = "0123456789abcdefghijklmnopqrstuvwxyz"[d] + digits
    return digits or "0"

print(in_base(255, 2), in_base(255, 16), in_base(0, 2), int("ff", 16))`, out: `1994 MCMXCIV MMXXVI
True
True False False
1 2 Fizz 4 Buzz Fizz 7 8 Fizz Buzz 11 Fizz 13 14 FizzBuzz
1 2 Fizz 4 Buzz Fizz 7 8 Fizz Buzz 11 Fizz 13 14 FizzBuzz
FizzJazz FizzBuzzJazz
11111111 ff 0 255
` }],
  quiz: [["Up to which divisor must you test whether n is prime?",["n − 1","the root of n, inclusive","n // 2, exclusive"],1,"Divisors come in pairs, and one of the two is at most √n. Inclusive because of 9 and 25."],["`while n: n, d = divmod(n, 10)` with n = −7",["never ends, since −1 // 10 is −1 again","ends after one round","raises a ValueError"],0,"Floor division rounds downwards. Begin with abs(n)."],["What does `\"Fizz\" * (n % 3 == 0) or n` give for n = 4?",["\"\"","False","4"],2,"\"Fizz\" * False is empty, an empty text is false, so `or` takes the number."]],
  cheat: ["Prime: `n > 1 and all(n % d for d in range(2, isqrt(n) + 1))`.","Sieve: cross out from `p * p` on, p up to √n; for many numbers.","Digits: `n, d = divmod(n, 10)`; back: `r = r * 10 + d`; first `abs(n)`.","Armstrong: exponent = number of digits. Happy: remember in a set.","gcd: `while b: a, b = b, a % b`; real code `math.gcd`, `math.lcm`.","Factors: divide out up to the root, append the rest if it is > 1.","Roman: smaller in front of larger is subtracted; back with a table of 13 rows.","FizzBuzz: collect words, then `text or n`; new rules are new rows."],
}),
/* == end coding-numbers == */
/* == coding-collections == */
'coding-collections': lesson({
  min: 32,
  learn: ["Flatten nested lists of any depth, without tearing strings apart","Group and count with `defaultdict` and `Counter`","Invert a dict without losing keys","Find the second largest in one pass","Remove duplicates and keep the order","Rotate, chunk and merge lists and nested dicts"],
  met: ["Input", "Operation", "Result"],
  boxes: [["data","Data","layers","lists, dicts"],["ask","Clarify","search","copy? duplicates?"],["work","Reshape","gear","one pass"],["out","New data","check","input unchanged"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "The shopping data", h: "Which tasks come with lists and dicts?", 
      p: ["A shop delivers its data in awkward form: orders nested in lists, products by category, a dict of customer to city. You are to flatten, group, turn round, find the second most expensive product, remove duplicates and merge two settings files. These are the daily tasks of every Python developer, and exactly for this reason they are asked. Here an interviewer sees at once whether somebody works with Python every day.",
          "Two questions belong to each of these tasks. “Shall I change the list or return a new one?” Usually return a new one, and say so. And “what about duplicates?”: two equal largest prices, two customers in the same city, the same key in both files. In nearly every solution that fails, one of these two is the reason. The algorithm itself is seldom longer than three lines, because Python has the right container for each task."],
      c: ["key","Ask two things: new list or in place? And what about duplicates?"], on: ["data"], o: {"mem":{"l":"The shopping data","c":["nested, unsorted, duplicates","reshape in one pass","a new structure, the input unchanged"],"hl":[2]}},
      f: [["data","mem","good","reshape in one pass"]], note: "total = sum(price for order in orders for price in order)", m: ["nested, unsorted, duplicates","reshape in one pass","a new structure, the input unchanged"] },
    { tag: "SOLUTION", n: "Flatten", h: "How do you make [1, [2, [3]]] flat?", 
      p: ["One level is a comprehension with two loops: `[x for row in rows for x in row]`, read from left to right like nested loops. Or `list(chain.from_iterable(rows))`. For any depth you need recursion: go through the elements, and if one is a list itself, flatten it, otherwise pass it on. As a generator with `yield from` that is five lines, and nobody has to collect partial lists.",
          "Two traps. `sum(rows, [])` looks clever but copies the growing list in each step, O(n²). And the question “what counts as nested?”: whoever tests for “can be iterated over” runs into an endless recursion with strings, for a string of length 1 consists of a string of length 1. So test for `list` or for `(list, tuple)`. For very deep nesting use a stack in place of the recursion, since Python stops at about 1,000 levels."],
      c: ["key","One level: two `for` in a comprehension. Any depth: a generator with `yield from`. Strings are no lists."], on: ["work"], o: {"mem":{"l":"Flatten","c":["[1, [2, [3, \"ab\"]]]","list? flatten : pass on","[1, 2, 3, \"ab\"]"],"hl":[2]}},
      f: [["work","mem","good","list? flatten : pass on"]], note: "yield from flatten(x) if isinstance(x, list) else [x]", m: ["[1, [2, [3, \"ab\"]]]","list? flatten : pass on","[1, 2, 3, \"ab\"]"] },
    { tag: "SOLUTION", n: "Group", h: "How do I sort words into boxes?", 
      p: ["“Group the products by category.” With an ordinary dict you need the question whether the key is there already. `defaultdict(list)` does it by itself: `groups[p.category].append(p)`. One pass, O(n). `setdefault(key, []).append(x)` does the same without an import. For counting it is `Counter(p.category for p in products)`, and for sums `defaultdict(float)` with `+=`. These three forms cover nearly all grouping.",
          "Many answer with `itertools.groupby`, and that is a trap: it groups only neighbours. Without sorting by the same key before, a category appears several times. Sorting costs O(n log n), the dict only O(n), so the dict is better here. A last detail: a `defaultdict` creates a key even when only reading, `if groups[\"x\"]:` puts an empty list in. Return `dict(groups)`, then this can no longer happen to the caller."],
      c: ["key","`defaultdict(list)` and `append`. `groupby` only groups neighbours, so it needs sorted data."], on: ["work"], o: {"mem":{"l":"Group","c":["tea/drinks, bread/food, milk/drinks","groups[category].append(name)","drinks: [tea, milk], food: [bread]"],"hl":[2]}},
      f: [["work","mem","good","groups[category].append(name)"]], note: "for p in products: groups[p.category].append(p.name)", m: ["tea/drinks, bread/food, milk/drinks","groups[category].append(name)","drinks: [tea, milk], food: [bread]"] },
    { tag: "SOLUTION", n: "Invert a dict", h: "What happens to equal values?", 
      p: ["“Make value to key out of key to value.” The one-liner is `{v: k for k, v in d.items()}`. It is right only if all values are different. With {Ann: Rome, Ben: Oslo, Cem: Rome} Ann disappears without a message, since Rome is written twice and the last one wins. So ask: “Are the values unique?” If not, the answer must be a list per value, that is grouping again: `inverse[v].append(k)`.",
          "The second question concerns the values themselves. They become keys, and keys must be hashable. If a value is a list, you get a TypeError. Often the list then means “each of these”: {Ann: [python, sql]} becomes {python: [Ann], sql: [Ann]}. That is a second loop inside the first, and it has a name that sounds good in an interview: inverted index. Every search engine works in this way, word to the list of documents."],
      c: ["warn","`{v: k for …}` silently loses keys if a value occurs twice. Collect in lists."], bad: ["work"], o: {"mem":{"l":"Invert a dict","c":["Ann: Rome, Cem: Rome","the last one wins","{Rome: Cem}: Ann is lost"],"hl":[2]}},
      f: [["work","mem","bad","the last one wins"]], note: "inverse[city].append(name)      # not inverse[city] = name", m: ["Ann: Rome, Cem: Rome","the last one wins","{Rome: Cem}: Ann is lost"] },
    { tag: "SOLUTION", n: "Second largest", h: "Why not sorted(a)[-2]?", 
      p: ["`sorted(a)[-2]` fails three times: with [5, 5, 3] it returns 5, although perhaps 3 is meant, with one element it raises an IndexError, and it costs O(n log n). First ask: “Is the second largest different value meant?” Usually yes. Then `sorted(set(a))[-2]` would be the short version. The good one goes through once and remembers two values: the largest and the second largest.",
          "For each x: if it is larger than the first, the first moves down and x takes its place. Otherwise, if it is smaller than the first and larger than the second, x becomes the second. The condition “smaller than the first” prevents duplicates. The most frequent mistake is to forget moving down, then with rising numbers the second is lost. As start values take `None` or `-inf`, not 0, or the function fails with negative numbers. For the k largest: `heapq.nlargest(k, set(a))`."],
      c: ["key","Remember two values. If a new largest comes, the old one moves down. Start with −inf, not with 0."], on: ["work"], o: {"mem":{"l":"Second largest","c":["[4, 9, 9, 7]","first 4, then 9 (4 moves down), 9 again, 7","second = 7"],"hl":[2]}},
      f: [["work","mem","good","first 4, then 9 (4 moves down), 9 again, 7"]], note: "if x > first: first, second = x, first", m: ["[4, 9, 9, 7]","first 4, then 9 (4 moves down), 9 again, 7","second = 7"] },
    { tag: "CONCEPT", n: "Without duplicates", h: "How do I keep the order?", 
      p: ["`set(a)` removes duplicates but does not promise an order. `list(dict.fromkeys(a))` keeps it: a dict has unique keys and, since Python 3.7, remembers the order in which they came. That is the shortest right answer, O(n). By hand with a set of seen ones: `if x not in seen: seen.add(x); result.append(x)`. The version by hand is needed as soon as “the same” means something else, for example without regard to case, or the same id.",
          "Then there is a second value, a key: `k = key(x)`, and the set contains the keys while the list gets the elements. If the elements are lists or dicts, they are not hashable. Make a key of them, `tuple(x)` or `x[\"id\"]`. The version with `if x not in result` needs no set but searches the list each time, O(n²). With 100,000 elements this is the difference between milliseconds and minutes."],
      c: ["key","`list(dict.fromkeys(a))` keeps the order. With a rule of your own: a set of keys."], on: ["out"], o: {"mem":{"l":"Without duplicates","c":["[3, 1, 3, 2, 1]","first time seen: keep","[3, 1, 2]"],"hl":[2]}},
      f: [["out","mem","good","first time seen: keep"]], note: "list(dict.fromkeys([3, 1, 3, 2, 1]))", m: ["[3, 1, 3, 2, 1]","first time seen: keep","[3, 1, 2]"] },
    { tag: "SOLUTION", n: "Rotate and chunk", h: "How do you turn a list by k?", 
      p: ["[1, 2, 3, 4, 5] rotated by 2 to the right is [4, 5, 1, 2, 3]. With slices: `a[-k:] + a[:-k]`. Two borders spoil it. If k is larger than the length, first `k %= len(a)`. And with k = 0, `a[-0:]` is the whole list and `a[:-0]` empty: here that gives the right result by luck. For an empty list the modulo raises a ZeroDivisionError, so test that first. `deque.rotate(k)` can do all this already.",
          "“In place, without a second list” means turning round three times: the whole list, then the first k, then the rest. That looks like magic, but on paper it is clear at once. Chunks of n: `[a[i:i + n] for i in range(0, len(a), n)]`. The last chunk may be shorter, and a slice beyond the end is no error. Since Python 3.12 there is `itertools.batched(a, n)`, which gives tuples and works for any iterable, not only for lists."],
      c: ["key","`k %= len(a)`, then `a[-k:] + a[:-k]`. Chunks: slices with a step of n."], on: ["work"], o: {"mem":{"l":"Rotate and chunk","c":["[1, 2, 3, 4, 5], k = 7","7 % 5 = 2","[4, 5, 1, 2, 3]"],"hl":[2]}},
      f: [["work","mem","good","7 % 5 = 2"]], note: "a[-k:] + a[:-k]", m: ["[1, 2, 3, 4, 5], k = 7","7 % 5 = 2","[4, 5, 1, 2, 3]"] },
    { tag: "SOLUTION", n: "Merge dicts", h: "Which value wins?", 
      p: ["`a | b` has existed since 3.9 and gives a new dict, `{**a, **b}` does the same in older versions. With the same key the right one wins. `a |= b` changes a. For adding instead of replacing there is `Counter(a) + Counter(b)`, but beware: it throws away results that are 0 or less. `Counter.update` adds without this filter. If the values shall be collected, use a loop with `defaultdict(list)`.",
          "The harder question is about nested settings: {db: {host: a, port: 1}} and {db: {port: 2}}. With `|` the inner dict is replaced as a whole, the host is gone. So merge recursively: if both values are dicts, merge these two, otherwise the right one wins. The input must not be changed on the way, which is why you begin with a copy. Whoever writes `result = a` in place of `dict(a)` changes the defaults of the whole program."],
      c: ["warn","`|` replaces inner dicts as a whole. Nested settings need a recursive merge."], on: ["work"], o: {"mem":{"l":"Merge dicts","c":["{db: {host, port: 1}}","{db: {port: 2}} on top","with `|` the host is lost"],"hl":[2]}},
      f: [["work","mem","good","{db: {port: 2}} on top"]], note: "out[k] = merge(out[k], v) if both are dicts else v", m: ["{db: {host, port: 1}}","{db: {port: 2}} on top","with `|` the host is lost"] },
    { tag: "PROBLEM", n: "Shared references", h: "Why do all rows change at once?", 
      p: ["`grid = [[0] * 3] * 3` looks like three rows, but it is one row, three times. `grid[0][0] = 1` then changes “all three”. Right is `[[0] * 3 for _ in range(3)]`. With numbers in the inner list `* 3` is harmless, because numbers cannot be changed. The same happens with `dict.fromkeys(names, [])`: all names share one list. Interviewers like to put this in as “what does it print?”.",
          "The second case is copying. `b = a` is no copy, but a second name. `a[:]` and `list(a)` copy the outer list, the inner ones are shared. `copy.deepcopy(a)` copies everything and is slow. And the third case: changing a list while running through it. `for x in a: if x < 0: a.remove(x)` skips elements, because everything moves up. Build a new list with a comprehension, that is clearer and also faster."],
      c: ["warn","`[[0] * 3] * 3` is one row with three names. Never remove from a list you are looping over."], bad: ["out"], o: {"mem":{"l":"Shared references","c":["a = [-1, -2, 3], remove negatives in the loop","the −2 moves to index 0 and is skipped","[-2, 3]"],"hl":[2]}},
      f: [["out","mem","bad","the −2 moves to index 0 and is skipped"]], note: "grid = [[0] * 3 for _ in range(3)]", m: ["a = [-1, -2, 3], remove negatives in the loop","the −2 moves to index 0 and is skipped","[-2, 3]"] },
    { tag: "CASE", n: "Common elements", h: "What do two orders have in common?", 
      p: ["“Which products are in both lists?” `set(a) & set(b)` is the short answer, O(n + m), without duplicates and without order. If the order of the first counts: `[x for x in a if x in set_b]`, where the set must be made *before*. Inside the comprehension, `x in set(b)`, it would be made anew for each element. If duplicates count, for example 2 times milk here and 3 times there: `Counter(a) & Counter(b)` takes the smaller number each time.",
          "Differences work in the same way: `Counter(new) - Counter(old)` says what has been added, with the numbers. This solves “which element was added?” and “which number is missing from 1 to n?”. For the last one there is a nice trick, `n * (n + 1) // 2 - sum(a)`, O(1) memory. Always ask first: with or without duplicates, and does the order matter? The answers decide between set, list and Counter."],
      c: ["key","Order and duplicates do not matter: `set`. Order counts: list plus set. Number counts: `Counter`."], on: ["ask"], o: {"mem":{"l":"Common elements","c":["[milk, milk, tea], [milk, bread]","Counter & Counter","milk: 1"],"hl":[2]}},
      f: [["ask","mem","good","Counter & Counter"]], note: "seen = set(b); common = [x for x in a if x in seen]", m: ["[milk, milk, tea], [milk, bread]","Counter & Counter","milk: 1"] },
    { tag: "TRADE-OFF", n: "Which container?", h: "What does the choice of the container decide?", 
      p: ["Nearly all of these questions are really the question of the container. Is there a key? dict. Only “seen or not”? set. Count? Counter. Groups? defaultdict(list). Both ends? deque. The k largest? heapq. If the right container is there, the loop becomes trivial. A second loop inside the first is nearly always a sign that a container is missing: `if x in list` within a loop is the most frequent one.",
          "On the other side stands readability. A comprehension with one `for` and one `if` is easy to read. With two levels and conditions in both, a normal loop is better, and in the interview you may say this and write it so. Nobody deducts points for four clear lines. And if the interviewer asks for a one-liner, write the clear form first, then compress it."],
      c: ["key","`x in list` inside a loop: a set or dict is missing. Two nested `for` with conditions: write a loop."], on: ["ask"], o: {"mem":{"l":"Which container?","c":["compare every element with every other","a dict of what was seen","O(n²) becomes O(n)"],"hl":[2]}},
      f: [["ask","mem","good","a dict of what was seen"]], note: "from collections import Counter, defaultdict, deque", m: ["compare every element with every other","a dict of what was seen","O(n²) becomes O(n)"],
      table: [["Task","Container"],["seen or not","`set`"],["once each, in order","`dict.fromkeys`"],["count","`Counter`"],["group","`defaultdict(list)`"],["both ends, rotate","`deque`"],["the k largest","`heapq.nlargest`"]] },
    { tag: "INTERVIEW", n: "Change or return?", h: "What do you say about the input?", 
      p: ["“Does the function change the list?” Many candidates cannot answer this about their own code. Decide on one of two forms, as Python itself does: `sort` changes and returns None, `sorted` returns a new list and changes nothing. Never do both. If you return a new list, say it: “The input stays as it is.” If you should work in place, `a[:] = …` is the way to replace the contents, for `a = …` only binds the name anew.",
          "Then the tests, always the same four. Empty: `max([])` raises, `[][-2]` too. One element: is there a second largest? All equal: what is the second largest of [5, 5, 5]? And already in the target form: rotating by 0, flattening a flat list. For the case “there is no answer” decide between None and an exception, and say why. For a function that others call, a ValueError with a clear text is often the better one."],
      c: ["key","New list or in place, never both. Test: empty, one, all equal, nothing to do."], on: ["out"], o: {"mem":{"l":"Change or return?","c":["second([5, 5, 5])","no second value","None or ValueError: decide and say so"],"hl":[2]}},
      f: [["out","mem","good","no second value"]], note: "a[:] = [x for x in a if x >= 0]      # in place; a = [...] is not", m: ["second([5, 5, 5])","no second value","None or ValueError: decide and say so"] },
    { tag: "RECAP", n: "The shop is tidy", h: "What do you keep?", 
      p: ["Flatten with `yield from`, group with `defaultdict`, turn round with lists as the values, two largest in one pass, unique with `dict.fromkeys`, rotate with two slices, merge with `|` or recursively. Seven tasks, none longer than ten lines. What they have in common is the choice of the container and the two questions at the beginning: new or in place, and what about duplicates?",
          "The errors are common to them as well. Something gets lost silently, since a key is written twice. Something changes that nobody wanted, because two names point to the same list. Something becomes quadratic, because `in` searches a list. If you look for these three in your own code before you say “finished”, you will pass such a round. The next lesson makes the same things shorter: one-liners with itertools, and where they stop being good."],
      c: ["key","Three dangers: lost silently, shared by accident, quadratic by `in`."], on: ["out"], o: {"mem":{"l":"The shop is tidy","c":["your own solution","duplicates? shared? `in` a list?","then say “finished”"],"hl":[2]}},
      f: [["out","mem","good","duplicates? shared? `in` a list?"]], note: "chain, defaultdict, Counter, dict.fromkeys, deque", m: ["your own solution","duplicates? shared? `in` a list?","then say “finished”"],
      table: [["Task","Core","Danger"],["flatten","`yield from`","strings, `sum(rows, [])`"],["group","`defaultdict(list)`","`groupby` without sorting"],["invert","lists as values","lost keys"],["second largest","two values","duplicates, start with 0"],["rotate","`a[-k:] + a[:-k]`","k > length, empty"],["merge","recursive","inner dicts replaced, input changed"]] },
  ],
  code: { title: 'PYTHON', name: "reshape.py", src: `from collections import defaultdict, deque

def flatten(items):
    for x in items:
        if isinstance(x, (list, tuple)):
            yield from flatten(x)
        else:
            yield x

def group(items, key):
    groups = defaultdict(list)
    for x in items:
        groups[key(x)].append(x)
    return dict(groups)

def invert(d):
    inverse = defaultdict(list)
    for k, v in d.items():
        inverse[v].append(k)
    return dict(inverse)

def second_largest(items):
    first = second = float("-inf")
    for x in items:
        if x > first:
            first, second = x, first
        elif first > x > second:
            second = x
    if second == float("-inf"):
        raise ValueError("fewer than two different values")
    return second

def rotate(a, k):
    if not a:
        return []
    k %= len(a)
    return a[-k:] + a[:-k]

def unique(items, key=lambda x: x):
    seen = set()
    return [x for x in items if not (key(x) in seen or seen.add(key(x)))]

print(list(flatten([1, [2, [3, "ab"]], (4, [])])))
print(group(["tea", "milk", "bread", "ham"], key=len))
cities = {"Ann": "Rome", "Ben": "Oslo", "Cem": "Rome"}
print({v: k for k, v in cities.items()}, "|", invert(cities))
print(second_largest([4, 9, 9, 7]), second_largest([-3, -1, -2]))
print(rotate([1, 2, 3, 4, 5], 7), rotate([1, 2, 3], 0), rotate([], 3))
d = deque([1, 2, 3, 4, 5]); d.rotate(7)
print(list(d), list(dict.fromkeys([3, 1, 3, 2, 1])), unique(["Tea", "tea", "Ham"], str.lower))`, out: `[1, 2, 3, 'ab', 4]
{3: ['tea', 'ham'], 4: ['milk'], 5: ['bread']}
{'Rome': 'Cem', 'Oslo': 'Ben'} | {'Rome': ['Ann', 'Cem'], 'Oslo': ['Ben']}
7 -2
[4, 5, 1, 2, 3] [1, 2, 3] []
[4, 5, 1, 2, 3] [3, 1, 2] ['Tea', 'Ham']
` },
  codes: [{ title: 'PYTHON', name: "merge_and_share.py", src: `from collections import Counter

def merge(a, b):
    """Nested dicts: b wins, inner dicts are merged. Neither input is changed."""
    out = dict(a)
    for k, v in b.items():
        if isinstance(v, dict) and isinstance(out.get(k), dict):
            out[k] = merge(out[k], v)
        else:
            out[k] = v
    return out

defaults = {"db": {"host": "local", "port": 1}, "debug": False}
own = {"db": {"port": 2}}
print(defaults | own)
print(merge(defaults, own), defaults["db"])

stock, sold = Counter(tea=3, milk=1), Counter(tea=3, ham=2)
print(stock + sold, stock - sold, stock & sold)

grid = [[0] * 3] * 3
grid[0][0] = 1
good = [[0] * 3 for _ in range(3)]
good[0][0] = 1
print(grid, good)

a = [-1, -2, 3]
for x in a:
    if x < 0:
        a.remove(x)
print(a, "- one was skipped")

def in_place(items):
    items[:] = [x for x in items if x >= 0]

def new_name(items):
    items = [x for x in items if x >= 0]

b, c = [-1, -2, 3], [-1, -2, 3]
in_place(b), new_name(c)
print(b, c)
print([a for a in ([1, 2, 3, 4, 5][i:i + 2] for i in range(0, 5, 2))], 5 * 6 // 2 - sum([1, 2, 4, 5]))`, out: `{'db': {'port': 2}, 'debug': False}
{'db': {'host': 'local', 'port': 2}, 'debug': False} {'host': 'local', 'port': 1}
Counter({'tea': 6, 'ham': 2, 'milk': 1}) Counter({'milk': 1}) Counter({'tea': 3})
[[1, 0, 0], [1, 0, 0], [1, 0, 0]] [[1, 0, 0], [0, 0, 0], [0, 0, 0]]
[-2, 3] - one was skipped
[3] [-1, -2, 3]
[[1, 2], [3, 4], [5]] 3
` }],
  quiz: [["`{v: k for k, v in d.items()}` with two equal values:",["raises a KeyError","keeps the first key","keeps only the last key, silently"],2,"The same new key is written twice. Collect the old keys in lists."],["What is wrong with `sum(list_of_lists, [])` for flattening?",["It copies the growing list in each step: O(n²)","It gives a tuple","It flattens too deeply"],0,"chain.from_iterable or a comprehension is linear."],["`grid = [[0] * 3] * 3`, then `grid[0][0] = 1`. What is `grid[2]`?",["[0, 0, 0]","[1, 0, 0]","[1, 1, 1]"],1,"There is only one inner list, with three references to it."]],
  cheat: ["Flatten: `[x for row in rows for x in row]`; any depth: `yield from`, strings are no lists.","Group: `defaultdict(list)`; `groupby` only for sorted data.","Invert: `inverse[v].append(k)`; the one-liner loses keys.","Second largest: two values, start with −inf, skip equal ones.","Unique in order: `list(dict.fromkeys(a))`.","Rotate: `k %= len(a)`; `a[-k:] + a[:-k]`; or `deque.rotate`.","Merge: `a | b`, the right one wins; nested: recursive, begin with a copy.","`[[0] * n for _ in range(m)]`; never remove inside the loop; `a[:] =` for in place."],
}),
/* == end coding-collections == */
/* == coding-functional == */
'coding-functional': lesson({
  min: 30,
  learn: ["Read and write nested comprehensions in the right order","Transpose a table with `zip(*rows)` and know its trap","Use `groupby`, `accumulate`, `pairwise` and `chain` for typical tasks","Build a sliding window for any iterable","Generate combinations without writing loops","Say when a one-liner should become a loop"],
  met: ["Input", "Operation", "Result"],
  boxes: [["src","Iterable","layers","list, file, generator"],["tool","Tool","gear","zip, groupby, …"],["lazy","Iterator","clock","gives one at a time"],["out","Result","check","list, sum, dict"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "The short form", h: "What does “in one line, please” test?", 
      p: ["A sensor delivers a table of measured values, and the interviewer wants everything in one line: swap rows and columns, sum up runs, compare neighbours, form all pairs. This is not about saving lines. It shows whether you know the building blocks that Python brings along, and whether you think in streams: a source, a few steps, a consumer at the end. Whoever knows these building blocks also writes better long programs.",
          "There are few of them. The comprehension, `zip`, `enumerate`, `any`, `all`, `sum`, `min` and `max` with `key`, and about eight functions from `itertools`. Each has one trap that is known and gladly asked about: `zip` stops at the shortest, `groupby` only sees neighbours, an iterator is used up after one pass. In this lesson each tool gets its typical question and its trap. And at the end comes the question when one line is one too few."],
      c: ["key","Source, steps, consumer. Each tool has a typical question and one well-known trap."], on: ["src"], o: {"mem":{"l":"The short form","c":["a table of values","zip(*rows), max per column","one line"],"hl":[2]}},
      f: [["src","mem","good","zip(*rows), max per column"]], note: "highest = [max(column) for column in zip(*rows)]", m: ["a table of values","zip(*rows), max per column","one line"] },
    { tag: "CONCEPT", n: "Reading comprehensions", h: "In which order do two “for” run?", 
      p: ["`[x * y for x in a for y in b if y > x]` is read like nested loops, from left to right: for each x, for each y, if the condition holds, take x · y. Only the result stands in front instead of at the end. So a second `for` may use the variable of the first one: `[c for word in words for c in word]`. If you turn round the two, `word` is not known yet, and there is a NameError. This is the most frequent slip with this form.",
          "An `if` at the end filters. An `if … else` in front chooses between two values: `[x if x > 0 else 0 for x in a]`. Mixing up the two gives a SyntaxError. And brackets in front make something quite different: `[[x * y for y in b] for x in a]` builds a list of lists, here the outer loop stands behind. A set or dict comprehension works in the same way with curly brackets, and round ones make a generator."],
      c: ["key","Two `for`: read from left to right. `if` at the end filters, `if … else` in front chooses."], on: ["tool"], o: {"mem":{"l":"Reading comprehensions","c":["a = [1, 2], b = [1, 2, 3]","y > x","(1, 2), (1, 3), (2, 3)"],"hl":[2]}},
      f: [["tool","mem","good","y > x"]], note: "[(x, y) for x in a for y in b if y > x]", m: ["a = [1, 2], b = [1, 2, 3]","y > x","(1, 2), (1, 3), (2, 3)"] },
    { tag: "SOLUTION", n: "Transpose", h: "How do rows become columns?", 
      p: ["`list(zip(*rows))` is perhaps the best-known one-liner in Python. The star takes the list of rows apart and hands over each row as an argument of its own. `zip` takes the first of each, then the second of each: these are exactly the columns. The result consists of tuples. If lists are asked for, `[list(c) for c in zip(*rows)]`. In this way you can also undo a zip: `names, ages = zip(*pairs)`.",
          "Two traps. `zip` stops at the shortest row, and the rest is lost without a message. If the rows must have the same length, write `strict=True` (since 3.10), then there is a ValueError. If gaps are to be filled, `zip_longest(*rows, fillvalue=0)`. And for an empty list `zip(*[])` gives nothing, so `a, b = zip(*pairs)` fails. Rotating by 90 degrees is transposing plus reversing: `list(zip(*rows[::-1]))`, clockwise."],
      c: ["warn","`zip` cuts at the shortest row without a message. `strict=True` makes an error of it."], on: ["tool"], o: {"mem":{"l":"Transpose","c":["[[1, 2, 3], [4, 5, 6]]","zip(*rows)","(1, 4), (2, 5), (3, 6)"],"hl":[2]}},
      f: [["tool","mem","good","zip(*rows)"]], note: "list(zip(*rows)); rotated = list(zip(*rows[::-1]))", m: ["[[1, 2, 3], [4, 5, 6]]","zip(*rows)","(1, 4), (2, 5), (3, 6)"] },
    { tag: "SOLUTION", n: "groupby", h: "Why does it need sorted data?", 
      p: ["`groupby(data, key)` puts equal *neighbours* together and yields pairs of key and group. For runs that is right as it is: `[(k, len(list(g))) for k, g in groupby(\"aaabb\")]`. If you want to group by a category, the data must first be sorted by the same key, otherwise a key comes several times, and in a dict comprehension the last group wins silently. For pure grouping a `defaultdict` is simpler.",
          "The second trap is sneakier. The group is itself an iterator that reads from the same source. If the outer loop goes on, the previous group is empty. So `list(groupby(...))` followed by looking into the groups gives empty lists. Always use up the group at once, with `list(g)`, `sum(...)` or `len(list(g))`. If the data comes sorted from a database or a file, `groupby` is ideal: it holds only one group in memory, however large everything is."],
      c: ["key","Only neighbours, so sort by the same key first. And use up each group at once."], on: ["tool"], o: {"mem":{"l":"groupby","c":["(a, 1), (b, 2), (a, 3) unsorted","three groups: a, b, a","sorted: a, b"],"hl":[2]}},
      f: [["tool","mem","good","three groups: a, b, a"]], note: "{k: list(g) for k, g in groupby(sorted(data, key=f), key=f)}", m: ["(a, 1), (b, 2), (a, 3) unsorted","three groups: a, b, a","sorted: a, b"] },
    { tag: "SOLUTION", n: "Neighbours", h: "How do you compare each value with the next?", 
      p: ["“Is the list rising?” “How large are the differences?” Both compare neighbours. `zip(a, a[1:])` gives all pairs, for lists the classic. `itertools.pairwise(a)` (since 3.10) does it without a copy and for any iterable. With this `all(x <= y for x, y in pairwise(a))` says whether it is sorted, and `[y - x for x, y in pairwise(a)]` are the differences. n elements have n − 1 pairs, a single one has none, and `all` of nothing is True, which is right here.",
          "For larger windows there is a small recipe with a deque: `deque(maxlen=n)` throws out the oldest by itself. Fill it, and from the moment it is full, yield a tuple after each new element. This works for a file or an endless stream as well. For lists `zip(*(a[i:] for i in range(n)))` is the one-liner, a list shifted n times. Ask what should happen if there are fewer than n elements. Usually: nothing."],
      c: ["key","`pairwise` for two, `deque(maxlen=n)` for windows of n. n values have n − 1 pairs."], on: ["tool"], o: {"mem":{"l":"Neighbours","c":["[3, 5, 4]","(3, 5), (5, 4)","differences 2, −1, so not rising"],"hl":[2]}},
      f: [["tool","mem","good","(3, 5), (5, 4)"]], note: "all(x <= y for x, y in pairwise(a))", m: ["[3, 5, 4]","(3, 5), (5, 4)","differences 2, −1, so not rising"] },
    { tag: "CONCEPT", n: "Running totals", h: "What does accumulate remember?", 
      p: ["`accumulate([5, -2, 4])` yields 5, 3, 7, the running totals. With a function as the second argument it becomes something else: `accumulate(a, max)` is the highest value so far, `accumulate(a, mul)` the running product. So “at which point was the account in the red for the first time?” is `next(i for i, s in enumerate(accumulate(moves)) if s < 0)`. With `initial=0` the start value comes along, then there is one value more.",
          "`functools.reduce` does the same but returns only the last value: `reduce(mul, a, 1)` is the product. Always give the start value, or an empty list raises a TypeError. For sums there is `sum`, for products `math.prod`, for “all” `all`. So `reduce` is rarely needed, and Guido van Rossum moved it out of the built-ins on purpose in Python 3. If an interviewer asks for it, show it, and then name the clearer form."],
      c: ["key","`accumulate` gives all intermediate results, `reduce` only the last. Give a start value."], on: ["lazy"], o: {"mem":{"l":"Running totals","c":["[3, 1, 4, 1, 5] with max","3, 3, 4, 4, 5","the highest so far"],"hl":[2]}},
      f: [["lazy","mem","good","3, 3, 4, 4, 5"]], note: "list(accumulate(a, max)); reduce(mul, a, 1)", m: ["[3, 1, 4, 1, 5] with max","3, 3, 4, 4, 5","the highest so far"] },
    { tag: "SOLUTION", n: "Combinations", h: "How do I get all pairs without nested loops?", 
      p: ["Four functions, one question: does the order count, and may something come twice? `combinations(\"ABC\", 2)`: AB, AC, BC, order does not count. `permutations(\"ABC\", 2)`: AB, BA, AC …, order counts. `product(\"AB\", repeat=2)`: AA, AB, BA, BB, with repetition, like nested loops. `combinations_with_replacement` allows doubles without order. The numbers follow from this: 3, 6, 4 in these examples.",
          "Typical tasks: “all pairs with the sum 10”: `[p for p in combinations(a, 2) if sum(p) == 10]`, short, but O(n²), the dict is better. “All subsets”: `chain.from_iterable(combinations(a, r) for r in range(len(a) + 1))`. “All dice throws”: `product(range(1, 7), repeat=2)`. The generators do not take any memory, but the number explodes: 10! is 3.6 million, 20! would take thousands of years. So calculate the number before you write `list(...)` around it."],
      c: ["key","Order counts? `permutations`. Not? `combinations`. With repetition: `product`."], on: ["tool"], o: {"mem":{"l":"Combinations","c":["ABC, two of them","combinations 3, permutations 6, product 9","nothing in memory"],"hl":[2]}},
      f: [["tool","mem","good","combinations 3, permutations 6, product 9"]], note: "for a, b in combinations(players, 2): play(a, b)", m: ["ABC, two of them","combinations 3, permutations 6, product 9","nothing in memory"],
      table: [["Function","“AB”, 2","Number for n, r"],["`product(s, repeat=r)`","AA AB BA BB","nʳ"],["`permutations(s, r)`","AB BA","n! / (n − r)!"],["`combinations(s, r)`","AB","n! / (r! (n − r)!)"],["`combinations_with_replacement`","AA AB BB","(n + r − 1)! / (r! (n − 1)!)"]] },
    { tag: "CONCEPT", n: "min, max, sorted with key", h: "How do you find the word that occurs most often?", 
      p: ["`max(words, key=words.count)` is short and quadratic. `max(counts, key=counts.get)` with a Counter is linear, and `counts.most_common(1)` is the ready-made form. The `key` does not change the result, only the comparison: you get the word, not the number. If several are equally large, the first one wins, for `max` as for `min`. With `default=None` the empty list raises no error.",
          "For several criteria the key returns a tuple: `sorted(people, key=lambda p: (-p.points, p.name))`, points falling, name rising. The minus sign works only for numbers. For texts that fall sort twice, first by the less important one, since sorting is stable. Instead of small lambdas `itemgetter(\"age\")` and `attrgetter(\"name\")` from `operator` can be used. And the index of the largest value: `max(range(len(a)), key=a.__getitem__)`."],
      c: ["key","`key` steers the comparison, not the result. Tuples as a key for several criteria."], on: ["tool"], o: {"mem":{"l":"min, max, sorted with key","c":["tea 2, milk 3, ham 3","max(counts, key=counts.get)","milk, the first with 3"],"hl":[2]}},
      f: [["tool","mem","good","max(counts, key=counts.get)"]], note: "max(counts, key=counts.get, default=None)", m: ["tea 2, milk 3, ham 3","max(counts, key=counts.get)","milk, the first with 3"] },
    { tag: "PROBLEM", n: "Used up", h: "Why is the second list empty?", 
      p: ["`squares = (x * x for x in a)`, then `sum(squares)` and after that `max(squares)`: ValueError, the iterator is empty. `map`, `filter`, `zip`, generators and everything from `itertools` can be run through only once. `print(list(z))` while debugging is enough to use it up, and the program behind it breaks. If you need it twice, make a list. `itertools.tee` helps only if both run nearly in step, for it stores the difference.",
          "The second surprise is late reading. A generator calculates only when somebody asks. If the list behind it changes in the meantime, or a file has been closed, you notice it only then. And `x in generator` uses it up to the hit: asking twice gives a different answer the second time. For short data a list is therefore the safer choice, and for large data the pass must be planned: exactly one consumer at the end."],
      c: ["warn","map, zip, filter and generators can be read once only. A `print(list(z))` empties them."], bad: ["lazy"], o: {"mem":{"l":"Used up","c":["z = zip(a, b); list(z)","list(z) once more","[]"],"hl":[2]}},
      f: [["lazy","mem","bad","list(z) once more"]], note: "z = zip(\"ab\", [1, 2]); list(z); list(z)   # [('a', 1), ('b', 2)], then []", m: ["z = zip(a, b); list(z)","list(z) once more","[]"] },
    { tag: "CASE", n: "Puzzles", h: "What do the classic one-liners look like?", 
      p: ["“Prime numbers up to 50”: `[n for n in range(2, 50) if all(n % d for d in range(2, n))]`. `all` stops at the first 0. “Number of words per length”: `Counter(map(len, words))`. “Invert a dict” you know. “Flatten”: two `for`. “Is one list contained in the other?”: `set(a) <= set(b)`. “First element that fits, or None”: `next((x for x in a if f(x)), None)`, and this one is used in real code all the time.",
          "“Pascal’s triangle” is a nice test for neighbours: the next row is `[1, *map(sum, pairwise(row)), 1]`. “Every second one”: `a[::2]`. “Split into even and odd”: two comprehensions run twice through the list, a loop with `(even if x % 2 == 0 else odd).append(x)` only once. This is a good moment to say: “Two comprehensions are clearer, and twice O(n) is still O(n).” Clarity counts more than a saved pass."],
      c: ["key","`next((x for x in a if …), None)` is the one-liner you will use most in real programs."], on: ["out"], o: {"mem":{"l":"Puzzles","c":["row [1, 3, 3, 1]","sums of neighbours 4, 6, 4","[1, 4, 6, 4, 1]"],"hl":[2]}},
      f: [["out","mem","good","sums of neighbours 4, 6, 4"]], note: "first = next((x for x in a if x > 10), None)", m: ["row [1, 3, 3, 1]","sums of neighbours 4, 6, 4","[1, 4, 6, 4, 1]"] },
    { tag: "TRADE-OFF", n: "One line too few", h: "When do you write a loop instead?", 
      p: ["A good rule: one `for` and one `if` fit well, two `for` are still fine if they are short, everything beyond that becomes a loop or a function with a name. Never use a comprehension for its effect: `[print(x) for x in a]` builds a list of None that nobody needs. And if an error may occur within, a `try` does not fit into the line anyway. Readability is decided by whoever has to change it in a year’s time.",
          "`map` and `filter` with a lambda are mostly longer than the comprehension: `[x * x for x in a if x > 0]` in place of `map(lambda x: x * x, filter(lambda x: x > 0, a))`. With an existing function `map` is nice: `map(int, line.split())`. In terms of speed a comprehension is a bit faster than a loop with `append`, since the call falls away. That is no reason to write unreadable code. Chains of generators do have one real advantage: constant memory."],
      c: ["key","One `for`, one `if`: a comprehension. More, or side effects: a loop with names."], on: ["out"], o: {"mem":{"l":"One line too few","c":["print for each x","a for loop","not [print(x) for x in a]"],"hl":[2]}},
      f: [["out","mem","good","a for loop"]], note: "numbers = list(map(int, line.split()))", m: ["print for each x","a for loop","not [print(x) for x in a]"] },
    { tag: "INTERVIEW", n: "Compress step by step", h: "How do you get to the one-liner?", 
      p: ["If somebody asks for one line, do not begin with it. Write the loop, three or four lines, and get the result right. Then compress it aloud: “The append becomes the front part, the for goes behind it, the if to the end.” In this way everybody sees that you understand it, and if you get stuck, a right solution is already standing there. Then name the price: list or generator, one pass or two, and what happens with the empty input.",
          "Then say honestly what you would hand in at work. “I would keep this one, but I would split that with two groupby and a lambda.” Good interviewers ask for exactly that. And know the version numbers: `pairwise` and `zip(strict=True)` 3.10, `batched` 3.12. If the company still uses an older version, you need the recipe. Knowing the recipe with `zip(a, a[1:])` therefore never does any harm."],
      c: ["key","First the loop, then compress it aloud, then say which one you would hand in."], on: ["out"], o: {"mem":{"l":"Compress step by step","c":["loop with append and if","front, for, if","comprehension"],"hl":[2]}},
      f: [["out","mem","good","front, for, if"]], note: "result = [f(x) for x in data if ok(x)]", m: ["loop with append and if","front, for, if","comprehension"] },
    { tag: "RECAP", n: "The toolbox", h: "What do you keep?", 
      p: ["Transposing `zip(*rows)`, neighbours `pairwise`, runs `groupby`, intermediate results `accumulate`, pairs `combinations`, first hit `next(…, None)`, the largest by a rule `max(…, key=…)`. These seven tools cover most of the questions about short code. Next to each stands its trap: cut at the shortest, only neighbours, a group used up, an empty input, too many combinations, read only once.",
          "The value lies in the way of thinking. Source, steps, consumer: such a chain can be extended, tested and used on endless data, as you will see again with the generators in two lessons. And you now know when to stop, with the second nested thought. The next lesson goes in the opposite direction, away from single lines to small classes: a bank account, a stack that knows its minimum, an iterator and a list of your own."],
      c: ["key","Seven tools with their traps. And stop compressing when the second thought begins."], on: ["out"], o: {"mem":{"l":"The toolbox","c":["“compare neighbours”","pairwise","“runs” → groupby, “first” → next"],"hl":[2]}},
      f: [["out","mem","good","pairwise"]], note: "zip(*rows), pairwise, groupby, accumulate, combinations, next, max(key=)", m: ["“compare neighbours”","pairwise","“runs” → groupby, “first” → next"],
      table: [["Task","Tool","Trap"],["rows ↔ columns","`zip(*rows)`","cuts at the shortest"],["runs, sorted groups","`groupby`","only neighbours, group used up"],["neighbours","`pairwise`","one value: no pair"],["running totals","`accumulate`","`initial` adds one"],["all pairs","`combinations`","the number explodes"],["first hit","`next(gen, None)`","without a default: StopIteration"]] },
  ],
  code: { title: 'PYTHON', name: "toolbox.py", src: `from collections import deque
from functools import reduce
from itertools import accumulate, chain, combinations, groupby, pairwise, permutations, product, zip_longest
from operator import itemgetter, mul

rows = [[1, 2, 3], [4, 5, 6]]
print(list(zip(*rows)), list(zip(*rows[::-1])))
print([max(column) for column in zip(*rows)])

uneven = [[1, 2, 3], [4]]
print(list(zip(*uneven)), list(zip_longest(*uneven, fillvalue=0)))
try:
    list(zip(*uneven, strict=True))
except ValueError as e:
    print("ValueError:", e)

sales = [("tea", 3), ("ham", 5), ("tea", 4)]
name = itemgetter(0)
print({k: sum(n for _, n in g) for k, g in groupby(sales, name)}, "<- not sorted")
print({k: sum(n for _, n in g) for k, g in groupby(sorted(sales, key=name), name)})
groups = list(groupby("aab"))
print([(k, list(g)) for k, g in groups], "<- groups used up")

a = [3, 5, 4]
print([y - x for x, y in pairwise(a)], all(x <= y for x, y in pairwise(a)))
print(list(accumulate(a)), list(accumulate(a, max)), reduce(mul, a, 1))

def windows(iterable, n):
    window = deque(maxlen=n)
    for x in iterable:
        window.append(x)
        if len(window) == n:
            yield tuple(window)

print(list(windows(range(5), 3)), list(windows("ab", 3)))
print(["".join(p) for p in combinations("ABC", 2)], ["".join(p) for p in permutations("ABC", 2)])
print(sum(1 for a, b in product(range(1, 7), repeat=2) if a + b == 7), "of 36 throws give 7")
print(list(chain.from_iterable(combinations("AB", r) for r in range(3))))`, out: `[(1, 4), (2, 5), (3, 6)] [(4, 1), (5, 2), (6, 3)]
[4, 5, 6]
[(1, 4)] [(1, 4), (2, 0), (3, 0)]
ValueError: zip() argument 2 is shorter than argument 1
{'tea': 4, 'ham': 5} <- not sorted
{'ham': 5, 'tea': 7}
[('a', []), ('b', [])] <- groups used up
[2, -1] False
[3, 8, 12] [3, 5, 5] 60
[(0, 1, 2), (1, 2, 3), (2, 3, 4)] []
['AB', 'AC', 'BC'] ['AB', 'AC', 'BA', 'BC', 'CA', 'CB']
6 of 36 throws give 7
[(), ('A',), ('B',), ('A', 'B')]
` },
  codes: [{ title: 'PYTHON', name: "one_liners.py", src: `from collections import Counter
from itertools import accumulate, pairwise

words = "tea milk ham milk ham tea milk".split()
counts = Counter(words)
print(max(counts, key=counts.get), counts.most_common(1), max([], default=None))
print([n for n in range(2, 30) if all(n % d for d in range(2, n))])
print(next((w for w in words if len(w) > 3), None), next((w for w in words if len(w) > 9), None))

moves = [50, -20, -40, 30]
print("in the red after move", next(i for i, s in enumerate(accumulate(moves), 1) if s < 0))

row = [1]
for _ in range(5):
    print(row, end=" ")
    row = [1, *map(sum, pairwise(row)), 1]
print()

z = zip("ab", [1, 2])
print(list(z), list(z))
numbers = (x * x for x in range(4))
print(4 in numbers, 4 in numbers)

people = [("Ann", 3), ("Cem", 5), ("Ben", 5)]
print(sorted(people, key=lambda p: (-p[1], p[0])))

# from the loop to the line
result = []
for x in range(10):
    if x % 3 == 0:
        result.append(x * x)
print(result, result == [x * x for x in range(10) if x % 3 == 0])
data = [7, 2, 9, 4]
print("index of the largest:", max(range(len(data)), key=data.__getitem__))`, out: `milk [('milk', 3)] None
[2, 3, 5, 7, 11, 13, 17, 19, 23, 29]
milk None
in the red after move 3
[1] [1, 1] [1, 2, 1] [1, 3, 3, 1] [1, 4, 6, 4, 1] 
[('a', 1), ('b', 2)] []
True False
[('Ben', 5), ('Cem', 5), ('Ann', 3)]
[0, 9, 36, 81] True
index of the largest: 2
` }],
  quiz: [["What does `list(zip(*[[1, 2, 3], [4]]))` give?",["[(1, 4)]","[(1, 4), (2, None), (3, None)]","ValueError"],0,"zip stops at the shortest. zip_longest fills up, strict=True raises."],["Why does `groupby` by category often give a category twice?",["A bug in itertools","The data was not sorted by the same key","Because the key is a string"],1,"Only equal neighbours are put together."],["`z = map(int, data)`, then `sum(z)`, then `sum(z)` again. The second gives",["the same","an error","0"],2,"map is an iterator. After one pass it is empty, and the sum of nothing is 0."]],
  cheat: ["Two `for` in a comprehension: read left to right like nested loops.","Transpose `zip(*rows)`; clockwise `zip(*rows[::-1])`; `strict=True`, `zip_longest`.","`groupby`: only neighbours; sort by the same key; use up the group at once.","Neighbours: `pairwise(a)` or `zip(a, a[1:])`; windows: `deque(maxlen=n)`.","`accumulate(a, max)`: all intermediate results; `reduce`: only the last.","`combinations` without order, `permutations` with, `product` with repetition.","First hit: `next((x for x in a if …), None)`; `max(d, key=d.get)`.","Iterators can be read once only. More than one `for` and one `if`: write a loop."],
}),
/* == end coding-functional == */
/* == coding-oop == */
'coding-oop': lesson({
  min: 32,
  learn: ["Design a bank account whose rules nobody can bypass by accident","Build a stack that knows its minimum in O(1)","Write an iterator class and know why the container should not be one","Make a custom list by composition instead of inheriting from `list`","Implement `__eq__`, `__hash__` and `__lt__` so that they fit together","Answer the typical follow-ups on a class design question"],
  met: ["Input", "Operation", "Result"],
  boxes: [["use","Usage","search","how it is called"],["state","State","layers","attributes"],["rule","Rules","lock","always true"],["proto","Protocol","gear","__len__, __iter__ …"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "Four classes", h: "What is the interviewer looking for in a small class?", 
      p: ["“Write a class for a bank account.” That sounds like ten minutes of typing, and that is the danger. The question is open on purpose. It wants to see whether you ask first, which rules must always hold, how somebody will use the class, and whether you know the Python way: properties in place of getters, special methods, exceptions with a clear meaning. Four classes come again and again: the account, the stack with minimum, an iterator and a list of your own.",
          "Begin with the usage, not with the attributes. Write two or three lines as the caller would: `account.deposit(50)`, `account.balance`, `len(stack)`, `for x in countdown`. From this the methods follow by themselves, and the interviewer can correct you before you have written forty lines. Then name the rules, the invariants: the balance never falls below the limit, both stacks have the same height. All else serves these sentences."],
      c: ["key","First three lines of usage, then the rules that always hold, then the code."], on: ["use"], o: {"mem":{"l":"Four classes","c":["“a bank account”","usage, rules, methods","a class that keeps its rules"],"hl":[2]}},
      f: [["use","mem","good","usage, rules, methods"]], note: "account = Account(\"Ann\"); account.deposit(50); account.balance", m: ["“a bank account”","usage, rules, methods","a class that keeps its rules"] },
    { tag: "SOLUTION", n: "The account", h: "How do you keep the balance right?", 
      p: ["The balance may only change through `deposit` and `withdraw`. So it is stored as `_balance`, and a `property` without a setter makes it readable: `account.balance = 1_000_000` then raises an AttributeError. The underscore is no lock, but a clear agreement. Each method first checks everything, then changes. An amount of 0 or less is a ValueError. Too little money is an error of its own, `InsufficientFunds`, because a caller wants to react to exactly this one.",
          "Two points distinguish a good answer. Money is not a float: 0.1 + 0.2 is not 0.3, and at some point a cent is missing. Take `Decimal` or whole cents, and say why. And the history: a list of movements in which each has amount and time. Then the balance could even be calculated from the movements. Whether you store it as well is a trade-off: fast to read, but two truths that have to fit together."],
      c: ["key","Readable by `property`, changeable only by methods that check first. Money: `Decimal` or cents."], on: ["rule"], o: {"mem":{"l":"The account","c":["withdraw(80) with balance 50","check before changing","InsufficientFunds, balance still 50"],"hl":[2]}},
      f: [["rule","mem","good","check before changing"]], note: "balance = property(lambda self: self._balance)      # usually written with @property", m: ["withdraw(80) with balance 50","check before changing","InsufficientFunds, balance still 50"] },
    { tag: "PROBLEM", n: "Half a transfer", h: "What happens if the second step fails?", 
      p: ["`transfer(a, b, amount)` withdraws from one account and deposits into the other. If the deposit fails, because the target account is closed, the money is gone. So check everything that can fail before the first change, or undo the first step in an `except`. In a real system the database does this with a transaction. Say this sentence, since the interviewer waits for it: two changes that belong together must happen completely or not at all.",
          "The second trap is threads. `self._balance -= amount` reads, calculates and writes, and between checking and writing another thread may withdraw too. Then both pass the check, and the balance falls below zero. A `Lock` around check and change solves this for one account. With two accounts you need both locks, always in the same order, for example by account number, or else two opposite transfers wait for each other for ever: a deadlock."],
      c: ["warn","Check and change belong together. With two locks always take them in the same order."], bad: ["rule"], o: {"mem":{"l":"Half a transfer","c":["A → B and B → A at the same time","each holds one lock and waits for the other","deadlock"],"hl":[2]}},
      f: [["rule","mem","bad","each holds one lock and waits for the other"]], note: "first, second = sorted((a, b), key=lambda acc: acc.number)", m: ["A → B and B → A at the same time","each holds one lock and waits for the other","deadlock"] },
    { tag: "SOLUTION", n: "The stack with minimum", h: "How is min() possible in O(1)?", 
      p: ["A stack with `push`, `pop`, `top` and `min`, all in O(1). `min(self._items)` would be O(n). One variable with the smallest value is not enough: if it is removed, what is the next smallest? The solution is to remember the minimum at each height. A second stack runs along: with each push the smaller one of the new value and the old minimum goes on top. With each pop both lose their top. So the top of the second stack is always the minimum.",
          "The memory doubles. It can be saved by putting something on the second stack only if the new value is smaller than *or equal to* the old minimum, and by removing it only if the removed value is equal to it. The “or equal” is the trap: with two equal minima one is removed, and without the equal sign the second stack would already be empty. The variant with pairs, `(value, minimum)` in a single stack, is the shortest and hardly ever goes wrong."],
      c: ["key","Store the minimum with each height. One stack of pairs (value, minimum so far) is enough."], on: ["state"], o: {"mem":{"l":"The stack with minimum","c":["push 5, 3, 7","(5, 5), (3, 3), (7, 3)","min 3, after two pops 5"],"hl":[2]}},
      f: [["state","mem","good","(5, 5), (3, 3), (7, 3)"]], note: "self._items.append((x, min(x, self.min()) if self._items else x))", m: ["push 5, 3, 7","(5, 5), (3, 3), (7, 3)","min 3, after two pops 5"] },
    { tag: "CONCEPT", n: "An iterator", h: "What does a for loop need?", 
      p: ["A `for` loop calls `iter(obj)`, so `__iter__`, and gets an iterator. Then it calls `next()` on it, so `__next__`, until `StopIteration` comes. An iterator class has both methods, and its `__iter__` returns `self`. The class `Countdown(3)` remembers the current number, gives 3, 2, 1 and then raises. That is a question often asked, since it shows whether you know what stands behind the loop.",
          "Now the trap: if the container itself is its own iterator, it can be run through only once, and two loops nested in each other disturb each other, for they share one position. So keep them apart: the container has only `__iter__`, and it gives a *new* iterator each time. The shortest form is a generator: `def __iter__(self): for x in self._items: yield x`, or `return iter(self._items)`. For a collection never write `__next__` in the same class."],
      c: ["key","Container: `__iter__` gives a new iterator each time. Iterator: `__next__` and `__iter__` that returns self."], on: ["proto"], o: {"mem":{"l":"An iterator","c":["for a in box: for b in box: …","each loop gets its own iterator","all pairs"],"hl":[2]}},
      f: [["proto","mem","good","each loop gets its own iterator"]], note: "def __iter__(self): yield from self._items", m: ["for a in box: for b in box: …","each loop gets its own iterator","all pairs"] },
    { tag: "SOLUTION", n: "A list of your own", h: "Inherit from list or not?", 
      p: ["“Write a list that accepts only numbers.” The obvious thing is `class Numbers(list)` with an `append` of your own that checks. But `extend`, `insert`, `+=`, `lst[0] = \"x\"` and the constructor all bypass your `append`, since the methods of the built-in list do not call each other. You would have to override each of them and would forget one. In addition you inherit everything, `sort`, `clear`, `*`, whether it makes sense or not.",
          "So composition: an ordinary list inside, and outside only what you want. If you inherit from `collections.abc.MutableSequence`, you write five methods: `__getitem__`, `__setitem__`, `__delitem__`, `__len__` and `insert`. All others, `append`, `extend`, `remove`, `pop`, `in`, `reverse`, come for free and go through your five. So the check has to stand in only two places. `UserList` is the middle way. In the interview the ABC is the answer that stands out."],
      c: ["key","`MutableSequence`: five methods by you, the rest for free, and all go through your check."], on: ["proto"], o: {"mem":{"l":"A list of your own","c":["append, extend, +=","all end in insert","one check is enough"],"hl":[2]}},
      f: [["proto","mem","good","all end in insert"]], note: "class Numbers(MutableSequence): def insert(self, i, x): self._items.insert(i, check(x))", m: ["append, extend, +=","all end in insert","one check is enough"] },
    { tag: "CONCEPT", n: "Slices and errors", h: "What must __getitem__ be able to do?", 
      p: ["`box[2]` calls `__getitem__(2)`, and `box[1:3]` calls the same method with a `slice` object. Many forget this: with an ordinary list inside, `self._items[i]` handles both, but a slice then returns a plain list instead of your class. So `if isinstance(i, slice): return type(self)(self._items[i])`. Negative indexes work by themselves if you pass them on to a list. If you calculate on your own, you have to handle them: `i += len(self)`.",
          "The errors matter as well. `__getitem__` must raise an IndexError beyond the end, a loop over an object without `__iter__` relies on it. A dict-like one raises a KeyError. `__len__` also decides about truth: an empty object with `__len__` is false, and `if box:` then means “not empty” and not “exists”. If that is dangerous, write `if box is not None`. And `__contains__` need only be written if you can do it faster than by searching."],
      c: ["key","`__getitem__` also gets slices. IndexError beyond the end. `__len__` 0 makes the object false."], on: ["proto"], o: {"mem":{"l":"Slices and errors","c":["box[1:3]","slice(1, 3, None)","a new Box, not a list"],"hl":[2]}},
      f: [["proto","mem","good","slice(1, 3, None)"]], note: "return type(self)(self._items[i]) if isinstance(i, slice) else self._items[i]", m: ["box[1:3]","slice(1, 3, None)","a new Box, not a list"] },
    { tag: "CONCEPT", n: "Equal and sortable", h: "Why does __hash__ disappear?", 
      p: ["Without `__eq__` two objects are equal only if they are the same one. If you write `__eq__`, Python sets `__hash__` to None, and the object can no longer be put into a set or used as a dict key. The reason: equal objects must have the same hash. So write both over the same attributes: `return hash((self.x, self.y))`. And these attributes should not change, or the object gets lost in the set. For a foreign type return `NotImplemented`, not False.",
          "For sorting `__lt__` is enough, `sorted` and `min` need no more. For all comparisons there is `functools.total_ordering`. And then the short form for all this: `@dataclass(frozen=True, order=True)` writes `__init__`, `__repr__`, `__eq__`, `__hash__` and the comparisons. If the class is mainly data, use this in the interview at once and explain what it generates. Writing it by hand is then only an exercise that somebody asks for."],
      c: ["key","`__eq__` without `__hash__`: not usable in a set. Both over the same fixed attributes, or `dataclass(frozen=True)`."], on: ["proto"], o: {"mem":{"l":"Equal and sortable","c":["{Point(1, 2), Point(1, 2)}","same hash, equal","one element"],"hl":[2]}},
      f: [["proto","mem","good","same hash, equal"]], note: "@dataclass(frozen=True, order=True)      # writes __eq__, __hash__, __lt__ …", m: ["{Point(1, 2), Point(1, 2)}","same hash, equal","one element"] },
    { tag: "SOLUTION", n: "A class for with", h: "What do __enter__ and __exit__ do?", 
      p: ["“Write a timer that can be used with `with`.” Two methods are enough. `__enter__` runs at the beginning, and what it returns stands behind `as`, usually `self`. `__exit__` runs at the end, always, even if an exception or a `return` leaves the block. That is the sense of it: whatever is opened will also be closed, a file, a lock, a transaction. Forgetting `return self` in `__enter__` is the most frequent slip, then the name behind `as` is None.",
          "`__exit__` gets three arguments: type, value and traceback of the exception, or three times None. If it returns something true, the exception is swallowed. So do not return anything there, unless you want exactly that, or errors disappear without a trace. A transaction shows both ways: if the type is None, `commit`, otherwise `rollback`, and the error goes on to the caller. The short form is a generator with `@contextmanager`, and there the `yield` must stand inside `try … finally`."],
      c: ["key","`__enter__` returns what stands behind `as`. `__exit__` always runs, and a true result swallows the error."], on: ["proto"], o: {"mem":{"l":"A class for with","c":["an error inside the with block","__exit__(type, value, tb) → rollback","the error goes on"],"hl":[2]}},
      f: [["proto","mem","good","__exit__(type, value, tb) → rollback"]], note: "def __exit__(self, kind, value, tb): self.rollback() if kind else self.commit()", m: ["an error inside the with block","__exit__(type, value, tb) → rollback","the error goes on"] },
    { tag: "CASE", n: "More classics", h: "What else comes, and what is the trick?", 
      p: ["“A queue from two stacks”: one inbox, one outbox, pour only if the outbox is empty, as in the lesson on stacks. “An LRU cache”: `OrderedDict` with `move_to_end`, or a dict plus a doubly linked list by hand. “A counter of instances”: a class attribute that must be raised as `type(self).count += 1` or `Counter.count += 1`, because `self.count += 1` creates an attribute of the instance. This is a favourite question with “what does it print?”.",
          "“A singleton”: say first that in Python a module is one already, or a function with `@cache` that creates the object. Only then show `__new__`. The trap there: `__init__` runs each time, even if `__new__` returns the old object. “A parking lot”, “an elevator”, “tic-tac-toe” belong to the larger design questions; there you win with the same start, usage, rules, then few classes. The module “Low-Level Design in Python: Foundations” goes through these."],
      c: ["key","`self.count += 1` creates an instance attribute. For the class: `type(self).count += 1`."], on: ["state"], o: {"mem":{"l":"More classics","c":["class attribute 0, two objects, self.count += 1","each has its own 1","the class still says 0"],"hl":[2]}},
      f: [["state","mem","good","each has its own 1"]], note: "type(self).count += 1      # not self.count += 1", m: ["class attribute 0, two objects, self.count += 1","each has its own 1","the class still says 0"] },
    { tag: "TRADE-OFF", n: "Class or not?", h: "When is a class too much?", 
      p: ["Not every task needs a class. If it has only `__init__` and one method, it is a function. If it has only data, it is a `dataclass` or a `NamedTuple`. A class pays off if state and rules belong together over several calls: the account, the stack, the cache. For an iterator with a few lines the generator function is shorter and has fewer errors: `def countdown(n): while n: yield n; n -= 1`. Show the class if asked for it, and name the generator.",
          "The same holds for inheritance. “Savings account and current account”: two subclasses, or an attribute `limit`? If they differ only in a number, a number is enough. If they differ in behaviour, for example how the interest is calculated, a function or a small object that is handed over is mostly more flexible than a tree of classes. Inheritance only for a real “is a”, where the subclass can replace the base class everywhere."],
      c: ["key","One method: a function. Only data: a dataclass. State plus rules: a class."], on: ["use"], o: {"mem":{"l":"Class or not?","c":["savings with limit 0, current with limit −500","differ only in a number","one class, one parameter"],"hl":[2]}},
      f: [["use","mem","good","differ only in a number"]], note: "def countdown(n): yield from range(n, 0, -1)", m: ["savings with limit 0, current with limit −500","differ only in a number","one class, one parameter"] },
    { tag: "INTERVIEW", n: "The order", h: "How do you spend twenty minutes?", 
      p: ["Two minutes of questions: “Can the account be overdrawn? Several currencies? Several threads? Do we need a history?” Two minutes for the usage and the rules, spoken aloud. Then ten minutes of code: `__init__`, the central method, the errors, a `__repr__`. The `__repr__` costs one line, and it helps you yourself while testing. Then test, the normal case and the error case: after a failed withdrawal the balance must be unchanged.",
          "The rest is follow-ups, and they are nearly always the same. “How do you test it?” Create one object per test, check the error with `pytest.raises`. “What about threads?” The lock around check and change. “How would you save it?” Not in the class, but in a separate object that loads and saves accounts. “What if there are ten kinds of accounts?” Hand over the behaviour. Whoever answers these four calmly does not need any design pattern by name."],
      c: ["key","Questions, usage and rules, code with `__repr__`, the error case as a test, then follow-ups."], on: ["use"], o: {"mem":{"l":"The order","c":["withdraw fails","test: exception and balance unchanged","the rule holds"],"hl":[2]}},
      f: [["use","mem","good","test: exception and balance unchanged"]], note: "with pytest.raises(InsufficientFunds): account.withdraw(80)", m: ["withdraw fails","test: exception and balance unchanged","the rule holds"] },
    { tag: "RECAP", n: "Four classes later", h: "What do you keep?", 
      p: ["The account: check first, then change, money never as a float. The stack with minimum: remember the answer at each height. The iterator: the container gives a new one each time. The list of your own: composition behind an ABC, so that nobody gets around the check. Behind all four stands the same question: which sentence must always be true, and who could break it? A class is good if the answer is “nobody, by accident”.",
          "In Python this needs little code. `property`, a few special methods, `dataclass`, `collections.abc`. Whoever writes `get_balance()` and `set_balance()` shows habits from another language. The next lesson continues with two tools that have no class at all and still remember something between the calls: decorators and generators, written on demand, retry, memoize, chunked and endless sequences."],
      c: ["key","Which sentence is always true, and who could break it? The class answers that."], on: ["rule"], o: {"mem":{"l":"Four classes later","c":["a class design question","usage → rules → methods → error case","then the follow-ups"],"hl":[2]}},
      f: [["rule","mem","good","usage → rules → methods → error case"]], note: "property, __iter__, __len__, __eq__ + __hash__, dataclass, MutableSequence", m: ["a class design question","usage → rules → methods → error case","then the follow-ups"],
      table: [["Class","Core","Trap"],["account","check, then change","float, threads, half a transfer"],["stack with minimum","(value, minimum)","equal minima"],["iterator","`__iter__`, `__next__`","container = iterator"],["own list","`MutableSequence`","`list` as the base class"],["point","`dataclass(frozen=True)`","`__eq__` without `__hash__`"]] },
  ],
  code: { title: 'PYTHON', name: "account_and_stack.py", src: `from decimal import Decimal
from threading import Lock

class InsufficientFunds(Exception):
    pass

class Account:
    def __init__(self, owner, balance=0, limit=0):
        self.owner = owner
        self._balance, self._limit = Decimal(balance), Decimal(limit)
        self._lock = Lock()
        self._moves = []

    @property
    def balance(self):
        return self._balance

    def deposit(self, amount):
        self._change(self._positive(amount))

    def withdraw(self, amount):
        self._change(-self._positive(amount))

    @staticmethod
    def _positive(amount):
        amount = Decimal(amount)
        if amount <= 0:
            raise ValueError("the amount must be positive")
        return amount

    def _change(self, amount):
        with self._lock:                               # check and change belong together
            if amount < 0 and self._balance + amount < -self._limit:
                raise InsufficientFunds(f"{self.owner}: {self._balance} available")
            self._balance += amount
            self._moves.append(amount)

    def __repr__(self):
        return f"Account({self.owner!r}, balance={self._balance})"

ann = Account("Ann", 50)
ann.deposit("0.10")
ann.deposit("0.20")
print(ann, 0.1 + 0.2)
for action in (lambda: ann.withdraw(80), lambda: ann.deposit(-5), lambda: setattr(ann, "balance", 10**6)):
    try:
        action()
    except (InsufficientFunds, ValueError, AttributeError) as e:
        print(f"{type(e).__name__:18}", ann.balance)

class MinStack:
    def __init__(self):
        self._items = []                               # pairs (value, minimum up to here)

    def push(self, x):
        self._items.append((x, min(x, self.min()) if self._items else x))

    def pop(self):
        return self._items.pop()[0]

    def min(self):
        return self._items[-1][1]

    def __len__(self):
        return len(self._items)

s = MinStack()
for x in (5, 3, 7, 3):
    s.push(x)
print(s.min(), s.pop(), s.min(), s.pop(), s.pop(), s.min(), len(s))`, out: `Account('Ann', balance=50.30) 0.30000000000000004
InsufficientFunds  50.30
ValueError         50.30
AttributeError     50.30
3 3 3 7 3 5 1
` },
  codes: [{ title: 'PYTHON', name: "protocols.py", src: `from collections.abc import MutableSequence
from dataclasses import dataclass

class Countdown:
    """The iterator remembers a position, the container does not."""
    def __init__(self, start):
        self.start = start

    def __iter__(self):
        return CountdownIterator(self.start)

class CountdownIterator:
    def __init__(self, n):
        self.n = n

    def __iter__(self):
        return self

    def __next__(self):
        if self.n == 0:
            raise StopIteration
        self.n -= 1
        return self.n + 1

c = Countdown(3)
print(list(c), list(c), [(a, b) for a in Countdown(2) for b in Countdown(2)])
it = CountdownIterator(3)
print(list(it), list(it))

class Numbers(MutableSequence):
    def __init__(self, items=()):
        self._items = []
        self.extend(items)                             # goes through insert, too

    @staticmethod
    def _check(x):
        if not isinstance(x, (int, float)):
            raise TypeError(f"no number: {x!r}")
        return x

    def __getitem__(self, i):
        return type(self)(self._items[i]) if isinstance(i, slice) else self._items[i]

    def __setitem__(self, i, x):
        self._items[i] = [self._check(v) for v in x] if isinstance(i, slice) else self._check(x)

    def __delitem__(self, i):
        del self._items[i]

    def __len__(self):
        return len(self._items)

    def insert(self, i, x):
        self._items.insert(i, self._check(x))

    def __repr__(self):
        return f"Numbers({self._items})"

n = Numbers([1, 2, 3])
n.append(4)
n += [5]
print(n, n[1:3], n[-1], 3 in n, bool(Numbers()))
for change in (lambda: n.append("x"), lambda: n.extend([6, "y", 7]), lambda: n.__setitem__(0, "z")):
    try:
        change()
    except TypeError as e:
        print(e, end="; ")
print(n)

class Checked(list):
    def append(self, x):
        super().append(Numbers._check(x))

bad = Checked()
bad.extend(["x"])
bad += ["y"]
print("list as the base class:", bad)

@dataclass(frozen=True, order=True)
class Point:
    x: int
    y: int

class Transaction:
    def __init__(self, data):
        self.data = data

    def __enter__(self):
        self.copy = dict(self.data)
        return self.data

    def __exit__(self, kind, value, traceback):
        if kind:
            self.data.clear()
            self.data.update(self.copy)                # and the error goes on

stock = {"tea": 3}
try:
    with Transaction(stock) as s:
        s["tea"] = 0
        raise RuntimeError("printer on fire")
except RuntimeError as e:
    print(e, stock)
print({Point(1, 2), Point(1, 2)}, sorted([Point(2, 0), Point(1, 9)])[0])`, out: `[3, 2, 1] [3, 2, 1] [(2, 2), (2, 1), (1, 2), (1, 1)]
[3, 2, 1] []
Numbers([1, 2, 3, 4, 5]) Numbers([2, 3]) 5 True False
no number: 'x'; no number: 'y'; no number: 'z'; Numbers([1, 2, 3, 4, 5, 6])
list as the base class: ['x', 'y']
printer on fire {'tea': 3}
{Point(x=1, y=2)} Point(x=1, y=9)
` }],
  quiz: [["Why is one variable with the smallest value not enough for a stack with minimum?",["It would be too slow","After removing the smallest you do not know the next one","A stack has no variables"],1,"The minimum has to be remembered for each height."],["What is the danger of `class Numbers(list)` with an `append` that checks?",["extend, += and insert bypass the check","It is not allowed","append is no longer called"],0,"The built-in methods do not call each other. MutableSequence goes through your five methods."],["A class gets `__eq__` but no `__hash__`. What follows?",["Nothing","== is always True","Its objects cannot be put into a set"],2,"Python sets `__hash__` to None, since equal objects need equal hashes."]],
  cheat: ["First usage, then the rules that always hold, then the methods.","Account: `property` without a setter, check before change, `Decimal` or cents, lock.","Stack with minimum: pairs `(value, minimum so far)`; all in O(1).","Container: `__iter__` gives a new iterator; iterator: `__next__`, `__iter__` returns self.","Own list: `MutableSequence` with `__getitem__`, `__setitem__`, `__delitem__`, `__len__`, `insert`.","`__getitem__` also gets slices; IndexError beyond the end.","`__eq__` and `__hash__` over the same fixed attributes, or `@dataclass(frozen=True)`.","`type(self).count += 1` for class attributes; one method only: write a function."],
}),
/* == end coding-oop == */
/* == coding-decorators-generators == */
'coding-decorators-generators': lesson({
  min: 32,
  learn: ["Write a decorator from memory, with `wraps` and all arguments","Add arguments with a third level","Build retry with growing pauses, and name what must not be repeated","Build memoize and know its limits","Cut any iterable into chunks","Write endless sequences and chains of generators"],
  met: ["Input", "Operation", "Result"],
  boxes: [["func","Function","code","as it was"],["wrap","Wrapper","layers","before and after"],["state","Memory","db","closure or frame"],["gen","Generator","clock","one at a time"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "The shaky service", h: "Which code belongs around a function, not in it?", 
      p: ["A program asks a weather service. Sometimes the service does not answer, then it should be asked again. The same question should not be asked twice. You want to know how long it takes. And the answers come in long lists that must be sent on in packets of 100. None of this has anything to do with weather. Retry, memoize and timing are decorators, the packets and endless streams are generators.",
          "Both are asked “on demand”: “Write me a retry decorator, now.” It is ten lines that you should be able to write without looking them up. They look so different, but they share one idea: something is remembered between the calls, without a class. A decorator remembers in the closure, a generator in its stopped frame. In this lesson you build each of them in the version you would hand in, and see the follow-ups that come every time."],
      c: ["key","Decorator: something around the function. Generator: one value at a time. Both remember without a class."], on: ["func"], o: {"mem":{"l":"The shaky service","c":["fetch(city)","retry, memoize, timed around it","fetch itself stays short"],"hl":[2]}},
      f: [["func","mem","good","retry, memoize, timed around it"]], note: "@memoize      # the lowest one is applied first", m: ["fetch(city)","retry, memoize, timed around it","fetch itself stays short"] },
    { tag: "CONCEPT", n: "The basic form", h: "Can you write a decorator from memory?", 
      p: ["Three levels of thought in six lines. The decorator takes a function. Inside it defines a wrapper that accepts everything, `*args, **kwargs`. The wrapper does something before, calls the function, does something after, and gives the result back. The decorator returns the wrapper. `@timed` above a `def` means nothing but `f = timed(f)`. If you know this line, you can answer nearly every question about decorators by replacing the `@` with it.",
          "Two things are forgotten most often. The `return result` in the wrapper: without it every decorated function returns None, and nobody knows why. And `@functools.wraps(func)` above the wrapper: without it the function is called “wrapper”, its docstring is gone, and tools such as pytest or FastAPI no longer see the right signature. Write both by reflex. If something must happen even with an error, for example stopping the time, use `try … finally`."],
      c: ["key","`@d` means `f = d(f)`. Do not forget `return result` and `@wraps(func)`."], on: ["wrap"], o: {"mem":{"l":"The basic form","c":["@timed above f","f = timed(f)","f is now the wrapper"],"hl":[2]}},
      f: [["wrap","mem","good","f = timed(f)"]], note: "@wraps(func)      # name, docstring and signature stay", m: ["@timed above f","f = timed(f)","f is now the wrapper"] },
    { tag: "SOLUTION", n: "With arguments", h: "Why does @retry(3) need one more level?", 
      p: ["`@retry(3)` first calls `retry(3)`, and the result of that must be a decorator. So `f = retry(3)(f)`: three functions inside each other. The outer one takes the arguments, the middle one the function, the inner one the call. Read from outside to inside: settings, function, call. The inner one sees all variables of the outer two, that is the closure. Whoever keeps these three words in mind no longer mixes up the levels.",
          "Then the follow-up: “It should work with and without brackets, `@retry` and `@retry(times=3)`.” The trick: the first parameter is `func=None`, everything else only by keyword. If called without brackets, `func` is the function, and it is wrapped at once. If called with brackets, `func` is None, and a decorator comes back: `return partial(retry, times=times)`. That is how `functools.lru_cache` and `dataclass` do it. It is a nice extra, but the clear three-level form is enough at first."],
      c: ["key","Outside the settings, in the middle the function, inside the call."], on: ["wrap"], o: {"mem":{"l":"With arguments","c":["@retry(3) above f","f = retry(3)(f)","three levels"],"hl":[2]}},
      f: [["wrap","mem","good","f = retry(3)(f)"]], note: "def retry(func=None, *, times=3):      # with and without brackets", m: ["@retry(3) above f","f = retry(3)(f)","three levels"] },
    { tag: "SOLUTION", n: "Retry", h: "What must a good retry decorator be able to do?", 
      p: ["A loop over the attempts. In it `try: return func(*args, **kwargs)`. If it works, the function is left at once. In the `except` it looks whether this was the last attempt: then `raise` without anything, so that the original error arrives at the caller. Otherwise wait and go on. The most frequent mistakes: after the last failure None comes back silently, or it waits even after the last attempt, or it catches `Exception` and so repeats typing errors in the program too.",
          "Hence the parameters: `times`, the exceptions that are worth repeating, for example `(ConnectionError, TimeoutError)`, and the pause. The pause should grow, 0.1, 0.2, 0.4 seconds, plus a bit of chance (jitter), so that not a thousand clients come back at the same second. For testing hand over `sleep` as a parameter, then the test does not wait. The most important sentence at the end: only repeat what may happen twice. A payment needs a unique id first."],
      c: ["key","Return on success, `raise` on the last attempt, only the right exceptions, growing pause with chance."], on: ["wrap"], o: {"mem":{"l":"Retry","c":["error, error, success","wait 0.1, wait 0.2","the result of the third attempt"],"hl":[2]}},
      f: [["wrap","mem","good","wait 0.1, wait 0.2"]], note: "sleep(delay * 2 ** attempt * random.uniform(0.5, 1))", m: ["error, error, success","wait 0.1, wait 0.2","the result of the third attempt"] },
    { tag: "SOLUTION", n: "Memoize", h: "How do you remember results?", 
      p: ["A dict in the closure, the arguments as the key. If the key is there, return the stored value, otherwise calculate, store, return. With `if key in cache`, not with `if cache.get(key)`, or results such as 0, None or \"\" are calculated anew each time. The key must contain keyword arguments as well: `(args, tuple(sorted(kwargs.items())))`. With this `fib(80)` takes microseconds, since the recursive calls inside go through the wrapper too.",
          "Then name the limits. Arguments must be hashable, a list raises a TypeError. The dict grows for ever, so `@lru_cache(maxsize=1000)` or an expiry time. With methods `self` is part of the key, and the cache keeps every object alive. The function must be pure: same arguments, same result, no effect. And whoever changes a returned list changes the stored one. In real code take `functools.cache`, but by hand you have shown that you understand it."],
      c: ["key","`if key in cache`, not `cache.get(key)`. Only for pure functions with hashable arguments."], on: ["state"], o: {"mem":{"l":"Memoize","c":["slow(3), slow(3)","key (3,) is there","calculated once"],"hl":[2]}},
      f: [["state","mem","good","key (3,) is there"]], note: "key = args, tuple(sorted(kwargs.items()))", m: ["slow(3), slow(3)","key (3,) is there","calculated once"] },
    { tag: "SOLUTION", n: "A brake", h: "How do you allow at most n calls per second?", 
      p: ["“The service allows three requests per second.” That is a rate limit, and as a decorator it is a good exercise in state. Remember the times of the last n calls in a deque. Before a call look at the oldest one of them: if it is less than a second ago, wait for the rest of that second. Then write down the new time and call the function. The deque with `maxlen=n` forgets older times by itself, so it never holds more than n numbers.",
          "The details show experience. Take `time.monotonic()` and not `time.time()`, because the clock of the computer can be set back. Hand over clock and `sleep` as parameters, and the test runs without waiting. The state stands in the closure, so all callers of the function share the limit, which is exactly what is wanted. With several threads a lock belongs around it, and with several processes the state must live outside, for example in Redis. The next lesson uses this brake for a crawler."],
      c: ["key","Remember the last n times in a deque. If the oldest is too fresh, wait for the rest."], on: ["state"], o: {"mem":{"l":"A brake","c":["limit 3 per second, 4th call after 0.4 s","the oldest is 0.4 s old","wait 0.6 s"],"hl":[2]}},
      f: [["state","mem","good","the oldest is 0.4 s old"]], note: "if len(times) == n and (rest := times[0] + per - clock()) > 0: sleep(rest)", m: ["limit 3 per second, 4th call after 0.4 s","the oldest is 0.4 s old","wait 0.6 s"] },
    { tag: "PROBLEM", n: "Order and time", h: "When does the code in the decorator run?", 
      p: ["What does this print? The code in the decorator outside the wrapper runs once, when the `def` is read, so at import. The code in the wrapper runs with each call. Interviewers like to put a `print` in both places. With several decorators the lowest one is applied first, but the uppermost one runs first when calling: `@a @b def f` is `f = a(b(f))`. So a before, b before, f, b after, a after, like an onion.",
          "The order has consequences. `@memoize` above `@retry`: the finished result is stored, right. `@timed` below or above `@memoize` measures either the real calculation or also the hits. The second trap is state in the wrong place: a counter `calls = 0` in the wrapper begins anew with each call. It must stand one level further out, with `nonlocal calls`, or as an attribute `wrapper.calls`. The same counter is then shared by all callers, also by several threads."],
      c: ["warn","In the decorator: once at import. In the wrapper: with each call. Applied from below, run from above."], bad: ["wrap"], o: {"mem":{"l":"Order and time","c":["@a, below it @b, below it f","f = a(b(f))","a before, b before, f, b after, a after"],"hl":[2]}},
      f: [["wrap","mem","bad","f = a(b(f))"]], note: "nonlocal calls; calls += 1", m: ["@a, below it @b, below it f","f = a(b(f))","a before, b before, f, b after, a after"] },
    { tag: "SOLUTION", n: "Chunked", h: "How do you cut a stream into packets?", 
      p: ["`chunked(items, 3)` gives [1, 2, 3], [4, 5, 6], [7]. For lists slices are enough. “For any iterable” needs an iterator: `it = iter(items)`, and then again and again `list(islice(it, n))` until an empty list comes. With the walrus it is two lines: `while chunk := list(islice(it, n)): yield chunk`. The `iter()` in front is important. Without it `islice` begins at the front of the list each time, and the loop never ends.",
          "Ask about the rest: give the last short packet as well? Usually yes. And n = 0: `islice(it, 0)` is empty, so nothing comes and all data is lost silently, better raise a ValueError. But careful: in a generator function this error comes only with the first `next`, not with the call, because nothing runs before that. Since 3.12 there is `itertools.batched(items, n)`, which gives tuples and with `strict=True` (3.13) refuses a short rest."],
      c: ["key","`it = iter(items)`, then `while chunk := list(islice(it, n)): yield chunk`."], on: ["gen"], o: {"mem":{"l":"Chunked","c":["1 … 7, n = 3","islice takes three at a time from the same iterator","[1,2,3], [4,5,6], [7]"],"hl":[2]}},
      f: [["gen","mem","good","islice takes three at a time from the same iterator"]], note: "while chunk := list(islice(it, n)): yield chunk", m: ["1 … 7, n = 3","islice takes three at a time from the same iterator","[1,2,3], [4,5,6], [7]"] },
    { tag: "SOLUTION", n: "Without an end", h: "How can a sequence be endless?", 
      p: ["`def fibonacci(): a, b = 0, 1; while True: yield a; a, b = b, a + b`. The loop has no end, and yet nothing hangs, since the function stops at each `yield` and goes on only when somebody asks. The local variables a and b remain in between. The caller decides how much is taken: `islice(fibonacci(), 10)` the first ten, `takewhile(lambda x: x < 100, fibonacci())` all below 100. `list(fibonacci())` in contrast fills the memory until the program dies.",
          "A comprehension with an `if` does not help here: `[x for x in fibonacci() if x < 100]` never ends, because the filter cannot know that no smaller number comes again. That is the favourite trap of this question. Further endless ones: `itertools.count(10, 5)`, `cycle(\"ABC\")` for round-robin, and `repeat(x)`. An id generator is a one-liner: `ids = count(1)`, then `next(ids)`. If you want to look at the next value without losing it, you need `chain([first], it)`."],
      c: ["key","`yield` stops the function and keeps its variables. Cut with `islice` or `takewhile`, never with `if`."], on: ["gen"], o: {"mem":{"l":"Without an end","c":["takewhile(x < 20, fibonacci())","0 1 1 2 3 5 8 13, then 21: stop","finished"],"hl":[2]}},
      f: [["gen","mem","good","0 1 1 2 3 5 8 13, then 21: stop"]], note: "list(islice(fibonacci(), 10))", m: ["takewhile(x < 20, fibonacci())","0 1 1 2 3 5 8 13, then 21: stop","finished"] },
    { tag: "CASE", n: "A chain of generators", h: "How do you read a huge file in stages?", 
      p: ["Lines from a file, only the errors, only the time, in packets of 100: four small generators, each takes the previous one as its input. `lines = read(path)`, `errors = (l for l in lines if \"ERROR\" in l)`, `times = (l[:19] for l in errors)`, `for packet in chunked(times, 100)`. Until the loop at the end nothing happens at all. Then each line passes through the whole chain alone. In memory there is never more than one packet, whether the file has a megabyte or 100 gigabytes.",
          "Compared with functions that return lists the chain has three advantages: constant memory, the first result comes at once, and if the consumer stops, the rest is never read. The price: errors appear late, namely while reading, and not where the generator was created. And everything can be read once only. `yield from` passes on all values of another generator, for example `for path in paths: yield from read(path)`, several files as one stream."],
      c: ["key","Each stage takes the previous one. Nothing runs until somebody pulls at the end, then one line at a time."], on: ["gen"], o: {"mem":{"l":"A chain of generators","c":["file → filter → cut → packets","the consumer pulls","one packet in memory"],"hl":[2]}},
      f: [["gen","mem","good","the consumer pulls"]], note: "errors = (line for line in lines if \"ERROR\" in line)", m: ["file → filter → cut → packets","the consumer pulls","one packet in memory"] },
    { tag: "TRADE-OFF", n: "Which form?", h: "Decorator, context manager, class or library?", 
      p: ["A decorator surrounds a whole function, always. If only a part of it is to be surrounded, a `with` block fits better: `with timed(\"query\"):`. Whoever writes a context manager with `@contextmanager` gets both, since it can also be used as a decorator. If the wrapper needs a lot of state and additional methods, such as `cache_clear()`, a class with `__call__` is clearer than functions with attributes. But for methods it needs `__get__` too, which is why functions are mostly simpler.",
          "For production there are finished ones: `functools.cache`, `lru_cache`, `cached_property`, and for retry the package `tenacity` with all kinds of waiting. Say this, and say at the same time what you check there: which exceptions, how many attempts, how long altogether. For `async def` functions your decorator must be async itself, `async def wrapper` with `await func(...)`, otherwise it measures only the creation of the coroutine and catches no error of it."],
      c: ["key","Whole function: decorator. A part: `with`. Much state: a class. In production: `functools`, `tenacity`."], on: ["state"], o: {"mem":{"l":"Which form?","c":["@timed on an async def","the wrapper gets only the coroutine","measures nothing: write async def wrapper"],"hl":[2]}},
      f: [["state","mem","good","the wrapper gets only the coroutine"]], note: "async def wrapper(*args, **kwargs): return await func(*args, **kwargs)", m: ["@timed on an async def","the wrapper gets only the coroutine","measures nothing: write async def wrapper"] },
    { tag: "INTERVIEW", n: "On demand", h: "How do you write it in five minutes?", 
      p: ["Begin with the usage, as with classes: `@retry(times=3, on=ConnectionError)` above `def fetch(city)`. Then the skeleton, always the same, with `wraps` and `return`. Only then the content. If you get stuck with the levels, first write the version without arguments and then put the outer level around it. For generators the first question is: “Any iterable or only lists?” And the second: “What about the rest, and with n = 0?”",
          "Test it aloud with a small fake: a function that fails twice and then works. `answers = iter([ConnectionError, ConnectionError, \"sun\"])`. Show three cases: success after errors, giving up with the original error, and an error that must not be repeated. For a generator show that it is lazy: `next(chunked(count(), 3))` must return at once. If this call hangs, somewhere a `list(...)` stands around the input."],
      c: ["key","Usage, skeleton with `wraps` and `return`, content, then a test with a function that fails twice."], on: ["func"], o: {"mem":{"l":"On demand","c":["next(chunked(count(), 3))","returns at once","[0, 1, 2]: lazy"],"hl":[2]}},
      f: [["func","mem","good","returns at once"]], note: "assert fetch.__name__ == \"fetch\"      # wraps not forgotten", m: ["next(chunked(count(), 3))","returns at once","[0, 1, 2]: lazy"] },
    { tag: "RECAP", n: "The service holds", h: "What do you keep?", 
      p: ["The weather function is three lines long again, and above it stand `@memoize` and `@retry(times=3)`. Decorator: a function that takes a function and returns a wrapper, with arguments one level more. Retry: return, raise, wait. Memoize: a dict, `in`, hashable arguments. Generator: `yield` stops and remembers, the caller determines the pace. Chunked: one iterator, `islice` until it is empty. Endless: `while True` with `yield`, cut with `islice` or `takewhile`.",
          "The common idea is memory without a class: in the closure or in the stopped frame. The common error is the wrong place: a counter in the wrapper in place of outside, a `list` around an endless stream, an `except` that catches too much. The next lesson adds what all of this has left out: several threads at once. There even the counter in the closure needs a lock."],
      c: ["key","Closure and stopped frame are memory. Look at which level a variable stands."], on: ["state"], o: {"mem":{"l":"The service holds","c":["retry, memoize, chunked, endless","ten lines each","from memory"],"hl":[2]}},
      f: [["state","mem","good","ten lines each"]], note: "wraps, nonlocal, islice, takewhile, yield from", m: ["retry, memoize, chunked, endless","ten lines each","from memory"],
      table: [["Task","Core","Trap"],["decorator","`f = d(f)`","`return`, `wraps`"],["retry","`return` in `try`, `raise` at the end","catches everything"],["memoize","`if key in cache`","lists, grows for ever"],["chunked","`iter`, `islice`","list without `iter`, n = 0"],["endless","`while True: yield`","`if` in place of `takewhile`"]] },
  ],
  code: { title: 'PYTHON', name: "shaky_service.py", src: `import random
import time
from functools import wraps

def retry(times=3, on=(ConnectionError, TimeoutError), delay=0.1, sleep=time.sleep):
    def decorator(func):
        @wraps(func)
        def wrapper(*args, **kwargs):
            for attempt in range(times):
                try:
                    return func(*args, **kwargs)
                except on:
                    if attempt == times - 1:
                        raise                                  # the original error
                    sleep(delay * 2 ** attempt * random.uniform(0.5, 1))
        return wrapper
    return decorator

def memoize(func):
    cache = {}
    @wraps(func)
    def wrapper(*args, **kwargs):
        key = args, tuple(sorted(kwargs.items()))
        if key not in cache:                                   # not: if not cache.get(key)
            cache[key] = func(*args, **kwargs)
        return cache[key]
    wrapper.cache = cache
    return wrapper

waits = []
answers = iter([ConnectionError("down"), TimeoutError("slow"), "sun"])

@memoize
@retry(times=3, sleep=waits.append)
def fetch(city):
    """Ask the weather service."""
    answer = next(answers)
    if isinstance(answer, Exception):
        raise answer
    return f"{city}: {answer}"

print(fetch("Rome"), "|", fetch("Rome"), "|", len(waits), "pauses, growing:", waits[1] > waits[0] / 2)
print(fetch.__name__, fetch.__doc__, list(fetch.cache))

@retry(times=2, sleep=waits.append)
def always_down():
    raise ConnectionError("still down")

@retry(times=5, sleep=waits.append)
def typo():
    calls.append(1)
    return 1 / 0

calls = []
for f in (always_down, typo):
    try:
        f()
    except Exception as e:
        print(f"{f.__name__}: {type(e).__name__}: {e}")
print("the typing error was tried", len(calls), "time")

@memoize
def fib(n):
    return n if n < 2 else fib(n - 1) + fib(n - 2)
print(fib(80), len(fib.cache))`, out: `Rome: sun | Rome: sun | 2 pauses, growing: True
fetch Ask the weather service. [(('Rome',), ())]
always_down: ConnectionError: still down
typo: ZeroDivisionError: division by zero
the typing error was tried 1 time
23416728348467685 81
` },
  codes: [{ title: 'PYTHON', name: "streams.py", src: `from collections import deque
from functools import wraps
from itertools import count, islice, takewhile

def chunked(items, n):
    if n < 1:
        raise ValueError("n must be at least 1")
    def chunks():
        it = iter(items)                          # one iterator for all chunks
        while chunk := list(islice(it, n)):
            yield chunk
    return chunks()                               # so the ValueError comes at once

def fibonacci():
    a, b = 0, 1
    while True:
        yield a
        a, b = b, a + b

print(list(chunked("abcdefg", 3)), next(chunked(count(), 3)))
print(list(islice(fibonacci(), 10)), list(takewhile(lambda x: x < 20, fibonacci())))
try:
    chunked([1], 0)
except ValueError as e:
    print("at once:", e)

log = []
def read(lines):
    for line in lines:
        log.append(f"read {line}")
        yield line

lines = read(["ok 1", "ERROR 2", "ERROR 3", "ok 4", "ERROR 5"])
errors = (line for line in lines if "ERROR" in line)
numbers = (int(line.split()[1]) for line in errors)
print("nothing read yet:", log)
print(next(chunked(numbers, 2)), "after", len(log), "of 5 lines")

def announce(name):
    print("decorate", name, end="; ")
    def decorator(func):
        @wraps(func)
        def wrapper(*args):
            print(name, "before", end="; ")
            result = func(*args)
            print(name, "after", end="; ")
            return result
        return wrapper
    return decorator

@announce("a")
@announce("b")
def f(x):
    print("f", end="; ")
    return x + 1

print()
print("result", f(1))

def limited(n, per, clock, sleep):
    def decorator(func):
        times = deque(maxlen=n)                   # shared by all calls
        @wraps(func)
        def wrapper(*args, **kwargs):
            if len(times) == n and (rest := times[0] + per - clock()) > 0:
                sleep(rest)
            times.append(clock())
            return func(*args, **kwargs)
        return wrapper
    return decorator

now = [0.0]                                       # a clock for the test, nobody waits
def pause(seconds):
    now[0] += seconds

@limited(3, per=1, clock=lambda: now[0], sleep=pause)
def ask(i):
    return i, round(now[0], 1)

print([ask(i) for i in range(7)])`, out: `[['a', 'b', 'c'], ['d', 'e', 'f'], ['g']] [0, 1, 2]
[0, 1, 1, 2, 3, 5, 8, 13, 21, 34] [0, 1, 1, 2, 3, 5, 8, 13]
at once: n must be at least 1
nothing read yet: []
[2, 3] after 3 of 5 lines
decorate a; decorate b; 
a before; b before; f; b after; a after; result 2
[(0, 0.0), (1, 0.0), (2, 0.0), (3, 1.0), (4, 1.0), (5, 1.0), (6, 2.0)]
` }],
  quiz: [["What does `@retry(3)` above `def f` mean?",["f = retry(f, 3)","f = retry(3)(f)","f = retry(f(3))"],1,"retry(3) returns the decorator, which then gets the function."],["Why `if key in cache` and not `if cache.get(key)`?",["It is shorter","get raises a KeyError","Stored results such as 0 or None would be calculated again"],2,"They are false, although they are there."],["`[x for x in fibonacci() if x < 100]`",["never ends","gives all numbers below 100","raises StopIteration"],0,"The filter goes on asking for ever. takewhile stops at the first one that is too large."]],
  cheat: ["`@d` means `f = d(f)`; `@d(x)` means `f = d(x)(f)`; always `@wraps(func)` and `return`.","Applied from below, run from above; decorator code runs once at import.","Retry: `return` in `try`; last attempt `raise`; only certain exceptions; pause × 2 plus chance.","Memoize: `if key in cache`; pure function, hashable arguments, limited size.","State: one level outside the wrapper, with `nonlocal`.","Chunked: `it = iter(items)`; `while chunk := list(islice(it, n)): yield chunk`.","Endless: `while True: yield`; cut with `islice`, `takewhile`, never with `if`.","Chains of generators: constant memory, one pass, errors appear late."],
}),
/* == end coding-decorators-generators == */
/* == coding-concurrency == */
'coding-concurrency': lesson({
  min: 34,
  learn: ["Make threads run in a fixed order with `Event` and `Semaphore`","Let two threads take turns with a `Condition`","Build a bounded queue by hand and explain the `while`","Write a crawler with a fixed number of workers and a rate limit","Do the same with asyncio","Test concurrent code without hoping for luck"],
  met: ["Input", "Operation", "Result"],
  boxes: [["thr","Threads","layers","any order"],["sig","Signal","bolt","Event, Condition"],["lock","Lock","lock","one at a time"],["out","Result","check","the same each time"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "Three threads, one order", h: "What is asked in the concurrency round?", 
      p: ["Three threads each print one word: “first”, “second”, “third”. They start in any order, but the output must always be right. Two threads print the numbers from 1 to 10 in turn, one the odd, the other the even. A crawler loads many pages, but at most four at the same time and three per second. These are the standard questions. They need little code, but every line of it must be justified.",
          "Interviewers do not look for speed here, but for three things. Do you know which tool says what: `Lock` for “one at a time”, `Event` for “it has happened”, `Semaphore` for “n places”, `Condition` for “wait until this is true”? Do you see where a wrong order can happen? And can you show that your solution is right, instead of saying “it worked on my machine”? A `sleep` as the solution loses at once, because it only makes the error rarer."],
      c: ["key","Name the tool by what it says: Lock, Event, Semaphore, Condition. Never put things in order with `sleep`."], on: ["thr"], o: {"mem":{"l":"Three threads, one order","c":["threads start in any order","wait for a signal, not for time","the output is always the same"],"hl":[2]}},
      f: [["thr","mem","good","wait for a signal, not for time"]], note: "time.sleep(0.1)      # no solution, it only hides the error", m: ["threads start in any order","wait for a signal, not for time","the output is always the same"] },
    { tag: "SOLUTION", n: "Print in order", h: "How does “second” wait for “first”?", 
      p: ["Two events: `first_done` and `second_done`. The first thread prints and then calls `first_done.set()`. The second begins with `first_done.wait()`, prints and sets the second event. The third waits for that. It does not matter who starts first: whoever comes too early waits, and whoever comes too late finds the event already set, for an `Event` stays set. That is the difference from a `Condition`, whose `notify` is lost if nobody is waiting at that moment.",
          "The follow-up is “for n threads”. Then a list of events, thread i waits for event i and sets event i + 1. Or a counter with a condition: `cond.wait_for(lambda: turn == i)`. And the honest question back is: “If everything runs in order, why threads?” In this case nothing is gained. In real programs only one part must be in order, for example writing the results, while loading them runs at the same time. If you say this, you have understood the task better than it was asked."],
      c: ["key","One `Event` for each “has happened”. It stays set, so the order of starting does not matter."], on: ["sig"], o: {"mem":{"l":"Print in order","c":["started as third, second, first","each waits for its event","first second third"],"hl":[2]}},
      f: [["sig","mem","good","each waits for its event"]], note: "first_done.wait(); print(\"second\"); second_done.set()", m: ["started as third, second, first","each waits for its event","first second third"] },
    { tag: "SOLUTION", n: "Odd and even", h: "How do two threads take turns?", 
      p: ["Each thread must wait until it is its turn, print, and give the turn to the other. With two semaphores this is the shortest: `odd = Semaphore(1)`, `even = Semaphore(0)`. The odd thread calls `odd.acquire()`, prints, and then `even.release()`. The even thread does it the other way round. The numbers 1 and 0 say who begins. The permission passes back and forth like a ball, there is only one of it, so never do both run at the same time.",
          "The end is where it goes wrong. If the odd one stops after 9 and the even one still waits for a 10, it hangs for ever. So count before: each thread has its own `range(1, n + 1, 2)` and `range(2, n + 1, 2)`, and waits exactly as often as the other releases. Test with an odd and an even n, and with n = 1, where the second thread has nothing to do at all. With more than two threads take n semaphores in a circle, the last one releases the first."],
      c: ["key","One permission that passes back and forth. Start values 1 and 0 decide who begins."], on: ["sig"], o: {"mem":{"l":"Odd and even","c":["odd 1, even 0","odd prints 1, releases even","1 2 3 4 5 …"],"hl":[2]}},
      f: [["sig","mem","good","odd prints 1, releases even"]], note: "odd.acquire(); print(i); even.release()", m: ["odd 1, even 0","odd prints 1, releases even","1 2 3 4 5 …"] },
    { tag: "CONCEPT", n: "Condition", h: "Why while and not if?", 
      p: ["A `Condition` is a lock with a waiting room. `with cond:` takes the lock. `cond.wait()` gives the lock back, sleeps, and takes it again before going on. `notify()` wakes one, `notify_all()` wakes everybody. The point is the check: `while not ready: cond.wait()`. With `if` it would be wrong, for between waking up and getting the lock another thread may have come and taken what you wanted. So check again after waking up. `cond.wait_for(lambda: ready)` does the loop for you.",
          "The odd/even task with a condition: a shared variable `turn`, both wait until it is their turn, print, change `turn` and call `notify_all()`. This is longer than two semaphores but works for any rule, for example three threads or “twice you, once me”. And why `notify_all`? With a single `notify` you might wake somebody whose turn it is not. He goes back to sleep, nobody wakes the right one, and everything stands still."],
      c: ["warn","`if` in place of `while` before `wait()`: somebody else may be faster after waking up. Always check again."], on: ["lock"], o: {"mem":{"l":"Condition","c":["two are woken, one element is there","the first takes it, the second checks again","waits on"],"hl":[2]}},
      f: [["lock","mem","good","the first takes it, the second checks again"]], note: "with cond: cond.wait_for(lambda: turn == me); ...; cond.notify_all()", m: ["two are woken, one element is there","the first takes it, the second checks again","waits on"] },
    { tag: "SOLUTION", n: "A bounded queue", h: "How do you write put and get by hand?", 
      p: ["“Write a queue with a maximum size. `put` waits if it is full, `get` waits if it is empty.” Inside a `deque`, a lock, and two conditions over the same lock: `not_full` and `not_empty`. `put`: with the lock wait until there is space, append, `not_empty.notify()`. `get`: wait until something is there, take it, `not_full.notify()`. Two conditions make sure that a signal reaches the right side, so a single `notify` is enough here.",
          "In real code `queue.Queue(maxsize=n)` does this, with `timeout` and `task_done`. By hand you show that you understand it. Follow-ups: “What if the consumers are to stop?” One sentinel per consumer, or `queue.shutdown()` since 3.13. “What if the producer is faster?” Then it waits in `put`, and that is the sense of the limit: the memory does not grow, and the brake acts backwards. This is called backpressure, and the word is worth a point."],
      c: ["key","One lock, two conditions: `not_full` and `not_empty`. A full queue slows the producer down."], on: ["lock"], o: {"mem":{"l":"A bounded queue","c":["maxsize 2, third put","waits on not_full until a get comes","never more than 2 in it"],"hl":[2]}},
      f: [["lock","mem","good","waits on not_full until a get comes"]], note: "not_full = Condition(lock); not_empty = Condition(lock)", m: ["maxsize 2, third put","waits on not_full until a get comes","never more than 2 in it"] },
    { tag: "PROBLEM", n: "The lost update", h: "Where can the threads get into each other’s way?", 
      p: ["`count += 1` consists of reading, adding and writing. Between reading and writing another thread can get its turn, and one update is lost. The GIL does not prevent this, it only makes sure that one bytecode instruction runs at a time. In newer versions a simple loop often gives the right result by luck, since the change happens only at certain places. “I tried it, it was right” is therefore no argument, and in the free-threaded build it fails quickly.",
          "The same pattern is hidden in `if key not in cache: cache[key] = load(key)`: two threads both see nothing and both load. And in `if queue: queue.pop()`. The name is check-then-act: the check is out of date when acting. The cure is always a lock around *both* together. But do not load inside this lock, or everybody waits for one slow page. For a crawler mark the address as seen under the lock, then load outside."],
      c: ["warn","Checking and acting belong under the same lock. “It was right when I tried” proves nothing."], bad: ["lock"], o: {"mem":{"l":"The lost update","c":["two threads: url not in seen?","both say no, both load","twice, unless the lock surrounds both"],"hl":[2]}},
      f: [["lock","mem","bad","both say no, both load"]], note: "with lock: new = url not in seen; seen.add(url)", m: ["two threads: url not in seen?","both say no, both load","twice, unless the lock surrounds both"] },
    { tag: "SOLUTION", n: "The crawler with workers", h: "How do you load many pages, four at a time?", 
      p: ["Begin with the finished tool: `with ThreadPoolExecutor(max_workers=4) as pool: results = pool.map(load, urls)`. Four threads, the results come in the order of the input, and the `with` waits for the end. For loading pages threads are right, because they mostly wait, and while waiting the GIL is free. If single pages may fail, take `submit` and `as_completed`, and call `future.result()` in a `try`. Otherwise one error stops the whole loop.",
          "A crawler also finds new addresses while working. Then the main thread keeps the set of seen ones and hands out the work: as long as futures are running, `wait(running, return_when=FIRST_COMPLETED)`, for each finished one look at its links and submit what is new. Since only the main thread touches `seen`, it needs no lock at all. That is the most elegant answer to the last step: do not share, so nothing has to be protected. Do not forget the limits, depth and number of pages."],
      c: ["key","`ThreadPoolExecutor`: `map` keeps the order. If only the main thread knows `seen`, no lock is needed."], on: ["thr"], o: {"mem":{"l":"The crawler with workers","c":["6 pages, 4 workers","wait(FIRST_COMPLETED), submit new links","each page once"],"hl":[2]}},
      f: [["thr","mem","good","wait(FIRST_COMPLETED), submit new links"]], note: "done, running = wait(running, return_when=FIRST_COMPLETED)", m: ["6 pages, 4 workers","wait(FIRST_COMPLETED), submit new links","each page once"] },
    { tag: "SOLUTION", n: "The rate limit", h: "Four at once, but only three per second?", 
      p: ["Those are two different limits, and many mix them up. “At most four at the same time” is a semaphore or the size of the pool: it limits how many are running. “At most three per second” is about starting: if each page takes 0.1 seconds, four workers would do 40 a second. For this you need the brake from the last lesson, with a lock. Whoever wants to start fetches the next free time under the lock and then waits *outside* of it.",
          "The simplest form is even spacing: `slot = max(now, next_free); next_free = slot + 1 / rate`, then `sleep(slot - now)`. Two lines under the lock, each caller gets a time of its own, and nobody blocks the others while sleeping. A token bucket allows short bursts as well: tokens grow with time up to a maximum, each call takes one. And mention that a real crawler limits per host, reads robots.txt, and slows down with a 429 response."],
      c: ["key","At the same time: semaphore. Per second: hand out start times under the lock, sleep outside."], on: ["lock"], o: {"mem":{"l":"The rate limit","c":["rate 10 per second, three callers at once","slots 0.0, 0.1, 0.2","spread evenly"],"hl":[2]}},
      f: [["lock","mem","good","slots 0.0, 0.1, 0.2"]], note: "with lock: slot = max(now, next_free); next_free = slot + 1 / rate", m: ["rate 10 per second, three callers at once","slots 0.0, 0.1, 0.2","spread evenly"] },
    { tag: "SOLUTION", n: "With asyncio", h: "What does it look like without threads?", 
      p: ["In asyncio one thread does everything, and each `await` is a place where another task may take over. `async with semaphore:` limits how many run at the same time, `asyncio.gather(*tasks)` collects the results in the order of the input. For 5,000 connections this is the better choice, since a task costs a few kilobytes and a thread much more. `asyncio.TaskGroup` (3.11) also makes sure that if one fails, the others are cancelled, and nobody is forgotten.",
          "Between two `await` nobody can interrupt. So `count += 1` is safe here, and `if url not in seen: seen.add(url)` too. But as soon as an `await` stands between check and act, the old problem is back. And one blocking call, `time.sleep` or `requests.get`, stops all tasks, for there is only one thread. Print in order works in the same way as with threads, with `asyncio.Event`. Say which one you would take: many connections and async libraries: asyncio, otherwise the pool."],
      c: ["key","Only at `await` can somebody else take over. A blocking call stops everybody."], on: ["thr"], o: {"mem":{"l":"With asyncio","c":["6 pages, Semaphore(2)","gather","the order of the input, at most 2 at once"],"hl":[2]}},
      f: [["thr","mem","good","gather"]], note: "async with limit: return await load(url)", m: ["6 pages, Semaphore(2)","gather","the order of the input, at most 2 at once"] },
    { tag: "CASE", n: "Deadlock on the whiteboard", h: "Why does nothing move any more?", 
      p: ["“Five philosophers sit round a table, between each two lies one fork, and each needs two.” If all take the left one first, all wait for the right one for ever. A deadlock needs four things at once: exclusive use, holding while waiting, nobody can take anything away, and a circle. Break one of them. The simplest is the circle: number the forks, everybody takes the smaller number first. Then the last one reaches for fork 0 first, and the circle is broken.",
          "Other ways: at most four at the table, a `Semaphore(4)`, or try with `acquire(timeout=1)` and put everything back if it does not work. In programs the forks are two accounts, two tables, two files. A second classic is the lock that you take twice in the same thread: a method that holds the lock calls another one that wants it as well. A `Lock` hangs there, an `RLock` allows it. Better are inner methods without a lock and outer ones with it."],
      c: ["key","Always take several locks in the same order. That breaks the circle."], on: ["lock"], o: {"mem":{"l":"Deadlock on the whiteboard","c":["philosopher 4 needs forks 4 and 0","takes 0 first","somebody always gets both"],"hl":[2]}},
      f: [["lock","mem","good","takes 0 first"]], note: "first, second = sorted((left, right)); with forks[first], forks[second]: eat()", m: ["philosopher 4 needs forks 4 and 0","takes 0 first","somebody always gets both"] },
    { tag: "TRADE-OFF", n: "Threads, processes or asyncio?", h: "Which one do you choose, and why?", 
      p: ["Ask what the program waits for. For the network or the disk: threads or asyncio, since the GIL is free while waiting. For the processor: threads bring nothing in the normal build, there you need `ProcessPoolExecutor`, or NumPy, which releases the GIL itself. The free-threaded build (officially supported since 3.14, but a build of its own) lets threads calculate at the same time. Then every place where a lock was missing shows itself.",
          "Between threads and asyncio the libraries decide. If the client is synchronous, take threads, up to perhaps a hundred. For thousands of connections with an async client asyncio. Mixed: `await asyncio.to_thread(f)` for single blocking calls. And the first question remains whether you need any of it. A loop that is finished in two seconds needs no pool. Measure first, and count the errors that concurrency brings with it as part of the price."],
      c: ["key","Waiting: threads or asyncio. Calculating: processes. Thousands of connections: asyncio."], on: ["thr"], o: {"mem":{"l":"Threads, processes or asyncio?","c":["200 pages, synchronous client","mostly waiting","ThreadPoolExecutor"],"hl":[2]}},
      f: [["thr","mem","good","mostly waiting"]], note: "ProcessPoolExecutor()      # for calculating: one process per core", m: ["200 pages, synchronous client","mostly waiting","ThreadPoolExecutor"],
      table: [["Task","Tool","Why"],["50 web pages, synchronous client","thread pool","waits, simple"],["5,000 connections","asyncio","a task is cheap"],["resize 1,000 pictures","process pool","uses all cores"],["write one log file","`queue.Queue` + one thread","one owner, no lock"]] },
    { tag: "INTERVIEW", n: "Prove it", h: "How do you show that it is right?", 
      p: ["Not by trying, but with an argument: “This variable is changed only under this lock. The second thread cannot print before the event is set, and it is set only after the first has printed.” Then the end: “Does everybody get woken? Who releases the last one?” Go through three orders by hand: normal, the second starts first, and the change takes place in the worst position, between check and act. Whoever finds the worst position himself has won.",
          "For tests force the bad order instead of hoping for it. Start the threads in the wrong order. Use a `Barrier` so that all arrive at the critical place at the same time. Give each `join` a timeout and check afterwards that nobody is alive, or a deadlock hangs the test for ever. Collect the output in a list in place of printing. And repeat the test, since a single green run says little. Such a test is short, and hardly any candidate writes it."],
      c: ["key","Argue who may change what and when. In tests force the worst order with `Barrier`, `join(timeout)`."], on: ["out"], o: {"mem":{"l":"Prove it","c":["start third, second, first","join(timeout=5), is_alive() is False","result compared with the list"],"hl":[2]}},
      f: [["out","mem","good","join(timeout=5), is_alive() is False"]], note: "t.join(timeout=5); assert not t.is_alive()", m: ["start third, second, first","join(timeout=5), is_alive() is False","result compared with the list"] },
    { tag: "RECAP", n: "Four tools", h: "What do you keep?", 
      p: ["`Event`: something has happened, and it stays so. `Semaphore`: n places, or a permission that is passed on. `Condition`: wait until a sentence is true, checked with `while`. `Lock`: check and act without anybody in between. With these four you can solve print in order, odd and even, the bounded queue and the crawler. In real code there are `ThreadPoolExecutor`, `queue.Queue` and `asyncio`, which contain all of this already.",
          "The best answer is often to share less: one owner of the data, the others send messages. A queue in front of a single thread that writes needs no lock, a main thread that alone knows the seen addresses does not either. After this the module has one lesson left, and it goes back to one thread: log files, the most frequent words, a file larger than the memory, and a report as CSV."],
      c: ["key","Signal, place, condition, lock. And better still: do not share."], on: ["out"], o: {"mem":{"l":"Four tools","c":["a new task","what must wait for what?","then the tool names itself"],"hl":[2]}},
      f: [["out","mem","good","what must wait for what?"]], note: "Event, Semaphore, Condition, Lock, queue.Queue", m: ["a new task","what must wait for what?","then the tool names itself"],
      table: [["Task","Tool","Trap"],["print in order","`Event`","`sleep` in place of a signal"],["taking turns","two semaphores","the last one waits for ever"],["bounded queue","two conditions","`if` in place of `while`"],["n at the same time","pool, `Semaphore`","mixed up with a rate"],["n per second","time slots under a lock","sleeping inside the lock"],["two locks","fixed order","the circle"]] },
  ],
  code: { title: 'PYTHON', name: "in_order.py", local: "starts threads", src: `from collections import deque
from threading import Condition, Event, Lock, Semaphore, Thread

def run(*jobs):
    threads = [Thread(target=job, daemon=True) for job in jobs]
    for t in threads:
        t.start()
    for t in threads:
        t.join(timeout=5)
    assert not any(t.is_alive() for t in threads), "deadlock"

out, first_done, second_done = [], Event(), Event()

def first():
    out.append("first")
    first_done.set()

def second():
    first_done.wait()
    out.append("second")
    second_done.set()

def third():
    second_done.wait()
    out.append("third")

run(third, second, first)                       # started in the wrong order
print(*out)

def odd_even(n):
    out, odd, even = [], Semaphore(1), Semaphore(0)
    def worker(numbers, mine, other):
        for i in numbers:
            mine.acquire()
            out.append(i)
            other.release()
    run(lambda: worker(range(2, n + 1, 2), even, odd), lambda: worker(range(1, n + 1, 2), odd, even))
    return out

print(odd_even(10), odd_even(3), odd_even(1))

class BoundedQueue:
    def __init__(self, size):
        self._items, self._size, lock = deque(), size, Lock()
        self._not_full, self._not_empty = Condition(lock), Condition(lock)
        self.largest = 0

    def put(self, x):
        with self._not_full:
            while len(self._items) >= self._size:    # while, not if
                self._not_full.wait()
            self._items.append(x)
            self.largest = max(self.largest, len(self._items))
            self._not_empty.notify()

    def get(self):
        with self._not_empty:
            while not self._items:
                self._not_empty.wait()
            x = self._items.popleft()
            self._not_full.notify()
            return x

q, got = BoundedQueue(2), []

def producer():
    for i in range(50):
        q.put(i)
    q.put(None)                                 # sentinel: the end

def consumer():
    while (x := q.get()) is not None:
        got.append(x)

run(consumer, producer)
print(got == list(range(50)), "never more than", q.largest, "of 2")`, out: `first second third
[1, 2, 3, 4, 5, 6, 7, 8, 9, 10] [1, 2, 3] [1]
True never more than 2 of 2
` },
  codes: [{ title: 'PYTHON', name: "crawler.py", local: "starts threads", src: `import asyncio
import time
from concurrent.futures import FIRST_COMPLETED, ThreadPoolExecutor, wait
from threading import Lock

LINKS = {"/": ["/a", "/b"], "/a": ["/b", "/c"], "/b": ["/"], "/c": ["/d", "/a"], "/d": []}

class Rate:
    """Hands out start times. Only this is under the lock, not the waiting."""
    def __init__(self, per_second):
        self._gap, self._next, self._lock = 1 / per_second, 0.0, Lock()

    def wait(self):
        with self._lock:
            now = time.monotonic()
            slot = max(now, self._next)
            self._next = slot + self._gap
        time.sleep(slot - now)
        return slot

def crawl(start, load, workers=4):
    seen, order = {start}, []                   # only the main thread uses them: no lock
    with ThreadPoolExecutor(workers) as pool:
        running = {pool.submit(load, start): start}
        while running:
            done, _ = wait(running, return_when=FIRST_COMPLETED)
            for future in done:
                order.append(running.pop(future))
                for url in future.result():
                    if url not in seen:
                        seen.add(url)
                        running[pool.submit(load, url)] = url
    return order

rate, starts = Rate(per_second=50), []

def load(url):
    starts.append(rate.wait())
    return LINKS[url]

pages = crawl("/", load)
print(sorted(pages), "each page once:", len(pages) == len(set(pages)))
starts.sort()
print("start times 0.02 s apart:", all(b - a > 0.019 for a, b in zip(starts, starts[1:])))

active = most = 0

async def load_async(url, limit):
    global active, most
    async with limit:
        active += 1                             # safe: no await in between
        most = max(most, active)
        await asyncio.sleep(0.01)
        active -= 1
        return url.upper()

async def main():
    limit = asyncio.Semaphore(2)
    return await asyncio.gather(*(load_async(u, limit) for u in ["a", "b", "c", "d", "e"]))

print(asyncio.run(main()), "at most", most, "at once")`, out: `['/', '/a', '/b', '/c', '/d'] each page once: True
start times 0.02 s apart: True
['A', 'B', 'C', 'D', 'E'] at most 2 at once
` }],
  quiz: [["Which tool says “it has happened, and that stays so”?",["Lock","Event","Condition"],1,"A late thread finds the event already set. The notify of a condition would be lost."],["Why `while not ready: cond.wait()` and not `if`?",["while is faster","if is not allowed with a lock","After waking up another thread may have been quicker"],2,"So the condition has to be checked again. wait_for does it for you."],["“At most 3 requests per second”: what does a Semaphore(3) do?",["Something else: it limits how many run at the same time","Exactly this","Nothing at all"],0,"If each request takes 0.1 s, 30 per second would be started. A rate needs start times."]],
  cheat: ["`Event`: has happened, stays set. `Semaphore(n)`: n places. `Condition`: wait until true. `Lock`: one at a time.","Print in order: one event per step; never `sleep`.","Odd/even: `Semaphore(1)` and `Semaphore(0)`, each releases the other.","`with cond: while not ok: cond.wait()`, or `cond.wait_for(…)`.","Bounded queue: one lock, `not_full`, `not_empty`; real code: `queue.Queue(maxsize)`.","Check and act under the same lock; slow work outside.","At the same time: pool or semaphore. Per second: start times under a lock, sleep outside.","Test: wrong starting order, `Barrier`, `join(timeout)`, `is_alive()`."],
}),
/* == end coding-concurrency == */
/* == coding-files-data == */
'coding-files-data': lesson({
  min: 30,
  learn: ["Read a log line by line and count what matters","Parse lines so that a broken one does not stop everything","Find the top words with `Counter.most_common`","Work with a file larger than the memory","Write a CSV report with the `csv` module, not with `split`","Write results safely and test without real files"],
  met: ["Input", "Operation", "Result"],
  boxes: [["file","File","layers","lines of text"],["parse","Parse","search","text to fields"],["agg","Collect","db","Counter, dict"],["rep","Report","check","CSV, top 10"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "The log at night", h: "What do you get in a practical task?", 
      p: ["“Here is the log file of a web server. Which ten addresses are asked for most often, how many errors per hour are there, and please give us the result as CSV.” Such a task often comes as homework or for solving together on the screen. It is not hard, but it is close to real work, and so much can be seen in it: how you open files, how you deal with broken lines, whether you think about size, and whether the program can be tested.",
          "The form is always the same, and you know it from the generators: read, parse, collect, write. Four small functions, each with one task. Whoever writes all this in one loop of forty lines gets the right numbers too, but cannot test any part of it alone. And ask first: “How large is the file? What does a line look like? What shall happen with lines that do not fit?” The answer to the first question decides whether you may read everything at once."],
      c: ["key","Read, parse, collect, write: four functions. Ask first about size, format and broken lines."], on: ["file"], o: {"mem":{"l":"The log at night","c":["access.log","read → parse → Counter","top 10 and errors per hour as CSV"],"hl":[2]}},
      f: [["file","mem","good","read → parse → Counter"]], note: "report(collect(parse(line) for line in open(path, encoding=\"utf-8\")))", m: ["access.log","read → parse → Counter","top 10 and errors per hour as CSV"] },
    { tag: "CONCEPT", n: "Line by line", h: "How do you read a file properly?", 
      p: ["`with open(path, encoding=\"utf-8\") as f: for line in f:` reads one line at a time, however large the file is, and closes it at the end, even if an error comes. `f.read()` and `f.readlines()` fetch everything into memory. For a settings file that is fine, for a log of 20 GB it is the end of the program. The encoding always belongs there: the default depended on the system for a long time and has been UTF-8 everywhere only since Python 3.15.",
          "Each line still has its `\\n` at the end, so `line.rstrip(\"\\n\")`, or `strip()` if spaces at the edges do not matter. An empty line is `\"\\n\"` and therefore true, only the end of the file gives `\"\"`. With `errors=\"replace\"` broken bytes do not stop the reading but become a replacement character. That is right for logs, but wrong for data that you write back. For `.gz` files `gzip.open(path, \"rt\")` gives the same loop."],
      c: ["key","`with open(path, encoding=\"utf-8\")` and a `for` over the file. Never `read()` for large files."], on: ["file"], o: {"mem":{"l":"Line by line","c":["20 GB log","for line in f","one line in memory"],"hl":[2]}},
      f: [["file","mem","good","for line in f"]], note: "with open(path, encoding=\"utf-8\", errors=\"replace\") as f: ...", m: ["20 GB log","for line in f","one line in memory"] },
    { tag: "SOLUTION", n: "Parse a line", h: "Split or a regular expression?", 
      p: ["`10:15:02 GET /tea 200 13` can be taken apart with `split()`: five fields, clear and fast. As soon as fields contain spaces or stand in quotation marks, a regular expression with names is better: `(?P<path>\\S+) (?P<status>\\d{3})`. Compile it once outside the loop, use `match` or `fullmatch`, and give back a small object, a `NamedTuple` or a dataclass, with real types: the status as an `int`, the time as a `datetime` if you calculate with it.",
          "What if a line does not fit? Never let the program die after three hours because of line 8,000,000. But never skip it silently either. The middle way: count what was skipped, keep the first few as an example, and say it at the end: “12 of 1,000,000 lines not readable”. If it is one in ten, the format is wrong and not the line, and then stopping is right. So `parse` returns None or raises a ValueError, and the caller decides."],
      c: ["key","`split` for simple lines, a compiled regex with names otherwise. Count broken lines, do not hide them."], on: ["parse"], o: {"mem":{"l":"Parse a line","c":["10:15:02 GET /tea 200 13","pattern.match","Entry(hour=10, path=\"/tea\", status=200, ms=13)"],"hl":[2]}},
      f: [["parse","mem","good","pattern.match"]], note: "m = LINE.match(line); return Entry(...) if m else None", m: ["10:15:02 GET /tea 200 13","pattern.match","Entry(hour=10, path=\"/tea\", status=200, ms=13)"] },
    { tag: "SOLUTION", n: "Top words", h: "Which words occur most often?", 
      p: ["“The ten most frequent words of a text.” `Counter(words).most_common(10)`. The interesting part is before it: what is a word? `text.split()` leaves “tea,” and “Tea” as words of their own. `re.findall(r\"\\w+\", text.lower())` is mostly right, but tears “don’t” apart, so perhaps `r\"[\\w’']+\"`. Say aloud which rule you take. For a file do not collect all the words, but update line by line: `counts.update(words(line))`.",
          "What does it cost? Counting O(n), and `most_common(k)` uses a heap for small k, O(m log k) with m different words. If several are equally frequent, the first one seen stands in front. If a fixed order is wanted, for example by the alphabet, sort yourself: `sorted(counts.items(), key=lambda t: (-t[1], t[0]))[:10]`. Without `Counter` it is a dict with `get`, that is the popular follow-up. The memory depends on the different words, not on the length of the text."],
      c: ["key","Clean first, then `Counter`, updated line by line. Equal counts: decide the order yourself."], on: ["agg"], o: {"mem":{"l":"Top words","c":["“Tea, tea and ham”","tea 2, and 1, ham 1","most_common(1) → tea"],"hl":[2]}},
      f: [["agg","mem","good","tea 2, and 1, ham 1"]], note: "counts.update(re.findall(r\"\\w+\", line.lower()))", m: ["“Tea, tea and ham”","tea 2, and 1, ham 1","most_common(1) → tea"] },
    { tag: "SOLUTION", n: "Per hour", h: "How do I collect several things in one pass?", 
      p: ["Errors per hour, requests per address, the slowest answer: three questions, one file. Do not read three times. One loop, several containers: `per_path[e.path] += 1`, `if e.status >= 500: errors[e.hour] += 1`, `slowest[e.path] = max(...)`. For averages remember sum and number, not all the values: two numbers per address instead of a million. In this way the memory stays small, however long the log becomes.",
          "It is different with the median or the 95th percentile. These cannot be calculated exactly from sum and number. Either keep the values, if there are few enough, or count in classes, a histogram with 0–10, 10–20 ms and so on, and give an approximate answer. This difference, what can be continued step by step and what cannot, is a favourite follow-up. Sum, number, minimum, maximum can. Averages of averages in contrast are wrong if the groups are of different size."],
      c: ["key","One pass, several counters. For an average store sum and number. A median needs all the values or classes."], on: ["agg"], o: {"mem":{"l":"Per hour","c":["13 ms, 27 ms, 20 ms","sum 60, number 3","average 20, without a list"],"hl":[2]}},
      f: [["agg","mem","good","sum 60, number 3"]], note: "total[path] += ms; number[path] += 1", m: ["13 ms, 27 ms, 20 ms","sum 60, number 3","average 20, without a list"] },
    { tag: "PROBLEM", n: "Larger than memory", h: "What if even the counters do not fit?", 
      p: ["A billion different addresses: even the dict becomes too large. First question: must it be exact? If not, take a sample or an approximate method. If yes, divide. Go through the file once and write each line to one of 100 small files, chosen by the hash of the key. Then the same key always lands in the same file. Count each small file alone, it fits into memory, and keep its ten best. The ten best of all are among these.",
          "Beware of the built-in `hash()` here: for strings it is different in each run of the program. Within one run that does not matter, but if several processes or machines divide the work, take `zlib.crc32` or `hashlib`. The other way is sorting: external merge sort, as in the last module, and then `groupby`, since equal keys stand together. And in between stands the simplest tool of all: a database, SQLite is included in Python. Often this is the best answer."],
      c: ["warn","Dividing by line number is wrong: a key would be spread over all parts. Divide by the hash of the key."], bad: ["agg"], o: {"mem":{"l":"Larger than memory","c":["key → crc32 % 100","each key in exactly one file","count each file alone"],"hl":[2]}},
      f: [["agg","mem","bad","each key in exactly one file"]], note: "part = zlib.crc32(key.encode()) % 100", m: ["key → crc32 % 100","each key in exactly one file","count each file alone"] },
    { tag: "SOLUTION", n: "Read CSV", h: "Why not line.split(\",\")?", 
      p: ["`\"Tea, green\",3.50` has two fields, but `split(\",\")` makes three of it. A field may contain commas, quotation marks and even line breaks. The `csv` module knows all these rules. `csv.DictReader(f)` takes the first line as the names and gives a dict per row: `row[\"price\"]`. This does not break if somebody adds a column in front. Open the file with `newline=\"\"`, so that the module can handle the line ends itself.",
          "Everything that comes out is text. `\"10\" < \"9\"` is true, so convert before you compare or add, and use `Decimal` for money. Files from Excel have two more surprises: an invisible mark at the beginning, so that the first column is called `\\ufeffname`, which `encoding=\"utf-8-sig\"` removes, and in many countries a semicolon as the separator, `delimiter=\";\"`. For analysing larger tables pandas is the normal tool. Say so, and ask whether it is allowed."],
      c: ["key","`csv.DictReader`, `newline=\"\"`, convert the text into numbers. Never `split(\",\")`."], on: ["parse"], o: {"mem":{"l":"Read CSV","c":["\"Tea, green\",3.50","split: 3 parts, csv: 2","name = Tea, green"],"hl":[2]}},
      f: [["parse","mem","good","split: 3 parts, csv: 2"]], note: "for row in csv.DictReader(f): total += Decimal(row[\"price\"])", m: ["\"Tea, green\",3.50","split: 3 parts, csv: 2","name = Tea, green"] },
    { tag: "SOLUTION", n: "Write the report", h: "How does a clean CSV come about?", 
      p: ["`csv.DictWriter(f, fieldnames=[...])`, then `writeheader()` and `writerows(rows)`. The module puts fields in quotation marks if that is necessary. `newline=\"\"` is important when writing too, or on Windows there is an empty line after each row. That is the best-known CSV question of all. A fixed order of the rows, sorted by a rule, makes two reports comparable, and a diff then shows real changes only.",
          "Write the function so that it takes an open file and not a path: `write_report(rows, out)`. Then `out` can be a real file, `sys.stdout` or `io.StringIO()` in a test. One thing to mention: if a field from outside begins with `=`, Excel takes it for a formula. For reports that contain texts of users put an apostrophe in front. This is called CSV injection, and hardly any candidate knows it."],
      c: ["key","`DictWriter`, `newline=\"\"`, fixed order. Pass an open file, not a path."], on: ["rep"], o: {"mem":{"l":"Write the report","c":["rows as dicts","writeheader, writerows","path,requests,errors …"],"hl":[2]}},
      f: [["rep","mem","good","writeheader, writerows"]], note: "w = csv.DictWriter(out, [\"path\", \"requests\"]); w.writeheader(); w.writerows(rows)", m: ["rows as dicts","writeheader, writerows","path,requests,errors …"] },
    { tag: "CASE", n: "Save safely", h: "What if the program dies while writing?", 
      p: ["`open(path, \"w\")` empties the file at once. If the program stops after half of it, the old report is gone and the new one incomplete. So write into a second file in the same folder and then rename it: `os.replace(tmp, path)`. The renaming happens in one step, and whoever reads sees either the old or the new version, never a half one. That is five lines, and it is the difference between a script and a program.",
          "For a job that runs every night two more things matter. It should be repeatable: if it is started twice, the same report comes out and not one with double numbers. So do not append, but calculate anew for a given day. And it should remember how far it has got, if it continues a growing log: the position from `f.tell()`, and next time `f.seek(position)`. But watch out: if the log has been exchanged for a new one, it is shorter than the position, and then you have to begin at 0."],
      c: ["key","Write next to it, then `os.replace`. Starting twice must give the same result."], on: ["rep"], o: {"mem":{"l":"Save safely","c":["report.csv.tmp complete","os.replace(tmp, path)","old or new, never half"],"hl":[2]}},
      f: [["rep","mem","good","os.replace(tmp, path)"]], note: "tmp = path.with_suffix(\".tmp\"); ...; os.replace(tmp, path)", m: ["report.csv.tmp complete","os.replace(tmp, path)","old or new, never half"] },
    { tag: "TRADE-OFF", n: "Script, SQL or pandas?", h: "Which tool would you really take?", 
      p: ["For one question to one log the shell is unbeatable: `grep`, `cut`, `sort | uniq -c`. If the question comes every day or needs rules, a small Python program is right, which has tests. If you have several questions to the same data, load it into SQLite once and ask with SQL: `GROUP BY` replaces your counters, and it also works for data larger than the memory. For tables that you want to look at and draw, pandas or Polars.",
          "In the interview begin with the standard library, because it always runs, and name the others with one sentence each. Do not optimise blindly: reading and parsing take most of the time, the counting hardly any. If it is too slow, first look with a profiler. Then a simpler `split` in place of the regex often helps, or several processes, each with its own file, whose Counters are added at the end. Counters can be added, that fits perfectly."],
      c: ["key","One question: shell. Every day: Python with tests. Many questions: SQL. Tables: pandas."], on: ["agg"], o: {"mem":{"l":"Script, SQL or pandas?","c":["24 files, one per hour","one process each, then sum of the Counters","uses all cores"],"hl":[2]}},
      f: [["agg","mem","good","one process each, then sum of the Counters"]], note: "total = sum(partial_counts, Counter())", m: ["24 files, one per hour","one process each, then sum of the Counters","uses all cores"] },
    { tag: "INTERVIEW", n: "Testable", h: "How do you show that it is right without a file?", 
      p: ["A function that takes an iterable of lines does not need a file. `analyse([\"10:15 …\", \"broken\"])` works with a list, with an open file and with a generator. That is the most important design decision of this task, and it costs nothing. Test: one normal line, one broken, one empty, no line at all. With no line there is no average, and dividing by 0 is the most frequent crash in such reports. For real files pytest has `tmp_path`.",
          "While presenting, begin with a small example of three lines and calculate the expected result by hand. Then write `parse` and test it at once, then `collect`, then the report. In this way something is running after five minutes. Finally say what you left out: time zones, rotated logs, other formats, very large files. Whoever knows the limits of their own solution leaves a better impression than somebody who claims there are none."],
      c: ["key","Functions take lines, not paths. Test normal, broken, empty and nothing at all."], on: ["rep"], o: {"mem":{"l":"Testable","c":["analyse([])","no requests","average None, no ZeroDivisionError"],"hl":[2]}},
      f: [["rep","mem","good","no requests"]], note: "average = total / number if number else None", m: ["analyse([])","no requests","average None, no ZeroDivisionError"] },
    { tag: "INTERVIEW", n: "In half an hour", h: "In which order do you write it?", 
      p: ["Do not begin with opening the file. Begin with three example lines as a list in the program, and write next to them which result you expect. Then `parse` for one line, and test it at once. Then `analyse` with a `Counter`, again tested with the list. Then the report. The real file comes last, since it only replaces the list, and that is a single line. In this way something works at every moment, even if the time runs out.",
          "Say while writing what you leave out for now: “Broken lines I only count, I will come back to that.” In homework there is more time, so what counts there is different: a short README with the command to start it, a handful of tests, and a sentence on the decisions and limits. Do not build more than was asked. A clean small solution that starts at the first attempt beats a large one with a framework around it."],
      c: ["key","Example lines as a list, `parse`, `analyse`, report, and only then the real file."], on: ["parse"], o: {"mem":{"l":"In half an hour","c":["three lines in a list","parse, analyse, report, each tested","the file is one line at the end"],"hl":[2]}},
      f: [["parse","mem","good","parse, analyse, report, each tested"]], note: "with open(path, encoding=\"utf-8\") as f: print(analyse(f))", m: ["three lines in a list","parse, analyse, report, each tested","the file is one line at the end"] },
    { tag: "RECAP", n: "The report is ready", h: "What do you keep?", 
      p: ["Read: `with`, encoding, line by line. Parse: `split` or regex, real types, count the broken ones. Collect: `Counter` and sums, one pass. Write: `csv` module, fixed order, first next to it and then rename. These four stages fit nearly every practical task, whether it is a log, a price list or a measurement. And each stage can be tested alone, because it takes lines or rows and not a path.",
          "With this the module is finished: strings, numbers, collections, one-liners, classes, decorators and generators, threads and files. The tasks are different, but the way remained the same: clarify, write the clear version, name the cost, test the borders, know the next step. Practise this aloud, with a clock, and with somebody who asks questions. Fifteen minutes a day bring more than a whole weekend of reading."],
      c: ["key","Read, parse, collect, write. Clarify, solve, cost, test: the same way every time."], on: ["rep"], o: {"mem":{"l":"The report is ready","c":["a new practical task","four small functions","each tested alone"],"hl":[2]}},
      f: [["rep","mem","good","four small functions"]], note: "read → parse → collect → write", m: ["a new practical task","four small functions","each tested alone"],
      table: [["Stage","Tool","Trap"],["read","`for line in f`","`read()`, no encoding"],["parse","`split`, regex","dies at a broken line"],["count","`Counter`, sum and number","averages of averages"],["too large","divide by the hash","`hash()` differs per run"],["CSV","`csv`, `newline=\"\"`","`split(\",\")`"],["save","`os.replace`","half a file"]] },
  ],
  code: { title: 'PYTHON', name: "log_report.py", src: `import csv
import io
import re
from collections import Counter
from typing import NamedTuple

class Entry(NamedTuple):
    hour: int
    path: str
    status: int
    ms: int

LINE = re.compile(r"(?P<hour>\\d\\d):\\d\\d:\\d\\d (?:GET|POST) (?P<path>\\S+) (?P<status>\\d{3}) (?P<ms>\\d+)$")

def parse(line):
    m = LINE.match(line.strip())
    return Entry(int(m["hour"]), m["path"], int(m["status"]), int(m["ms"])) if m else None

def analyse(lines):
    """Takes any iterable of lines: a file, a list, a generator."""
    requests, total_ms, errors, broken = Counter(), Counter(), Counter(), 0
    for line in lines:
        if not line.strip():
            continue
        entry = parse(line)
        if entry is None:
            broken += 1
            continue
        requests[entry.path] += 1
        total_ms[entry.path] += entry.ms
        errors[entry.hour] += entry.status >= 500
    rows = [{"path": p, "requests": n, "average_ms": round(total_ms[p] / n, 1)}
            for p, n in sorted(requests.items(), key=lambda t: (-t[1], t[0]))]
    return rows, +errors, broken                   # + drops the hours with 0

def write_report(rows, out):
    writer = csv.DictWriter(out, ["path", "requests", "average_ms"], lineterminator="\\n")
    writer.writeheader()
    writer.writerows(rows)

LOG = """10:15:02 GET /tea 200 13
10:15:09 GET /ham 500 40
10:59:59 GET /tea 200 27

this line is broken
11:00:01 POST /tea 503 20
11:00:02 GET /a,b 200 5
"""
rows, errors, broken = analyse(LOG.splitlines())
out = io.StringIO()
write_report(rows, out)
print(out.getvalue(), end="")
print("errors per hour:", dict(errors), "| not readable:", broken)
print("no lines at all:", analyse([]))`, out: `path,requests,average_ms
/tea,3,20.0
"/a,b",1,5.0
/ham,1,40.0
errors per hour: {10: 1, 11: 1} | not readable: 1
no lines at all: ([], Counter(), 0)
` },
  codes: [{ title: 'PYTHON', name: "words_and_files.py", src: `import csv
import io
import os
import re
import tempfile
import zlib
from collections import Counter
from pathlib import Path

def top_words(lines, k):
    counts = Counter()
    for line in lines:                             # one line in memory
        counts.update(re.findall(r"[\\w']+", line.lower()))
    return sorted(counts.items(), key=lambda t: (-t[1], t[0]))[:k]

text = ["Tea, tea and ham.", "Don't forget the tea and the ham!"]
print(top_words(text, 4))

def top_divided(keys, k, parts=4):
    """For keys that do not fit into one dict: the same key always lands in the same part."""
    with tempfile.TemporaryDirectory() as folder:
        files = [open(Path(folder, str(i)), "w+", encoding="utf-8") for i in range(parts)]
        for key in keys:
            print(key, file=files[zlib.crc32(key.encode()) % parts])
        best = []
        for f in files:
            f.seek(0)
            best += Counter(line.rstrip("\\n") for line in f).most_common(k)
            f.close()
    return sorted(best, key=lambda t: (-t[1], t[0]))[:k]

keys = [f"/p{i % 50 % 7}" for i in range(1000)]
print(top_divided(keys, 3), top_divided(keys, 3) == sorted(Counter(keys).items(), key=lambda t: (-t[1], t[0]))[:3])

data = 'name,price\\n"Tea, green",3.50\\nHam,12\\n'
print(data.splitlines()[1].split(","), next(csv.DictReader(io.StringIO(data))))
prices = [row["price"] for row in csv.DictReader(io.StringIO(data))]
print(max(prices), "is the largest text,", max(map(float, prices)), "the largest number")

def save(path, text):
    tmp = path.with_name(path.name + ".tmp")
    tmp.write_text(text, encoding="utf-8")
    os.replace(tmp, path)                          # old or new, never half

with tempfile.TemporaryDirectory() as folder:
    report = Path(folder, "report.csv")
    save(report, "old\\n")
    save(report, "new\\n")
    print(report.read_text(encoding="utf-8").strip(), os.listdir(folder))

parts = [Counter(tea=2, ham=1), Counter(tea=1)]
print(sum(parts, Counter()))`, out: `[('tea', 3), ('and', 2), ('ham', 2), ('the', 2)]
[('/p0', 160), ('/p1', 140), ('/p2', 140)] True
['"Tea', ' green"', '3.50'] {'name': 'Tea, green', 'price': '3.50'}
3.50 is the largest text, 12.0 the largest number
new ['report.csv']
Counter({'tea': 3, 'ham': 1})
` }],
  quiz: [["A log has 20 GB. How do you read it?",["`for line in f`","`f.read().split(\"\\n\")`","`f.readlines()`"],0,"One line at a time in memory. The other two fetch everything."],["Why divide by the hash of the key for data that is too large?",["It sorts the data","It is faster than reading","The same key always lands in the same part"],2,"So each part can be counted alone, and its counts are complete."],["Why `newline=\"\"` when writing CSV?",["It removes empty fields","Otherwise there are empty lines between the rows on Windows","It speeds up writing"],1,"The csv module writes the line ends itself."]],
  cheat: ["`with open(path, encoding=\"utf-8\") as f: for line in f:`; never `read()` for large files.","Parse: `split` or a compiled regex with names; real types; count broken lines.","Top k: `Counter.update` per line, `most_common(k)`; equal counts: sort by `(-n, word)`.","Average: store sum and number; the median needs all values or classes.","Too large: divide by `zlib.crc32(key) % n`, count each part, join the best.","CSV: `DictReader`, `DictWriter`, `newline=\"\"`; everything read is text.","Save: write to a second file, then `os.replace`.","Functions take lines, not paths. Test: normal, broken, empty, nothing."],
}),
/* == end coding-files-data == */
};
