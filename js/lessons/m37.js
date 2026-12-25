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
};
