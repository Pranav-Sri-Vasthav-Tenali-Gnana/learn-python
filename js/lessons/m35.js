import { lesson } from '../mk.js';

export default {
/* == arrays-two-pointers == */
'arrays-two-pointers': lesson({
  min: 32,
  learn: ["Find a pair in a sorted list with two pointers, and explain why nothing is missed","Remove elements in place with a reading and a writing pointer","Partition a list into two and three groups","Solve “three numbers with sum 0” without duplicates","Decide which pointer moves in the container problem","Recognise from the task which kind of two pointers fits"],
  met: ["Input", "Operation", "Result"],
  boxes: [["left","left","bolt","index from the front"],["right","right","bolt","index from the back"],["list","List","layers","often sorted"],["rule","The rule","search","which one may move?"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "The gift card", h: "Which two items use up the card exactly?", 
      p: ["A customer has a gift card of 24 euros and wants to buy exactly two items with it. The shop has a price list. The obvious solution tries all pairs: a loop inside a loop, O(n²). With 100,000 items these are five thousand million pairs. But the price list is sorted: 2, 5, 8, 11, 13, 19. Whoever uses this order needs only one pass over the list.",
          "The idea has the name two pointers. Two indexes walk through the same list, and with each step one can prove that a whole group of pairs is no longer needed. The trick is not in the code, which is five lines long. It is in the rule that says which of the two may move, and in the reason why nothing is lost. This lesson shows the four kinds of two pointers and for each one the rule."],
      c: ["key","Two pointers save the inner loop, if each step rules out many candidates at once."], on: ["list"], o: {"mem":{"l":"The gift card","c":["prices, card = 24","all pairs or two pointers","n²/2 checks or at most n"],"hl":[2]}},
      f: [["list","mem","good","all pairs or two pointers"]], note: "prices = [2, 5, 8, 11, 13, 19]; card = 24", m: ["prices, card = 24","all pairs or two pointers","n²/2 checks or at most n"] },
    { tag: "SOLUTION", n: "From both ends", h: "How does one pass find the pair?", 
      p: ["Put `left` on the first element and `right` on the last. Look at the sum: 2 + 19 = 21, less than 24. So the sum must become larger, and that is only possible with `left += 1`. Now 5 + 19 = 24: found. If the sum had been too large, `right -= 1` would have made it smaller. The loop runs as long as `left < right`, since one item may not be taken twice.",
          "In each round one pointer moves one place, and they move towards each other. So there are at most n − 1 rounds: O(n) time, O(1) additional space. If the list is not sorted, sorting costs O(n log n) first, which is still far better than n². But sorting loses the original positions. If the task asks for the indexes of an unsorted list, a dict is the better tool, you meet it in the lesson “Hashing Problems”."],
      c: ["key","Sum too small: `left += 1`. Sum too large: `right -= 1`. Equal: found."], on: ["left"], o: {"mem":{"l":"From both ends","c":["2 + 19 = 21","too small, so left moves","5 + 19 = 24, found"],"hl":[2]}},
      f: [["left","mem","good","too small, so left moves"]], note: "while left < right: total = prices[left] + prices[right]", m: ["2 + 19 = 21","too small, so left moves","5 + 19 = 24, found"] },
    { tag: "THEORY", n: "Why nothing is missed", h: "May we really throw the 2 away?", 
      p: ["This is the question a good interviewer asks. We had 2 + 19 = 21 and moved `left` away from the 2. Could the 2 have been part of the solution with another partner? No: 19 is the largest number still in play. If even 2 + 19 is too small, then 2 with any other partner is smaller still. So the 2 is out for good, together with all of its pairs. One comparison, and n − 1 pairs are settled.",
          "The same argument holds in the other direction. If 5 + 19 were too large, the 19 would be out, because 5 is the smallest partner that remains. This is the core of all solutions with two pointers: not “we try something” but “we can prove that this one is no longer needed”. If you cannot say this sentence for a task, two pointers are probably the wrong tool, even if the code looks tempting."],
      c: ["key","The smallest with the largest is too small: then the smallest has no partner at all."], on: ["rule"], o: {"mem":{"l":"Why nothing is missed","c":["2 + 19 < 24","19 is the best partner for 2","all pairs with 2 are out"],"hl":[2]}},
      f: [["rule","mem","good","19 is the best partner for 2"]], note: "# invariant: every pair outside left..right is already excluded", m: ["2 + 19 < 24","19 is the best partner for 2","all pairs with 2 are out"] },
    { tag: "CONCEPT", n: "Reading and writing", h: "How do I remove elements without a second list?", 
      p: ["The second kind walks in the same direction. The task: remove all zeros, in place, and keep the order. A pointer `read` looks at each element, a pointer `write` marks the place where the next good one belongs. If `items[read]` is good, copy it to `items[write]` and move `write` on. If not, only `read` moves. In front of `write` everything is finished, between the two lies rubbish that may be overwritten.",
          "`write` is never in front of `read`, so nothing is overwritten that is still needed. At the end `del items[write:]` cuts off the rest. In LeetCode tasks one often returns `write` as the new length instead. In normal Python code you would write `items[:] = [x for x in items if x]`, which is just as linear and clearer, but uses O(n) additional space. The variant with two pointers is what the interviewer wants if he says “in place, O(1) space”."],
      c: ["key","`read` looks at everything, `write` stands where the next good element belongs."], on: ["left"], o: {"mem":{"l":"Reading and writing","c":["[0, 7, 0, 3, 9]","good ones are copied to write","[7, 3, 9], one pass"],"hl":[2]}},
      f: [["left","mem","good","good ones are copied to write"]], note: "if items[read] != 0: items[write] = items[read]; write += 1", m: ["[0, 7, 0, 3, 9]","good ones are copied to write","[7, 3, 9], one pass"] },
    { tag: "PROBLEM", n: "Deleting while looping", h: "Why does for x in items: items.remove(x) skip elements?", 
      p: ["The tempting version is `for x in items: if x == 0: items.remove(x)`. With `[0, 0, 7]` one zero remains. The loop holds an index in secret. In round 0 it sees the first zero, `remove` deletes it, and everything moves one place to the left. Now the second zero stands at index 0. But the loop goes on with index 1 and never sees it. There is no error message, only a wrong result.",
          "On top of that each `remove` searches from the front and moves the rest, so the whole is O(n²). A dict or a set would at least complain: “dictionary changed size during iteration”. A list does not. Good ways out are the comprehension, the writing pointer from the last step, or a loop from the back over the indexes, `for i in range(len(items) - 1, -1, -1)`, where the moving part has already been visited."],
      c: ["warn","Never remove from a list that you are looping over. The next element moves under the pointer."], bad: ["list"], o: {"mem":{"l":"Deleting while looping","c":["[0, 0, 7]","remove during the loop","[0, 7]: one zero was skipped"],"hl":[2]}},
      f: [["list","mem","bad","remove during the loop"]], note: "items[:] = [x for x in items if x != 0]", m: ["[0, 0, 7]","remove during the loop","[0, 7]: one zero was skipped"] },
    { tag: "CONCEPT", n: "Remove duplicates", h: "How do sorted duplicates disappear in place?", 
      p: ["In a sorted list equal elements are neighbours. So the last good element is enough for the decision. `write` starts at 1, since the first element always stays. For each `read` from 1 on: if `items[read] != items[write - 1]`, it is something new, so copy it. `[1, 1, 2, 3, 3]` becomes `[1, 2, 3]`. The question is only slightly changed compared with the zeros, the frame stays the same.",
          "A popular extra question: each number may stay at most twice. Then compare with `items[write - 2]` and begin at 2. Whoever has understood the frame changes one digit, whoever has learned the code by heart starts again. In unsorted lists neighbours say nothing. There you need a set with everything seen so far, or `list(dict.fromkeys(items))`, and both cost O(n) additional memory."],
      c: ["key","Sorted: compare with the last good one, `items[write - 1]`. At most twice: with `items[write - 2]`."], on: ["left"], o: {"mem":{"l":"Remove duplicates","c":["[1, 1, 2, 3, 3]","1 = 1 stays out, 2 ≠ 1 goes in","[1, 2, 3]"],"hl":[2]}},
      f: [["left","mem","good","1 = 1 stays out, 2 ≠ 1 goes in"]], note: "if items[read] != items[write - 1]: items[write] = items[read]; write += 1", m: ["[1, 1, 2, 3, 3]","1 = 1 stays out, 2 ≠ 1 goes in","[1, 2, 3]"] },
    { tag: "THEORY", n: "Three colours", h: "How do I sort 0, 1 and 2 in a single pass?", 
      p: ["Orders have the state 0 (open), 1 (packed) or 2 (sent), and they shall be put in this order, in one pass and in place. This is the “Dutch national flag” of Dijkstra. Three pointers divide the list: in front of `low` everything is 0, behind `high` everything is 2, between `low` and `mid` there are ones, and from `mid` to `high` lies the unknown part. `mid` looks at one element after the other.",
          "If it is 0, swap it with `low` and move both on. If it is 1, only `mid` moves. If it is 2, swap it with `high` and move `high` back. `mid` stays where it is this time. Why? What has just come from the back has not been looked at yet. What comes from `low`, in contrast, is always a 1 that `mid` has already passed. This one detail is the whole question in the interview. Quicksort uses the same idea for smaller, equal and larger."],
      c: ["key","After a swap with `high`, `mid` stays: the new element is still unknown."], on: ["rule"], o: {"mem":{"l":"Three colours","c":["[1, 2, 0, 2, 0]","mid sees 2: swap with high","[1, 0, 0, 2, 2], mid stays"],"hl":[2]}},
      f: [["rule","mem","good","mid sees 2: swap with high"]], note: "while mid <= high: ...", m: ["[1, 2, 0, 2, 0]","mid sees 2: swap with high","[1, 0, 0, 2, 2], mid stays"],
      table: [["Region","Content"],["`[:low]`","only 0"],["`[low:mid]`","only 1"],["`[mid:high + 1]`","not looked at yet"],["`[high + 1:]`","only 2"]] },
    { tag: "CONCEPT", n: "Fast and slow", h: "What does a pointer with double speed give us?", 
      p: ["The third kind has two speeds. `slow` makes one step per round, `fast` two. If `fast` reaches the end, `slow` is in the middle. This is useful if the length is not known, as in a linked list or a stream. If there is a circle, `fast` never reaches an end but catches up with `slow` from behind. In each round the distance shrinks by one, so they must meet: a circle is found with O(1) memory.",
          "In lists this shows up in disguise. “A list of n + 1 numbers between 1 and n, find the double one, without changing it and without additional memory.” Read `items[i]` as “go to place items[i]”. Two places with the same number point to the same target, and that makes a circle. Its entrance is the double number. In the lesson “Linked Lists” you see why the second phase, starting again from the front, finds this entrance."],
      c: ["key","One step and two steps: `slow` stands in the middle, or both meet in the circle."], on: ["right"], o: {"mem":{"l":"Fast and slow","c":["[1, 3, 4, 2, 2]","go to items[i] again and again","the circle starts at 2: the double number"],"hl":[2]}},
      f: [["right","mem","good","go to items[i] again and again"]], note: "slow, fast = items[slow], items[items[fast]]", m: ["[1, 3, 4, 2, 2]","go to items[i] again and again","the circle starts at 2: the double number"] },
    { tag: "SOLUTION", n: "Three numbers with sum 0", h: "How do two pointers solve 3Sum?", 
      p: ["All triples with the sum 0, each only once. Three loops would be O(n³). Sort the list, hold one number fixed with an outer loop, and look for the pair with the sum `-items[i]` to the right of it with two pointers. That is n times a pass, O(n²). For three numbers nothing essentially better is known, so the sorting at the start does not count any more.",
          "The difficulty lies in the duplicates. With `[-2, -2, 0, 0, 2, 2]` the same triple would be found several times. So skip equal numbers at two places: at `i`, if `items[i] == items[i - 1]`, and after a hit, by moving `left` on as long as the number stays the same. Many candidates collect the triples in a set of tuples. That is correct, but costs memory, and the interviewer will ask for the version without. An early exit: if `items[i] > 0`, no sum of 0 is possible any more."],
      c: ["key","Sort, fix one, two pointers for the rest. Skip equal numbers at `i` and at `left`."], on: ["left"], o: {"mem":{"l":"Three numbers with sum 0","c":["[-1, 0, 1, 2, -1, -4]","sorted, then one number fixed","(-1, -1, 2) and (-1, 0, 1)"],"hl":[2]}},
      f: [["left","mem","good","sorted, then one number fixed"]], note: "if i and items[i] == items[i - 1]: continue", m: ["[-1, 0, 1, 2, -1, -4]","sorted, then one number fixed","(-1, -1, 2) and (-1, 0, 1)"] },
    { tag: "CASE", n: "The most water", h: "Which pointer moves if nothing is sorted?", 
      p: ["Walls of different heights stand in a row. Which two hold the most water between them? The area is width times the lower wall. Begin with the greatest width, both ends. Now one must move inwards and the width shrinks. Which one? Always the lower one. If you kept it and moved the higher one, the water could never rise above the lower wall, and the width would be smaller: it can only become worse.",
          "So here, too, there is a proof although the list is not sorted: all pairs with the lower wall and a nearer partner are worse than the present one, and the lower wall may go. With equal heights it does not matter which one moves. The solution is O(n) and has six lines. In the interview explain this one sentence before you write. Without it, the interviewer sees only a guess that happens to be right."],
      c: ["key","Move the lower wall. With it, no narrower pair can become better."], on: ["rule"], o: {"mem":{"l":"The most water","c":["heights 1, 8, 6, 2, 5, 4, 8, 3, 7","width × lower wall","the best is 7 × 7 = 49"],"hl":[2]}},
      f: [["rule","mem","good","width × lower wall"]], note: "area = (right - left) * min(h[left], h[right])", m: ["heights 1, 8, 6, 2, 5, 4, 8, 3, 7","width × lower wall","the best is 7 × 7 = 49"] },
    { tag: "TRADE-OFF", n: "Two pointers or dict?", h: "When is the dict better?", 
      p: ["For “two numbers with the sum t” there are two good answers. The dict walks once and asks for each number whether the missing part has already been there: O(n) time, O(n) space, any order, and it gives the original indexes. Two pointers need a sorted list: O(1) space, but O(n log n) if you have to sort first. If the list is already sorted, two pointers win clearly, and “sorted” in the task text is nearly always a hint at them.",
          "Two pointers can also answer questions that a dict cannot: how many pairs have a sum below t, which pair is closest to t, which triples are there. If prices[left] + prices[right] is less than t, then all partners between them fit too, so `right - left` pairs are counted in one step. A dict only knows equal or not equal, but no “less than”."],
      c: ["key","Unsorted and indexes wanted: dict. Sorted, or “smaller”, “closest”, “all triples”: two pointers."], on: ["list"], o: {"mem":{"l":"Two pointers or dict?","c":["count pairs with a sum < 20","left fits with every partner up to right","+= right − left in one step"],"hl":[2]}},
      f: [["list","mem","good","left fits with every partner up to right"]], note: "if a[left] + a[right] < t: count += right - left; left += 1", m: ["count pairs with a sum < 20","left fits with every partner up to right","+= right − left in one step"] },
    { tag: "INTERVIEW", n: "Trapped rain", h: "How do you develop a hard task aloud?", 
      p: ["“How much rain stays between the walls?” Start with the simple truth: above place i the water stands as high as the lower of the two highest walls to the left and to the right, minus its own height. Written directly this is O(n²). Better: work out all maxima from the left and from the right beforehand, two additional lists, O(n) time and O(n) space. Many interviewers are content with this.",
          "Then the last step: two pointers with `left_max` and `right_max`. If `left_max < right_max`, the water above `left` is already decided, no matter what lies in between, since on the right there is certainly something higher. So count it and move on. On the other side it is the same. O(1) space. Tell it in this order, from the simple to the better version. Nobody expects you to guess the last version at once, but they do expect you to know why it is right."],
      c: ["key","Simple version, then remember the maxima, then replace the lists by two pointers."], on: ["right"], o: {"mem":{"l":"Trapped rain","c":["walls 0, 1, 0, 2, 1, 0, 1, 3","the lower side decides","5 units of water"],"hl":[2]}},
      f: [["right","mem","good","the lower side decides"]], note: "water[i] = min(max(h[:i + 1]), max(h[i:])) - h[i]", m: ["walls 0, 1, 0, 2, 1, 0, 1, 3","the lower side decides","5 units of water"] },
    { tag: "RECAP", n: "Which kind?", h: "How do you recognise it?", 
      p: ["Four kinds, one principle. From both ends, if the list is sorted or the outer pair is an extreme: pairs, triples, palindromes, water. Reading and writing, if something is to be removed or pushed together in place. Three regions, if the list is to be divided into groups. Two speeds, if the length is unknown or a circle is possible. In each case every pointer moves in one direction only, and that is why the whole is O(n).",
          "Watch out for three things. `left < right` or `left <= right`: may both stand on the same element? For a pair no, in three colours yes. In each branch at least one pointer has to move, or the loop never ends. And before you write, say the sentence why the one that moves is no longer needed. The next lesson takes the two pointers that run in the same direction and looks at what lies between them: the window."],
      c: ["key","Say first why the pointer may move. Then the code writes itself."], on: ["rule"], o: {"mem":{"l":"Which kind?","c":["sorted + pair","both ends","O(n) time, O(1) space"],"hl":[2]}},
      f: [["rule","mem","good","both ends"]], note: "assert \"each branch moves a pointer\"", m: ["sorted + pair","both ends","O(n) time, O(1) space"],
      table: [["The task says","Kind"],["sorted, pair, triple, closest, palindrome","from both ends"],["in place, remove, move zeros","reading and writing"],["divide into two or three groups","regions"],["middle, circle, double number","slow and fast"]] },
  ],
  code: { title: 'PYTHON', name: "pairs.py", src: `def pair(prices, card):
    """Two items that cost exactly \`card\`; prices are sorted."""
    left, right = 0, len(prices) - 1
    while left < right:
        total = prices[left] + prices[right]
        print(f"  {prices[left]:2} + {prices[right]:2} = {total}")
        if total == card:
            return prices[left], prices[right]
        if total < card:
            left += 1           # the smallest has no partner left
        else:
            right -= 1          # the largest has no partner left
    return None

print(pair([2, 5, 8, 11, 13, 19], 19))
print(pair([2, 5, 8], 100))

def triples(items):
    items, found = sorted(items), []
    for i, first in enumerate(items):
        if first > 0:
            break
        if i and first == items[i - 1]:
            continue            # this first number is done
        left, right = i + 1, len(items) - 1
        while left < right:
            total = first + items[left] + items[right]
            if total < 0:
                left += 1
            elif total > 0:
                right -= 1
            else:
                found.append((first, items[left], items[right]))
                left += 1
                while left < right and items[left] == items[left - 1]:
                    left += 1
    return found

print(triples([-1, 0, 1, 2, -1, -4]))
print(triples([0, 0, 0, 0]))`, out: `   2 + 19 = 21
   2 + 13 = 15
   5 + 13 = 18
   8 + 13 = 21
   8 + 11 = 19
(8, 11)
   2 +  8 = 10
   5 +  8 = 13
None
[(-1, -1, 2), (-1, 0, 1)]
[(0, 0, 0)]
` },
  codes: [{ title: 'PYTHON', name: "in_place.py", src: `def drop_zeros(items):
    write = 0
    for read in range(len(items)):
        if items[read] != 0:
            items[write] = items[read]
            write += 1
    del items[write:]
    return items

def three_groups(items):
    low, mid, high = 0, 0, len(items) - 1
    while mid <= high:
        if items[mid] == 0:
            items[low], items[mid] = items[mid], items[low]
            low += 1
            mid += 1
        elif items[mid] == 1:
            mid += 1
        else:                       # a 2: mid stays, the new one is unknown
            items[mid], items[high] = items[high], items[mid]
            high -= 1
        print(" ", items)
    return items

def rain(h):
    left, right, high_l, high_r, water = 0, len(h) - 1, 0, 0, 0
    while left <= right:
        if high_l <= high_r:
            high_l = max(high_l, h[left])
            water += high_l - h[left]
            left += 1
        else:
            high_r = max(high_r, h[right])
            water += high_r - h[right]
            right -= 1
    return water

print(drop_zeros([0, 7, 0, 3, 9]))
three_groups([1, 2, 0, 2, 0])
print(rain([0, 1, 0, 2, 1, 0, 1, 3]))

wrong = [0, 0, 7]
for x in wrong:
    if x == 0:
        wrong.remove(x)
print(wrong, "- one zero was skipped")`, out: `[7, 3, 9]
  [1, 2, 0, 2, 0]
  [1, 0, 0, 2, 2]
  [0, 1, 0, 2, 2]
  [0, 0, 1, 2, 2]
  [0, 0, 1, 2, 2]
5
[0, 7] - one zero was skipped
` }],
  quiz: [["Sorted list, the sum of the two pointers is too small. What moves?",["left, to the right","right, to the left","both"],0,"Only a larger left element can make the sum larger, and the old one has no partner any more."],["Three colours: `mid` sees a 2 and swaps it with `high`. Why does `mid` stay?",["Because `low` must move first","Because the element from the back is still unknown","Because the loop would end"],1,"It may be a 0, a 1 or another 2."],["What is wrong with `for x in items: items.remove(x)`?",["It raises a RuntimeError","It works, but only for sorted lists","It skips elements, without an error"],2,"After each removal the next element moves under the hidden index."]],
  cheat: ["Pair in a sorted list: from both ends; too small `left += 1`, too large `right -= 1`.","Why nothing is lost: the smallest with the largest is too small, so it has no partner.","In place: `read` looks at all, `write` stands where the next good one belongs.","Sorted duplicates: compare with `items[write - 1]`.","Three groups: 0 → swap with low, 1 → go on, 2 → swap with high and stay.","3Sum: sort, fix one, two pointers, skip equal numbers: O(n²).","Water: always move the lower wall.","Never remove from a list while looping over it."],
}),
/* == end arrays-two-pointers == */
/* == sliding-window == */
'sliding-window': lesson({
  min: 32,
  learn: ["Move a fixed window by adding one element and removing one","Write a variable window that grows and shrinks","Say when a window works and why negative numbers break it","Answer range sums in O(1) with prefix sums","Combine prefix sums with a dict to count subarrays","Apply many range updates with a difference array"],
  met: ["Input", "Operation", "Result"],
  boxes: [["data","Series","layers","numbers or characters"],["window","Window","search","from left to right"],["state","State","db","sum, counts"],["best","Best so far","check","length or sum"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "The best week", h: "On which seven days in a row did the shop earn the most?", 
      p: ["A shop has the sales of 3 years, 1,095 numbers. Which 7 days in a row were the best? The obvious way is `max(sum(sales[i:i + 7]) for i in range(len(sales) - 6))`. For each start it adds seven numbers. With a week this is all right. With a window of 90 days it is ninety additions per day, and in general O(n × k). Yet two neighbouring windows have almost everything in common.",
          "From Monday to Sunday and from Tuesday to Monday: six of seven days are the same. Only one falls out on the left and one comes in on the right. Whoever uses this needs two operations per step, no matter how long the window is. That is the sliding window. This lesson shows it with a fixed length, with a variable length, and then its two relatives: prefix sums for many questions, and difference arrays for many changes."],
      c: ["key","Two neighbouring windows differ in two elements only. Do not add the rest again."], on: ["data"], o: {"mem":{"l":"The best week","c":["1,095 days, window 90","adding each window anew","about 90,000 additions"],"hl":[2]}},
      f: [["data","mem","good","adding each window anew"]], note: "best = max(sum(sales[i:i + 7]) for i in range(len(sales) - 6))   # O(n · k)", m: ["1,095 days, window 90","adding each window anew","about 90,000 additions"] },
    { tag: "SOLUTION", n: "Fixed length", h: "How does the window move with two operations?", 
      p: ["Work out the first window in the ordinary way: `total = sum(sales[:k])`. Then let `i` run from `k` to the end. The new day `sales[i]` comes in, the day `sales[i - k]` falls out: `total += sales[i] - sales[i - k]`. After each step compare with the best. That is O(n), independent of k. In our example, 90,000 additions become about 2,000.",
          "The limits are the only place where people make mistakes. The window that ends at `i` begins at `i - k + 1`, and the element that has just left stood at `i - k`. Check it with a tiny example: k = 3, i = 3: in the window are 1, 2 and 3, and 0 has left. If k is larger than the list, there is no window: decide whether to return None or to raise an error. With floats small rounding errors add up over a long run, so use `math.fsum`, integers (cents) or Decimal for money."],
      c: ["key","`total += new - old`, where old stands k places behind."], on: ["window"], o: {"mem":{"l":"Fixed length","c":["[3, 1, 4, 1, 5], k = 3","8 → + 1 − 3 = 6 → + 5 − 1 = 10","the best sum is 10"],"hl":[2]}},
      f: [["window","mem","good","8 → + 1 − 3 = 6 → + 5 − 1 = 10"]], note: "total += sales[i] - sales[i - k]", m: ["[3, 1, 4, 1, 5], k = 3","8 → + 1 − 3 = 6 → + 5 − 1 = 10","the best sum is 10"] },
    { tag: "CONCEPT", n: "More than sums", h: "What else can a window remember?", 
      p: ["The window needs a state that can be updated when an element comes and when one goes. For a sum this is a number. For “how many different customers in the last 100 orders” it is a dict with counts: raise when coming, lower when going, and remove the key at 0, so that `len(counts)` is right. For “does an anagram of this word occur in the text” compare the counts of the window with the counts of the word.",
          "Not every value can be taken back. For the maximum of a window the sum trick fails: if the largest element leaves, who is the second largest? You would have to search again. For this one needs a queue that keeps the candidates in order, and you meet it in the lesson “Stacks, Queues & Monotonic Stacks”. So the question at the beginning is always: can I undo an element in O(1)? For sum, count and product without zeros, yes. For min and max, no."],
      c: ["key","A window needs a state that can take in and give back an element in O(1)."], on: ["state"], o: {"mem":{"l":"More than sums","c":["window \"aba\" → \"bac\"","a goes, c comes","{'b': 1, 'a': 1, 'c': 1}"],"hl":[2]}},
      f: [["state","mem","good","a goes, c comes"]], note: "counts[old] -= 1; if not counts[old]: del counts[old]", m: ["window \"aba\" → \"bac\"","a goes, c comes","{'b': 1, 'a': 1, 'c': 1}"] },
    { tag: "SOLUTION", n: "Variable length", h: "How does a window grow and shrink?", 
      p: ["“The longest piece of a text without a repeated character.” Here the length is what we look for. The right end moves on by one in each round and takes the new character in. If the window now breaks the rule, the left end moves in until the rule holds again. Then the window is the longest valid one that ends here, and it is compared with the best. For \"abcabcbb\" the result is 3.",
          "There is a `while` in the `for`, and many people call that O(n²). It is not. The left end only moves forward, over the whole run at most n places. So each element comes in once and goes out at most once: 2n steps, O(n). It is the same amortised thinking as with `append`. In the interview this is a certain question: “Why is it linear although there are two loops?” Answer: because left never goes back."],
      c: ["key","Right always moves, left only if the rule is broken, and never back: O(n)."], on: ["window"], o: {"mem":{"l":"Variable length","c":["\"abca\"","a is doubled: left moves on behind the first a","\"bca\", length 3"],"hl":[2]}},
      f: [["window","mem","good","a is doubled: left moves on behind the first a"]], note: "for right, x in enumerate(s): ...; while invalid: ...; best = max(best, right - left + 1)", m: ["\"abca\"","a is doubled: left moves on behind the first a","\"bca\", length 3"] },
    { tag: "CONCEPT", n: "The frame", h: "Which three lines change from task to task?", 
      p: ["Nearly all tasks of this kind have the same frame. One: take the new element into the state. Two: while the window is not valid, take the left one out and move `left` on. Three: update the answer. What changes is the state and the rule. “At most two different values”: a dict of counts, and the rule is `len(counts) <= 2`. “Sum at most 100”: a number. “At most k zeros”: a counter of zeros.",
          "If the *shortest* window is wanted, the third line moves into the loop: while the window is valid, note the length and shrink. “Shortest piece with a sum of at least 7”: grow until 7 is reached, then shrink as long as it still holds. Learn these two forms and not twenty solutions. Longest: shrink while it is invalid, then measure. Shortest: measure while it is valid, and shrink at the same time."],
      c: ["key","Longest: shrink while invalid, then measure. Shortest: while valid, measure and shrink."], on: ["state"], o: {"mem":{"l":"The frame","c":["[2, 3, 1, 2, 4, 3], sum ≥ 7","shrink as long as it holds","[4, 3], length 2"],"hl":[2]}},
      f: [["state","mem","good","shrink as long as it holds"]], note: "while total >= 7: best = min(best, right - left + 1); total -= a[left]; left += 1", m: ["[2, 3, 1, 2, 4, 3], sum ≥ 7","shrink as long as it holds","[4, 3], length 2"] },
    { tag: "PROBLEM", n: "Negative numbers", h: "When does the window lie?", 
      p: ["The window depends on one promise: growing makes the sum larger, shrinking makes it smaller. With negative numbers this is no longer true. Take [5, −3, 4] and look for a sum of exactly 6. The window grows: 5, then 2, then 6: found. But with [1, 9, −9, 5] and the sum 6 it goes wrong: 1, then 10, too large, shrink: 9, shrink again: 0. The 1 is gone, though the solution 1 + 9 − 9 + 5 needs it.",
          "So ask before each window: if a window is invalid, is every larger one that contains it invalid as well? For “no repeated character” yes. For “sum at most t” yes, as long as no number is negative. For “sum exactly t” with negative numbers no. Then you need prefix sums with a dict, two steps from here. This condition is often hidden in the task: “positive integers” is not decoration but the permission to use the window."],
      c: ["warn","With negative numbers a larger window can have a smaller sum. Then shrinking throws solutions away."], bad: ["window"], o: {"mem":{"l":"Negative numbers","c":["[1, 9, −9, 5], sum 6","10 is too large: the 1 is dropped","the solution is missed"],"hl":[2]}},
      f: [["window","mem","bad","10 is too large: the 1 is dropped"]], note: "# window for sums: only if all numbers are >= 0", m: ["[1, 9, −9, 5], sum 6","10 is too large: the 1 is dropped","the solution is missed"] },
    { tag: "THEORY", n: "Prefix sums", h: "How do I answer a thousand questions about ranges?", 
      p: ["“What did we earn from day 200 to day 480?” and a thousand such questions. Instead of adding each time, work out once the sums from the start: `prefix[i]` is the sum of the first i elements, with `prefix[0] = 0`. Then the sum from a to b (b excluded) is `prefix[b] - prefix[a]`. That is like a milometer: the length of a journey is the reading at the end minus the reading at the start.",
          "Building costs O(n), each question O(1). In Python it is one line: `list(accumulate(sales, initial=0))`. The 0 at the front saves a special case for ranges from the beginning, and it makes the list one longer than the data. The borders then fit Python’s slices: `prefix[b] - prefix[a]` is `sum(sales[a:b])`. The price: if a value changes, all sums behind it are wrong. For many changes there are other structures, such as the Fenwick tree."],
      c: ["key","`sum(a[i:j]) == prefix[j] - prefix[i]`, with `prefix[0] = 0`."], on: ["data"], o: {"mem":{"l":"Prefix sums","c":["[3, 1, 4, 1, 5] → [0, 3, 4, 8, 9, 14]","days 1 to 3: 9 − 3","6 = 1 + 4 + 1"],"hl":[2]}},
      f: [["data","mem","good","days 1 to 3: 9 − 3"]], note: "prefix = list(accumulate(sales, initial=0))", m: ["[3, 1, 4, 1, 5] → [0, 3, 4, 8, 9, 14]","days 1 to 3: 9 − 3","6 = 1 + 4 + 1"] },
    { tag: "SOLUTION", n: "Prefix and dict", h: "How many pieces have the sum k?", 
      p: ["Now the task that the window could not solve: count the pieces with the sum k, negative numbers allowed. A piece from i to j has the sum `prefix[j] - prefix[i]`. If that shall be k, then `prefix[i]` must be `prefix[j] - k`. So walk once through the list, keep the running sum, and ask a dict: how often has `total - k` already occurred as an earlier sum? Add this number to the answer, then note the present sum.",
          "Start with `{0: 1}`: the empty beginning counts as one sum of 0, or else you lose all pieces that start at the front. This is the most frequent mistake. And ask first, then note, since with k = 0 a sum would otherwise find itself. That is O(n) in time and space. The same idea with another key solves many tasks: “sum divisible by 7” uses `total % 7`, “equally many zeros and ones” counts a zero as −1."],
      c: ["key","Pieces with the sum k that end here = number of earlier prefix sums equal to `total - k`."], on: ["state"], o: {"mem":{"l":"Prefix and dict","c":["[1, 9, −9, 5], k = 6","total 6, and 6 − 6 = 0 is there from the start","one piece found"],"hl":[2]}},
      f: [["state","mem","good","total 6, and 6 − 6 = 0 is there from the start"]], note: "seen = Counter({0: 1}); count += seen[total - k]; seen[total] += 1", m: ["[1, 9, −9, 5], k = 6","total 6, and 6 − 6 = 0 is there from the start","one piece found"] },
    { tag: "CONCEPT", n: "Difference array", h: "How do I raise a million ranges quickly?", 
      p: ["The reverse case: many changes, one question at the end. “Add 3 to the days 200 to 480”, and that 10,000 times. Directly each change costs the length of its range. In a difference array you note only the edges: `diff[200] += 3`, and `diff[481] -= 3`. At the end `accumulate(diff)` makes the values out of it: from 200 on 3 are carried along, from 481 on they are taken away again.",
          "So it is the prefix sum turned round. Each change costs O(1), the final pass O(n). Typical uses are hotel bookings (how many guests on each day?), buses (is there ever a moment with more than 50 passengers?) and calendars (how many meetings at the same time?). If the time axis is long and the bookings few, take a dict or a sorted list of events, +1 at the start and −1 at the end. That is called a sweep line."],
      c: ["key","Note only the edges: + at the start, − behind the end. `accumulate` fills in the rest."], on: ["data"], o: {"mem":{"l":"Difference array","c":["+3 on days 1 to 3 of 5","diff = [0, 3, 0, 0, −3]","values [0, 3, 3, 3, 0]"],"hl":[2]}},
      f: [["data","mem","good","diff = [0, 3, 0, 0, −3]"]], note: "diff[a] += x; diff[b + 1] -= x; values = list(accumulate(diff))", m: ["+3 on days 1 to 3 of 5","diff = [0, 3, 0, 0, −3]","values [0, 3, 3, 3, 0]"] },
    { tag: "CASE", n: "Kadane", h: "Which period had the largest profit?", 
      p: ["Daily profits and losses: −2, 1, −3, 4, −1, 2, 1, −5, 4. Which consecutive days bring the most together? This is the maximum subarray problem. Kadane’s idea: at each day ask whether it is better to continue or to begin anew. `here = max(x, here + x)`. If the sum so far is negative, it only does harm, so drop it. The best of all `here` is the answer: 4 − 1 + 2 + 1 = 6.",
          "One can also see it with prefix sums: the best piece that ends here is the present sum minus the smallest earlier sum. It is the same calculation as “buy low, sell high”: best profit with one purchase and one sale. The trap is a list with only negative numbers. If you start with `best = 0`, you get 0, though the task usually wants the largest single number. Start with the first element. Kadane is O(n) in time and O(1) in space."],
      c: ["key","`here = max(x, here + x)`: a negative past is thrown away."], on: ["best"], o: {"mem":{"l":"Kadane","c":["−2, 1, −3, 4, −1, 2, 1, −5, 4","begins anew at 4","the best sum is 6"],"hl":[2]}},
      f: [["best","mem","good","begins anew at 4"]], note: "here = best = a[0]; for x in a[1:]: here = max(x, here + x); best = max(best, here)", m: ["−2, 1, −3, 4, −1, 2, 1, −5, 4","begins anew at 4","the best sum is 6"] },
    { tag: "TRADE-OFF", n: "Which one?", h: "Window, prefix or difference?", 
      p: ["Decide by the question. One pass, one best piece, and growing makes it steadily worse or better: a window, O(1) or little space. Many questions about ranges of fixed data: prefix sums, O(n) space. Exactly a sum, or a count of pieces, with any numbers: prefix sums with a dict. Many changes of ranges, then one evaluation: a difference array. The words in the task give it away: “consecutive”, “substring”, “in a row”.",
          "“Subsequence” is not “substring”: a subsequence may have gaps, and then none of these tools fits, mostly it is dynamic programming. In real life the data may not end, for example the requests of the last 60 seconds. Then the window is a `deque` with time stamps: on the right the new one comes in, on the left those that are too old are thrown away. This is exactly how a simple rate limiter works."],
      c: ["key","Consecutive elements: window or prefix sums. With gaps: something else."], on: ["window"], o: {"mem":{"l":"Which one?","c":["last 60 seconds","deque of time stamps","len(deque) is the number of requests"],"hl":[2]}},
      f: [["window","mem","good","deque of time stamps"]], note: "while times and times[0] <= now - 60: times.popleft()", m: ["last 60 seconds","deque of time stamps","len(deque) is the number of requests"],
      table: [["The task","Tool"],["longest or shortest piece with a rule","variable window"],["many sums of ranges","prefix sums"],["number of pieces with the sum k","prefix sums and a dict"],["many ranges are changed","difference array"]] },
    { tag: "INTERVIEW", n: "Smallest window", h: "How do you explain a hard window task?", 
      p: ["“Find the shortest piece of s that contains all characters of t.” Begin with the frame, that calms you down: grow on the right until the window is valid, then shrink on the left as long as it stays valid, and note the shortest. The state: a Counter of what is still needed, and one number, `missing`, that says how many characters are still absent. The number saves comparing two dicts in every step.",
          "When a character comes in: if `need[x] > 0`, then `missing -= 1`; always `need[x] -= 1`. A negative value means: there are more than needed. When one goes out: `need[y] += 1`, and if it is now greater than 0, something is missing again. For \"ADOBECODEBANC\" and \"ABC\" the answer is \"BANC\". Mention duplicates in t (“AABC”) yourself: with counts they work, with a set they do not. O(len(s) + len(t))."],
      c: ["key","Say the frame first, then the state. One number tells whether the window is valid."], on: ["best"], o: {"mem":{"l":"Smallest window","c":["s = ADOBECODEBANC, t = ABC","missing = 0 → shrink from the left","BANC"],"hl":[2]}},
      f: [["best","mem","good","missing = 0 → shrink from the left"]], note: "missing -= need[x] > 0; need[x] -= 1", m: ["s = ADOBECODEBANC, t = ABC","missing = 0 → shrink from the left","BANC"] },
    { tag: "RECAP", n: "One pass", h: "What do you keep?", 
      p: ["The best week of the shop now costs two operations per day. The general thought behind all of it: do not work out again what you already know. A window keeps its state and changes two elements. A prefix sum remembers everything from the beginning, and one subtraction gives any range. A difference array writes down only the edges and does the work once at the end. Kadane throws the past away as soon as it does harm.",
          "Check three things before you write. Do the elements have to stand next to each other? Does the rule only ever get worse when the window grows? If not, take prefix sums. And where are the borders: does the window end at `right`, included? Then its length is `right - left + 1`. With a tiny example of four elements you find an error there in one minute, in your head you do not find it at all."],
      c: ["key","Consecutive, one pass, O(n). Window if growing only makes it worse, otherwise prefix sums."], on: ["best"], o: {"mem":{"l":"One pass","c":["window of k, n numbers","O(n × k) → O(n)","two operations per step"],"hl":[2]}},
      f: [["best","mem","good","O(n × k) → O(n)"]], note: "length = right - left + 1", m: ["window of k, n numbers","O(n × k) → O(n)","two operations per step"],
      table: [["Tool","Preparation","Per question or step"],["fixed window","first sum, O(k)","O(1)"],["variable window","none","amortised O(1)"],["prefix sums","O(n)","O(1) per range"],["difference array","none","O(1) per change, then O(n)"]] },
  ],
  code: { title: 'PYTHON', name: "windows.py", src: `from collections import Counter

def best_run(sales, k):
    total = best = sum(sales[:k])
    for i in range(k, len(sales)):
        total += sales[i] - sales[i - k]      # one comes, one goes
        best = max(best, total)
    return best

def longest_unique(text):
    counts, left, best = Counter(), 0, ""
    for right, ch in enumerate(text):
        counts[ch] += 1
        while counts[ch] > 1:                 # rule broken: shrink
            counts[text[left]] -= 1
            left += 1
        if right - left + 1 > len(best):
            best = text[left:right + 1]
    return best

def smallest_with(s, t):
    need, missing, left, best = Counter(t), len(t), 0, ""
    for right, ch in enumerate(s):
        missing -= need[ch] > 0
        need[ch] -= 1
        while missing == 0:                   # valid: note it and shrink
            if not best or right - left + 1 < len(best):
                best = s[left:right + 1]
            need[s[left]] += 1
            missing += need[s[left]] > 0
            left += 1
    return best

print(best_run([3, 1, 4, 1, 5], 3))
print(longest_unique("abcabcbb"), longest_unique("pwwkew"), repr(longest_unique("")))
print(smallest_with("ADOBECODEBANC", "ABC"), repr(smallest_with("a", "aa")))`, out: `10
abc wke ''
BANC ''
` },
  codes: [{ title: 'PYTHON', name: "prefix.py", src: `from collections import Counter
from itertools import accumulate

sales = [3, 1, 4, 1, 5]
prefix = list(accumulate(sales, initial=0))
print(prefix, "days 1 to 3:", prefix[4] - prefix[1])

def pieces_with_sum(items, k):
    seen, total, count = Counter({0: 1}), 0, 0
    for x in items:
        total += x
        count += seen[total - k]              # ask first …
        seen[total] += 1                      # … then note
    return count

print(pieces_with_sum([1, 9, -9, 5], 6), pieces_with_sum([1, 1, 1], 2), pieces_with_sum([0, 0], 0))

guests = [0] * 8                              # hotel: from day, to day, persons
for first, last, persons in [(1, 3, 2), (2, 5, 3), (3, 3, 1)]:
    guests[first] += persons
    guests[last + 1] -= persons
print("edges: ", guests)
print("guests:", list(accumulate(guests)))

def best_period(profit):
    here = best = profit[0]
    for x in profit[1:]:
        here = max(x, here + x)
        best = max(best, here)
    return best

print(best_period([-2, 1, -3, 4, -1, 2, 1, -5, 4]), best_period([-3, -1, -2]))`, out: `[0, 3, 4, 8, 9, 14] days 1 to 3: 6
1 2 3
edges:  [0, 2, 3, 1, -3, 0, -3, 0]
guests: [0, 2, 5, 6, 3, 3, 0, 0]
6 -1
` }],
  quiz: [["A window of k elements moves on by one. What happens to its sum?",["All k elements are added again","The new element is added, the one k places behind is subtracted","Only the new element is added"],1,"Two operations per step, whatever the size of the window."],["Why is the variable window O(n), although a while stands in the for?",["Because left never goes back: each element leaves at most once","Because the while runs only once per round","It is O(n²)"],0,"n elements come in, at most n go out."],["Count the pieces with the sum k, negative numbers allowed. Which tool?",["variable window","sorting and two pointers","prefix sums and a dict"],2,"With negative numbers growing does not make the sum larger, so the window drops solutions."]],
  cheat: ["Fixed window: `total += a[i] - a[i - k]`.","Longest piece: take in, shrink while invalid, then measure.","Shortest piece: take in, while valid measure and shrink.","Length of the window: `right - left + 1`; left never goes back, so O(n).","Sums with negative numbers: no window, but prefix sums and a dict.","`prefix = list(accumulate(a, initial=0))`; `sum(a[i:j]) == prefix[j] - prefix[i]`.","Pieces with the sum k: `count += seen[total - k]`, start with `{0: 1}`, ask before noting.","Many range changes: `diff[a] += x; diff[b + 1] -= x`, then `accumulate`."],
}),
/* == end sliding-window == */
/* == hashing-problems == */
'hashing-problems': lesson({
  min: 30,
  learn: ["Replace an inner search loop by a dict that remembers","Choose between `dict`, `defaultdict`, `Counter` and `set`","Build a key that is equal exactly for things that belong together","Find the longest run of consecutive numbers in O(n)","Write classes that work as dict keys, and avoid keys that change","Build an LRU cache and explain its two structures"],
  met: ["Input", "Operation", "Result"],
  boxes: [["item","Element","code","comes in"],["key","Key","lock","what makes it equal?"],["table","dict or set","db","remembers"],["answer","Answer","check","one question"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "Two Sum", h: "Have I already seen the partner?", 
      p: ["A support team has a list of amounts and looks for the two that together make 24 euros. The list is not sorted, and the positions are wanted: they are the numbers of the receipts. The simple solution takes each amount and searches the rest of the list for the partner. That is O(n²). But this inner search asks a question that a dict answers at once: “Has 24 − x already been there, and where?”",
          "So walk through the list once and keep a dict from amount to position. For each x look up the missing part first, then store x itself. This is Two Sum, the best-known interview question of all, and it is the pattern of the whole lesson: do not search in the past, remember it. What changes from task to task is only what you remember, and under which key."],
      c: ["key","Not searching the past but remembering it: one dict replaces the inner loop."], on: ["item"], o: {"mem":{"l":"Two Sum","c":["[11, 2, 19, 5], sum 24","at 5: is 19 in the dict? yes, position 2","(2, 3)"],"hl":[2]}},
      f: [["item","mem","good","at 5: is 19 in the dict? yes, position 2"]], note: "if want - x in seen: return seen[want - x], i", m: ["[11, 2, 19, 5], sum 24","at 5: is 19 in the dict? yes, position 2","(2, 3)"] },
    { tag: "CONCEPT", n: "Ask first, then store", h: "What goes wrong the other way round?", 
      p: ["The order in the loop is not a matter of taste. Suppose you want the sum 10 and the list is [5, 3, 7]. If you store the 5 first and then ask for 10 − 5, you find the 5 itself and return the same receipt twice. If you ask first, the dict contains only earlier elements, and a pair always consists of two different positions. With [5, 5] it still works: the second 5 finds the first.",
          "The dict holds one position per amount. If an amount occurs several times, a later one overwrites the earlier one. For “any pair” this does no harm. If all pairs are wanted, or the first one, you must think: `seen.setdefault(x, i)` keeps the first position, `defaultdict(list)` keeps all. Say in the interview what you assume: exactly one solution, or several? May one element be used twice? These questions are part of the task."],
      c: ["warn","Whoever stores first finds himself. Ask, then store."], on: ["table"], o: {"mem":{"l":"Ask first, then store","c":["[5, 3, 7], sum 10","stored first: 5 finds itself","wrong: (0, 0) instead of (1, 2)"],"hl":[2]}},
      f: [["table","mem","good","stored first: 5 finds itself"]], note: "for i, x in enumerate(items): ask(want - x); store(x, i)", m: ["[5, 3, 7], sum 10","stored first: 5 finds itself","wrong: (0, 0) instead of (1, 2)"] },
    { tag: "CONCEPT", n: "Counting", h: "dict, defaultdict or Counter?", 
      p: ["Counting is the second pattern. With a plain dict: `counts[x] = counts.get(x, 0) + 1`. With `defaultdict(int)`: `counts[x] += 1`. With `Counter(items)` in one call, and it runs in C. A Counter can do more: `most_common(3)`, missing keys give 0 without being created, and you can calculate with it. `Counter(a) - Counter(b)` keeps only the positive rest, `&` takes the smaller number, `|` the larger one.",
          "With this many tasks become one line. Are two words anagrams? `Counter(a) == Counter(b)`. Can the ransom note be cut out of the newspaper? `Counter(note) <= Counter(paper)`, since 3.10. The first character that occurs only once: count in the first pass, look in the second. A small trap: a `defaultdict` creates a key just by reading, `if d[x]:` makes the dict grow. Ask there with `in` or `get`."],
      c: ["key","`Counter` counts, compares, adds and subtracts. Reading a missing key in a defaultdict creates it."], on: ["table"], o: {"mem":{"l":"Counting","c":["Counter(\"banana\")","most_common(1)","[('a', 3)]"],"hl":[2]}},
      f: [["table","mem","good","most_common(1)"]], note: "Counter(note) <= Counter(paper)   # enough of each letter?", m: ["Counter(\"banana\")","most_common(1)","[('a', 3)]"] },
    { tag: "CONCEPT", n: "Grouping", h: "Which key brings together what belongs together?", 
      p: ["Group words that consist of the same letters: \"ate\", \"eat\" and \"tea\" in one group, \"tan\" and \"nat\" in another one. The question to ask is: what is the same for all members of a group and different for all others? Here it is the sorted letters. So `groups[\"\".join(sorted(word))].append(word)` with a `defaultdict(list)`, and `groups.values()` is the answer. This is called a canonical key, a normal form.",
          "Finding the key is the whole art. Points on one line: the slope as a reduced fraction. Shifted words such as \"abc\" and \"bcd\": the distances to the first letter. Files with the same content: a hash of the content. Rows with the same customer: `(name.casefold(), zip_code)`. For anagrams there is also a key without sorting, a tuple of 26 counts, O(k) instead of O(k log k). It must be a tuple, since a list cannot be a key."],
      c: ["key","Group = `defaultdict(list)` with a key that is the same exactly for the members."], on: ["key"], o: {"mem":{"l":"Grouping","c":["\"tea\" and \"eat\"","sorted letters: \"aet\"","one group"],"hl":[2]}},
      f: [["key","mem","good","sorted letters: \"aet\""]], note: "groups[tuple(sorted(word))].append(word)", m: ["\"tea\" and \"eat\"","sorted letters: \"aet\"","one group"],
      table: [["Belongs together","Key"],["anagrams","sorted letters"],["same line through a point","(dy, dx), reduced and with a fixed sign"],["same name, any case","`name.casefold()`"],["shifted words","distances between the letters"]] },
    { tag: "PROBLEM", n: "Bad keys", h: "Which key brings the wrong ones together?", 
      p: ["A key that is too coarse mixes things up, and a key that is too fine separates what belongs together. `sum(ord(c) for c in word)` as the key for anagrams puts \"ad\" and \"bc\" into one group. `\"\".join(...)` of numbers is a trap too: (1, 23) and (12, 3) both become \"123\". Take a tuple, it keeps the parts apart. A slope as a float is too fine, or by accident too coarse, since 1/3 and 2/6 are only equal with luck.",
          "Python has some surprises of its own. `1`, `1.0` and `True` are equal and have the same hash, so they are one key. `{1: \"a\", True: \"b\"}` has one entry, with the key 1 and the value \"b\". `\"1\"` and `1` are different, and that goes wrong if data comes from JSON, where all keys are strings. And `float(\"nan\")` is not equal to itself: two NaNs from different calculations become two keys."],
      c: ["warn","Join parts with a tuple, not with a string. And remember: `1 == 1.0 == True` is one key."], bad: ["key"], o: {"mem":{"l":"Bad keys","c":["f\"{1}{23}\" and f\"{12}{3}\"","both \"123\"","(1, 23) and (12, 3) stay different"],"hl":[2]}},
      f: [["key","mem","bad","both \"123\""]], note: "{1: \"a\", True: \"b\"}  →  {1: 'b'}", m: ["f\"{1}{23}\" and f\"{12}{3}\"","both \"123\"","(1, 23) and (12, 3) stay different"] },
    { tag: "SOLUTION", n: "Longest run", h: "How long is the longest run without sorting?", 
      p: ["Given numbers in any order, find the length of the longest run of consecutive ones: [100, 4, 200, 1, 3, 2] gives 4, for 1, 2, 3, 4. With sorting it is O(n log n). With a set it is O(n): for each number x ask whether x − 1 is there. If yes, x is not the beginning of a run, so do nothing. If no, a run begins here, and you count x + 1, x + 2 and so on as long as they are in the set.",
          "Again a `while` in a `for`, and again it is linear. The inner loop runs only from the beginnings, and each number belongs to exactly one run. So each is looked at at most twice. Without the question about x − 1 the result would be the same, but the time O(n²). This one line is what the interviewer is waiting for. Loop over the set and not over the list, or duplicates of a beginning make you count the same run again and again."],
      c: ["key","Start counting only at the beginning of a run: when `x - 1` is missing."], on: ["table"], o: {"mem":{"l":"Longest run","c":["100, 4, 200, 1, 3, 2","beginnings: 100, 200, 1","from 1: 1, 2, 3, 4 → 4"],"hl":[2]}},
      f: [["table","mem","good","beginnings: 100, 200, 1"]], note: "if x - 1 not in numbers: ...count upwards", m: ["100, 4, 200, 1, 3, 2","beginnings: 100, 200, 1","from 1: 1, 2, 3, 4 → 4"] },
    { tag: "CONCEPT", n: "Remember the first place", h: "When do I store the index?", 
      p: ["“The longest piece with equally many zeros and ones.” Count a one as +1 and a zero as −1. Then the piece between two places with the same running total is balanced. For the longest piece the earliest place with this total is what matters, so store each total only once, with the index of its first occurrence: `first.setdefault(total, i)`. This is the prefix sum from the last lesson, but with an index in place of a count.",
          "So decide what the value of the dict must be. How many? Then a counter. Where first, for the longest? The first index, never overwritten. Where last, for the nearest duplicate? The last index, overwritten each time. Which ones? A list. If only “was it there” matters, then a set is enough. Whoever writes the sentence “under the key … I remember …” on paper before the code has already solved half of the task."],
      c: ["key","Longest: keep the first index. Nearest: keep the last. How many: a counter."], on: ["table"], o: {"mem":{"l":"Remember the first place","c":["0, 1, 1, 0, 1 → −1, 0, 1, 0, 1","total 0 at the start and after place 3","length 4"],"hl":[2]}},
      f: [["table","mem","good","total 0 at the start and after place 3"]], note: "first.setdefault(total, i)   # does not overwrite", m: ["0, 1, 1, 0, 1 → −1, 0, 1, 0, 1","total 0 at the start and after place 3","length 4"] },
    { tag: "THEORY", n: "Your own keys", h: "When may an object be a key?", 
      p: ["A key needs two methods that fit together: `__eq__` says what is equal, `__hash__` gives a number, and equal objects must have equal numbers. If you write only `__eq__`, Python sets `__hash__` to None, and the class is “unhashable”. That is meant as a protection. The simple way is `@dataclass(frozen=True)`: it makes both methods from the fields and forbids changes. A NamedTuple or a tuple does it as well.",
          "Why no changes? The dict puts the key in a place that depends on its hash. If you change a field that goes into the hash, the object still lies in the old place, but is looked for in a new one. `key in d` says False, although it is visible when you print. That is why lists and dicts cannot be keys. If you need a set as a key, take `frozenset`, and for a dict `frozenset(d.items())` or a sorted tuple."],
      c: ["key","Equal objects need equal hashes, and the hash must never change. `@dataclass(frozen=True)` does both."], on: ["key"], o: {"mem":{"l":"Your own keys","c":["a point as a key, then p.x = 9","the hash changes, the place does not","p in d is False"],"hl":[2]}},
      f: [["key","mem","good","the hash changes, the place does not"]], note: "@dataclass(frozen=True) class Point: x: int; y: int", m: ["a point as a key, then p.x = 9","the hash changes, the place does not","p in d is False"] },
    { tag: "CASE", n: "LRU cache", h: "How do reading, storing and throwing out all take O(1)?", 
      p: ["A cache with room for 100 entries shall, when it is full, throw out the one that was not used for the longest time. `get` and `put` shall both be O(1). A dict finds the entry at once, but it does not know which one is the oldest. A list knows the order, but moving an element forward in it is O(n). The classic solution joins two structures: a dict to a node of a doubly linked list. Used nodes move to the end, and the oldest stands in front.",
          "In Python `OrderedDict` has exactly this inside: `move_to_end(key)` when used, `popitem(last=False)` to throw out the oldest. A plain dict can do it as well, because it keeps the order of insertion: delete and insert again, and the oldest is `next(iter(d))`. For functions there is the ready-made `functools.lru_cache`. In the interview offer OrderedDict first, and ask if the list should be written by hand."],
      c: ["key","dict to find, linked order to know the oldest. `OrderedDict` has both."], on: ["table"], o: {"mem":{"l":"LRU cache","c":["room for 2: put a, put b, get a, put c","b was not used for the longest time","b is thrown out"],"hl":[2]}},
      f: [["table","mem","good","b was not used for the longest time"]], note: "self.data.move_to_end(key); self.data.popitem(last=False)", m: ["room for 2: put a, put b, get a, put c","b was not used for the longest time","b is thrown out"] },
    { tag: "TRADE-OFF", n: "dict or sorted?", h: "When is hashing the wrong choice?", 
      p: ["A hash table answers “is it there” and “how many”. It cannot answer “the next larger one”, “all between 10 and 20” or “the smallest”, because hashing destroys all nearness. For such questions sort and use `bisect`, or take a heap. Hashing also costs memory: a dict needs about three to four times as much as a list of the same elements, plus the time to build it. For a single question a plain loop is cheaper.",
          "If the keys are small whole numbers, for example letters or ages, a list with the number as the index is a hash table without hashing: `counts = [0] * 26`. That is compact and fast. And if data does not fit into memory, it is divided up by hash: all rows with the same key go into the same file, and each file is then small enough. Databases call this a hash join, Spark calls it a shuffle."],
      c: ["key","Hashing knows “equal”, but not “near”. For order: sort, `bisect`, or a heap."], on: ["answer"], o: {"mem":{"l":"dict or sorted?","c":["all prices from 10 to 20","a dict must look at everything","sorted + bisect: O(log n)"],"hl":[2]}},
      f: [["answer","mem","good","a dict must look at everything"]], note: "counts[ord(c) - ord(\"a\")] += 1   # a list as a small table", m: ["all prices from 10 to 20","a dict must look at everything","sorted + bisect: O(log n)"] },
    { tag: "PROBLEM", n: "The changing dict", h: "Why does this loop fail with a RuntimeError?", 
      p: ["`for key in counts: if counts[key] == 1: del counts[key]` stops with “dictionary changed size during iteration”. Python notices that the size has changed, and refuses to go on, because the iterator could skip entries. The cure is a new dict, `{k: v for k, v in counts.items() if v > 1}`, or a loop over a copy of the keys, `for k in list(counts)`. Changing a value under an existing key is allowed.",
          "The hidden version of this mistake is the defaultdict: `for k in graph: for n in graph[k]: visit(graph[n])` creates missing keys while reading and so changes the size. It appears only when a node without neighbours comes along, thus often not in the test. Use `graph.get(n, ())`, or turn it into a plain dict after building it: `graph = dict(graph)`. Then a missing key raises a KeyError and is noticed."],
      c: ["warn","Reading a missing key of a defaultdict inserts it. In a loop over it, that is a RuntimeError."], bad: ["table"], o: {"mem":{"l":"The changing dict","c":["for k in d: del d[k]","the size changes in the loop","RuntimeError: dictionary changed size during iteration"],"hl":[2]}},
      f: [["table","mem","bad","the size changes in the loop"]], note: "counts = {k: v for k, v in counts.items() if v > 1}", m: ["for k in d: del d[k]","the size changes in the loop","RuntimeError: dictionary changed size during iteration"] },
    { tag: "INTERVIEW", n: "“And without a dict?”", h: "How do you talk about the worst case?", 
      p: ["After a solution with a dict the same questions come again and again. “Is it really O(1)?” On average; with many equal hashes it falls back to O(n), but Python mixes a random seed into str hashes, so that nobody can do this on purpose. “What does it cost?” O(n) memory. “And without additional memory?” Sort and take two pointers, O(n log n). “And if the numbers do not fit into memory?” Divide by hash into files, or sort outside and merge.",
          "A second kind of question is about the key: “And if upper and lower case do not matter? And if accents shall count as equal?” Then only the function that builds the key changes: `casefold()`, or `unicodedata.normalize`. So write this function separately, `def key(word)`. That shows the interviewer that you have understood the principle: the algorithm stays, the idea of “equal” changes."],
      c: ["key","Put the key into a function of its own. The algorithm stays, only “equal” changes."], on: ["answer"], o: {"mem":{"l":"“And without a dict?”","c":["“upper case does not matter”","only key(word) is changed","word.casefold()"],"hl":[2]}},
      f: [["answer","mem","good","only key(word) is changed"]], note: "def key(word): return tuple(sorted(word.casefold()))", m: ["“upper case does not matter”","only key(word) is changed","word.casefold()"] },
    { tag: "RECAP", n: "Under the key …", h: "What do you decide before you write?", 
      p: ["The receipts are found in one pass. Complete this sentence before each task: “Under the key … I remember …” For Two Sum: under the amount, the position. For anagrams: under the sorted letters, the list of words. For equal zeros and ones: under the running total, the first index. For the LRU cache: under the key, the value, and additionally the order of use. If the sentence stands, the code is five lines long.",
          "Then check three things. Is the key right, neither too coarse nor too fine, and does it never change? Do I ask before I store? And do I really need only “equal”, or do I need order as well? The next lesson is about linked lists, which you have just met inside the LRU cache. There the question is no longer what you remember, but which arrow you bend first."],
      c: ["key","“Under the key … I remember …”: complete the sentence, then write."], on: ["answer"], o: {"mem":{"l":"Under the key …","c":["Two Sum","under the amount: the position","O(n) time, O(n) space"],"hl":[2]}},
      f: [["answer","mem","good","under the amount: the position"]], note: "seen: dict[int, int]   # amount -> position", m: ["Two Sum","under the amount: the position","O(n) time, O(n) space"],
      table: [["Task","Key","Value"],["Two Sum","amount","position"],["anagrams","sorted letters","list of words"],["pieces with the sum k","prefix sum","how often"],["longest balanced piece","prefix sum","first index"],["longest run","number","nothing: a set"]] },
  ],
  code: { title: 'PYTHON', name: "hashing.py", src: `from collections import Counter, defaultdict

def two_sum(items, want):
    seen = {}
    for i, x in enumerate(items):
        if want - x in seen:            # ask first …
            return seen[want - x], i
        seen[x] = i                     # … then store
    return None

def group(words, key):
    groups = defaultdict(list)
    for word in words:
        groups[key(word)].append(word)
    return list(groups.values())

def longest_run(items):
    numbers, best = set(items), 0
    for x in numbers:
        if x - 1 not in numbers:        # only at the beginning of a run
            end = x
            while end + 1 in numbers:
                end += 1
            best = max(best, end - x + 1)
    return best

def balanced(bits):
    first, total, best = {0: 0}, 0, 0
    for i, bit in enumerate(bits, 1):
        total += 1 if bit else -1
        best = max(best, i - first.setdefault(total, i))
    return best

def shape(word):                        # the same for shifted words
    return tuple((ord(c) - ord(word[0])) % 26 for c in word)

print(two_sum([11, 2, 19, 5], 24), two_sum([5, 3, 7], 10), two_sum([5, 5], 10))
print(group(["eat", "tea", "tan", "ate", "nat", "bat"], lambda w: "".join(sorted(w))))
print(group(["abc", "bcd", "xyz", "az", "ba"], shape))
print(longest_run([100, 4, 200, 1, 3, 2]), balanced([0, 1, 1, 0, 1]))
print(Counter("banana").most_common(1), Counter("aab") <= Counter("abacus"))`, out: `(2, 3) (1, 2) (0, 1)
[['eat', 'tea', 'ate'], ['tan', 'nat'], ['bat']]
[['abc', 'bcd', 'xyz'], ['az', 'ba']]
4 4
[('a', 3)] True
` },
  codes: [{ title: 'PYTHON', name: "keys_and_lru.py", src: `from collections import OrderedDict
from dataclasses import dataclass

print({1: "a", True: "b", 1.0: "c"}, len({"1", 1}))

class Point:                            # a key that changes: do not do this
    def __init__(self, x):
        self.x = x
    def __eq__(self, other):
        return self.x == other.x
    def __hash__(self):
        return hash(self.x)

p = Point(1)
places = {p: "home"}
p.x = 9
print(p in places, len(places), "- still inside, but nobody finds it")

@dataclass(frozen=True)
class Fixed:
    x: int
    y: int

print({Fixed(1, 2): "ok"}[Fixed(1, 2)])

class LRU:
    def __init__(self, room):
        self.room, self.data = room, OrderedDict()
    def get(self, key, default=None):
        if key not in self.data:
            return default
        self.data.move_to_end(key)          # used: to the end
        return self.data[key]
    def put(self, key, value):
        self.data[key] = value
        self.data.move_to_end(key)
        if len(self.data) > self.room:
            self.data.popitem(last=False)   # the oldest stands in front

cache = LRU(2)
cache.put("a", 1)
cache.put("b", 2)
cache.get("a")
cache.put("c", 3)
print(list(cache.data), cache.get("b"))`, out: `{1: 'c'} 2
True 1 - still inside, but nobody finds it
ok
['a', 'c'] None
` }],
  quiz: [["Two Sum with a dict: why ask before you store?",["It is faster","An element would otherwise find itself as its partner","The dict must be empty at the end"],1,"With the sum 10 a single 5 would be taken twice."],["What is a good key for grouping anagrams?",["the sum of the letter codes","the length of the word","the sorted letters"],2,"It is the same exactly for words with the same letters. “ad” and “bc” have the same sum."],["Longest run of consecutive numbers with a set. What makes it O(n)?",["Counting starts only where x − 1 is missing","The set is sorted","The numbers are small"],0,"So each number is counted in one run only."]],
  cheat: ["Complete first: “Under the key … I remember …”","Two Sum: `if want - x in seen` first, then `seen[x] = i`.","Count: `Counter`. Group: `defaultdict(list)` with a canonical key.","Several parts in the key: a tuple, never a joined string.","Longest piece: first index (`setdefault`). Nearest duplicate: last index.","Longest run: start only where `x - 1` is missing.","Own keys: `@dataclass(frozen=True)`; a key must never change.","LRU: `OrderedDict` with `move_to_end` and `popitem(last=False)`."],
}),
/* == end hashing-problems == */
/* == stacks-queues == */
'stacks-queues': lesson({
  min: 32,
  learn: ["Recognise from the task whether the last or the first element comes next","Check brackets and explain why counters are not enough","Find the next greater element with a monotonic stack in O(n)","Compute the largest rectangle in a histogram","Get the maximum of each window with a deque","Build a queue from two stacks and state its amortised cost"],
  met: ["Input", "Operation", "Result"],
  boxes: [["input","Input","layers","from left to right"],["stack","Stack","db","a list, open at the end"],["queue","Queue","bolt","a deque, two ends"],["done","Answered","check","leaves the stack"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "The config file", h: "Which bracket is missing?", 
      p: ["A service reads a configuration written by hand, and it stops with “unexpected end of file”. Somewhere a bracket is missing, but where? The checker shall name the place. For this it must know at each closing bracket which one was opened *last*. In `{[()]}` the round one was opened last and must be closed first. Last in, first out: that is a stack, and every program for editors, compilers and JSON contains one.",
          "Its counterpart is the queue: first in, first out, like customers in a shop. Both are simple. The interesting part comes later in this lesson, when elements wait on the stack for something: for the next higher temperature, for a lower bar, for a larger number. These “monotonic stacks” turn a loop inside a loop into one pass, and they are among the most popular interview questions of the middle level."],
      c: ["key","If the most recently opened thing must be finished first, you need a stack."], on: ["input"], o: {"mem":{"l":"The config file","c":["{[()]}","opened last: (","it must be closed first"],"hl":[2]}},
      f: [["input","mem","good","opened last: ("]], note: "stack = []; stack.append(x); stack.pop(); stack[-1]", m: ["{[()]}","opened last: (","it must be closed first"] },
    { tag: "CONCEPT", n: "Stack and queue", h: "Which Python type is which?", 
      p: ["A Python list is a stack. `append` puts on, `pop()` takes off, `stack[-1]` looks at the top, all O(1). An empty list is false, so `while stack:` is enough. A list is not a queue, because `pop(0)` moves all others. For a queue take `collections.deque` with `append` and `popleft`, and it can do both ends in O(1). `deque(maxlen=100)` keeps only the last 100, for example for the last lines of a log.",
          "There are other queues with a different purpose. `queue.Queue` is made for threads: it locks and can wait. `asyncio.Queue` is the same for coroutines. Within one algorithm they are slow and unnecessary. `heapq` gives a priority queue: not the oldest comes first but the smallest. In interviews say one sentence about the choice, “deque, since popleft is O(1)”, and the first point is yours."],
      c: ["key","Stack: list with `append` and `pop`. Queue: `deque` with `append` and `popleft`."], on: ["queue"], o: {"mem":{"l":"Stack and queue","c":["a, b, c go in","stack.pop() and queue.popleft()","c and a"],"hl":[2]}},
      f: [["queue","mem","good","stack.pop() and queue.popleft()"]], note: "from collections import deque", m: ["a, b, c go in","stack.pop() and queue.popleft()","c and a"],
      table: [["Need","Type"],["last in, first out","`list`"],["first in, first out","`deque`"],["smallest first","`heapq`"],["between threads","`queue.Queue`"]] },
    { tag: "SOLUTION", n: "Brackets", h: "How does the checker work?", 
      p: ["Walk through the text. An opening bracket goes on the stack, best with its position. At a closing one take the top away and compare: does the opening one fit? If not, or if the stack is empty, the text is wrong at exactly this place. At the end the stack must be empty, or else something was opened and never closed, and the position on the stack tells you where. One dict is enough for the pairs: `{\")\": \"(\", \"]\": \"[\", \"}\": \"{\"}`.",
          "So there are three different errors: the wrong kind, `(]`, a closing one too many, `)`, and an opening one too many, `(`. The third is forgotten most often, because the loop goes through without a complaint. `return not stack` at the end catches it. In a real file you also have to skip brackets inside of strings and comments, and Python’s own tokenizer does the same."],
      c: ["key","Opening: push. Closing: pop and compare. At the end the stack must be empty."], on: ["stack"], o: {"mem":{"l":"Brackets","c":["\"{[(])}\"","at ] the top is (","error at position 3"],"hl":[2]}},
      f: [["stack","mem","good","at ] the top is ("]], note: "if not stack or stack.pop() != pairs[ch]: return False", m: ["\"{[(])}\"","at ] the top is (","error at position 3"] },
    { tag: "PROBLEM", n: "Counting is not enough", h: "Why does a counter fail?", 
      p: ["With only one kind a counter does it: `(` adds one, `)` subtracts one, never below zero, zero at the end. Many people then take three counters for three kinds. But `([)]` has the right number of each kind and is wrong all the same, because the brackets cross. The counters know how many are open, but not in what order. This order is exactly what the stack stores.",
          "Turned round it means: if the order does not matter, you do not need a stack, and a counter saves O(n) memory. “How many brackets must I insert at least so that it fits?” with one kind is such a task. `text.replace(\"()\", \"\")` in a loop until nothing changes also works, by the way, and some people find it elegant. But for `((((…))))` it needs n/2 rounds with n steps each, so O(n²). Mention it, but do not write it."],
      c: ["warn","Counters know how many, not in which order. `([)]` passes with three counters."], bad: ["input"], o: {"mem":{"l":"Counting is not enough","c":["([)]","each counter ends at 0","but the brackets cross: invalid"],"hl":[2]}},
      f: [["input","mem","bad","each counter ends at 0"]], note: "depth += 1 if ch == \"(\" else -1   # enough for one kind only", m: ["([)]","each counter ends at 0","but the brackets cross: invalid"] },
    { tag: "THEORY", n: "The next greater one", h: "When will it be warmer?", 
      p: ["Temperatures of a week: 20, 18, 17, 21, 19, 23. For each day: how many days until a warmer one comes? Looking ahead from each day is O(n²). Turn it round: let the days *wait*. A day goes on the stack and stays there until a warmer one comes. When 21 arrives, it answers all waiting days that are colder: first 17, then 18, then 20. They leave the stack, and 21 begins to wait itself.",
          "On the stack the temperatures always fall from bottom to top, because every colder one was thrown out before something warmer came on top. That is why it is called a monotonic stack. Each day goes on once and off at most once, so 2n steps in total, O(n), although there is a `while` in the `for`. Store the index and not the value: with the index you know both, the distance and the temperature. Who is still waiting at the end has no warmer day."],
      c: ["key","Elements wait on the stack for their answer. The newcomer answers all it beats."], on: ["stack"], o: {"mem":{"l":"The next greater one","c":["20, 18, 17 are waiting, 21 comes","17, 18, 20 are popped","days until warmer: 1, 2, 3"],"hl":[2]}},
      f: [["stack","mem","good","17, 18, 20 are popped"]], note: "while stack and t[stack[-1]] < t[i]: j = stack.pop(); wait[j] = i - j", m: ["20, 18, 17 are waiting, 21 comes","17, 18, 20 are popped","days until warmer: 1, 2, 3"] },
    { tag: "CONCEPT", n: "Four variants", h: "Falling or rising, strictly or not?", 
      p: ["The same frame answers four questions. Next greater: the stack falls, pop while the top is smaller. Next smaller: the stack rises, pop while the top is greater. The previous greater one comes for free: after popping, the top of the stack is the nearest earlier element that is greater than the current one. So one pass gives you both neighbours at once, and exactly that is needed in the next step.",
          "The comparison sign decides about equal values. With `<` equal ones stay on the stack and wait for a truly greater one. With `<=` they count as an answer. If a list goes round in a circle, run over it twice with `i % n`, and push only in the first round. If you do not remember which way the stack has to fall, ask: “Whom may the newcomer make superfluous?” For the next greater one, the smaller ones."],
      c: ["key","The newcomer throws out those whose question it answers. What lies below then is its previous greater one."], on: ["stack"], o: {"mem":{"l":"Four variants","c":["next smaller","pop while top > x","the stack rises from bottom to top"],"hl":[2]}},
      f: [["stack","mem","good","pop while top > x"]], note: "previous_greater[i] = stack[-1] if stack else None   # after popping", m: ["next smaller","pop while top > x","the stack rises from bottom to top"],
      table: [["Question","Pop while","Stack from bottom to top"],["next greater","top < x","falls"],["next greater or equal","top <= x","falls strictly"],["next smaller","top > x","rises"]] },
    { tag: "CASE", n: "The largest rectangle", h: "How far does each bar reach?", 
      p: ["Bars of different heights stand side by side: 2, 1, 5, 6, 2, 3. How large is the largest rectangle that fits inside? For each bar take its full height and ask how far it can extend to both sides until a lower one comes. That is the previous smaller and the next smaller one, thus a rising stack. When a bar is popped, both borders are known: on the right the newcomer, on the left the new top of the stack.",
          "The width is `right - left - 1`. If the stack is empty after popping, nothing on the left was lower, so left is −1. For the bars that are still waiting at the end, add a bar of height 0: it pops them all, and no second loop is needed. In the example the answer is 10: bars 5 and 6, height 5, width 2. The follow-up question, the largest rectangle of ones in a matrix, is the same thing for each row with heights from above."],
      c: ["key","On popping, both borders are known. A last bar of 0 empties the stack."], on: ["done"], o: {"mem":{"l":"The largest rectangle","c":["5 is popped by the 2","left 1, right 4, width 2","area 10"],"hl":[2]}},
      f: [["done","mem","good","left 1, right 4, width 2"]], note: "height = h[stack.pop()]; left = stack[-1] if stack else -1; area = height * (i - left - 1)", m: ["5 is popped by the 2","left 1, right 4, width 2","area 10"] },
    { tag: "SOLUTION", n: "Maximum of each window", h: "What does the deque remember?", 
      p: ["Now the open question from the lesson about windows: the largest value in each window of length k. A window can give back a sum, but not a maximum. The solution is a monotonic queue. When a new value comes, throw all smaller ones out at the back. They are older *and* smaller, so they can never again be the maximum. Then append the new one. At the front the index falls out when it has left the window.",
          "The front is always the maximum. Behind it wait those who become the maximum when the front has gone, sorted from large to small. Both ends are needed, therefore a deque. Each index comes once and goes once, so O(n), whatever k is. The heap solution is a bit easier to find: put (−value, index) on it, and before reading throw away what is too old. That costs O(n log n) and is a good first answer in the interview."],
      c: ["key","Older and smaller: never the maximum again, so throw it out at the back."], on: ["queue"], o: {"mem":{"l":"Maximum of each window","c":["1, 3, −1, −3, 5 with k = 3","5 throws out −3, −1, 3","the maxima: 3, 3, 5"],"hl":[2]}},
      f: [["queue","mem","good","5 throws out −3, −1, 3"]], note: "while q and a[q[-1]] <= x: q.pop()", m: ["1, 3, −1, −3, 5 with k = 3","5 throws out −3, −1, 3","the maxima: 3, 3, 5"] },
    { tag: "CONCEPT", n: "Two stacks, one queue", h: "How does the order turn round?", 
      p: ["A popular question: build a queue out of two stacks. New elements go on `inbox`. If somebody wants to take one, take from `outbox`. If that is empty, pour all of `inbox` over: pop one after the other and push it on `outbox`. In doing so the order turns round, and the oldest now lies on top. Important: pour only when `outbox` is empty, or the order gets mixed up.",
          "A single `popleft` can cost O(n), if it has to pour. But each element is pushed twice and popped twice in its whole life. So over all calls it is O(1) per element, amortised, as with `append`. The interviewer wants to hear this word. The reverse question, a stack made of queues, exists too, but it is less elegant. A stack that also knows its minimum in O(1) is in the module “Classic Python Coding Questions”."],
      c: ["key","Pour only when `outbox` is empty. Each element moves at most once: amortised O(1)."], on: ["queue"], o: {"mem":{"l":"Two stacks, one queue","c":["push 1, 2, 3, then take","inbox is poured: 3, 2, 1 with 1 on top","1"],"hl":[2]}},
      f: [["queue","mem","good","inbox is poured: 3, 2, 1 with 1 on top"]], note: "if not self.outbox: while self.inbox: self.outbox.append(self.inbox.pop())", m: ["push 1, 2, 3, then take","inbox is poured: 3, 2, 1 with 1 on top","1"] },
    { tag: "THEORY", n: "Expressions", h: "How does a program calculate 3 + 4 * 2?", 
      p: ["In the notation “3 4 2 * +” an operator stands behind its two numbers. It needs no brackets, and with a stack it is quickly calculated: put numbers on, at an operator take two off, calculate, put the result on. The order of the two matters for `-` and `/`: the first one popped is the right one, `b = pop(); a = pop(); a - b`. For normal notation you need a second stack for operators that wait until a weaker one comes.",
          "This is no toy. The interpreter of Python works like this: `LOAD_FAST`, `BINARY_OP` and `CALL` put values on a stack and take them off, `dis.dis` shows it. Your browser’s back button, undo in an editor, and the call stack of functions are stacks as well. If you replace a recursion by a loop, you need a list as a stack, since that is exactly what the interpreter did for you before. You will see it in the next lesson."],
      c: ["key","Numbers wait on the stack, the operator takes two. The first popped one is the right operand."], on: ["stack"], o: {"mem":{"l":"Expressions","c":["3 4 2 * +","4 * 2 = 8, then 3 + 8","11"],"hl":[2]}},
      f: [["stack","mem","good","4 * 2 = 8, then 3 + 8"]], note: "b, a = stack.pop(), stack.pop(); stack.append(a - b)", m: ["3 4 2 * +","4 * 2 = 8, then 3 + 8","11"] },
    { tag: "TRADE-OFF", n: "Stack, heap or two passes?", h: "When is the monotonic stack the wrong choice?", 
      p: ["It fits if each element looks for the *nearest* one that is greater or smaller. If you want the greatest of all behind it, one pass from the right with a running maximum is enough. If you need the k largest, take a heap. If the queries come in any order and the data is fixed, one builds a table beforehand. The sentence that gives the stack away is “the next one that …”, “how long until …”, “how far can it reach”.",
          "Some tasks hide it. “Stock span”: for how many days in a row was the price not higher than today? That is the previous greater one. “Remove k digits so that the number becomes as small as possible”: a newcomer throws out larger digits before it, as long as k allows. “Trapped rain”: with a stack it works too, although two pointers are more elegant. So ask in every array task: does a newcomer make earlier elements superfluous?"],
      c: ["key","“The next one that is greater or smaller”: monotonic stack. “The greatest of all”: running maximum."], on: ["done"], o: {"mem":{"l":"Stack, heap or two passes?","c":["remove 3 digits from 1432219","4, 3 and a 2 are thrown out","1219"],"hl":[2]}},
      f: [["done","mem","good","4, 3 and a 2 are thrown out"]], note: "while stack and k and stack[-1] > digit: stack.pop(); k -= 1", m: ["remove 3 digits from 1432219","4, 3 and a 2 are thrown out","1219"] },
    { tag: "INTERVIEW", n: "Why is it linear?", h: "How do you convince the interviewer?", 
      p: ["“You have a while in a for. Is that not O(n²)?” The answer is a bill. “Each index is pushed exactly once. It can be popped at most once, since after that it is gone. So the while loop runs at most n times over the *whole* program, not per round. Together at most 2n steps.” It is good if you can also give the worst single step: the last element can empty the whole stack, n steps at once, but then n cheap ones came before it.",
          "Then show the invariant: “From bottom to top the values fall, and each index on the stack still has no answer.” With this sentence you can check each line: does it hold before the loop, after popping, after pushing? And ask about the edges: equal values, an empty list, a list that only falls, in which nobody gets an answer. For a list that only rises, the stack never has more than one element."],
      c: ["key","Bill: n pushes, at most n pops. Invariant: the stack falls, and all on it are still waiting."], on: ["done"], o: {"mem":{"l":"Why is it linear?","c":["5, 4, 3, 2, 9","the 9 pops four at once","before that there were four rounds without a pop"],"hl":[2]}},
      f: [["done","mem","good","the 9 pops four at once"]], note: "# invariant: t[stack[0]] >= t[stack[1]] >= ... ; all unanswered", m: ["5, 4, 3, 2, 9","the 9 pops four at once","before that there were four rounds without a pop"] },
    { tag: "RECAP", n: "Who waits for whom?", h: "What do you keep?", 
      p: ["The checker for the configuration now names the position of the wrong bracket, and at the end the position of the one that was never closed. The stack made it possible, because it stores the order in which things were opened. The rest of the lesson was one single idea in several forms: elements wait on a stack or in a deque until somebody comes who answers them or makes them superfluous. Each comes once, each goes once.",
          "Before you write, answer three questions. Who waits? Whom does the newcomer throw out, the smaller or the larger ones, and what about equal ones? What do I know at the moment of popping? With the next greater one it is the answer itself, with the rectangle both borders, with the window the maximum at the front. In the next lesson the stack disappears from view, for recursion lets Python keep it."],
      c: ["key","Who waits, whom does the newcomer throw out, what is known when popping?"], on: ["done"], o: {"mem":{"l":"Who waits for whom?","c":["next greater","falling stack of indexes","O(n) time, O(n) space"],"hl":[2]}},
      f: [["done","mem","good","falling stack of indexes"]], note: "for i, x in enumerate(a): while stack and a[stack[-1]] < x: answer[stack.pop()] = x", m: ["next greater","falling stack of indexes","O(n) time, O(n) space"],
      table: [["Task","Waiting on it","Known when popping"],["brackets","opened ones","the partner"],["next greater","those without an answer","the answer"],["largest rectangle","bars that may still grow","both borders"],["window maximum","possible later maxima","it is superfluous"]] },
  ],
  code: { title: 'PYTHON', name: "stacks.py", src: `def check(text):
    pairs, stack = {")": "(", "]": "[", "}": "{"}, []
    for i, ch in enumerate(text):
        if ch in "([{":
            stack.append((ch, i))
        elif ch in pairs:
            if not stack or stack[-1][0] != pairs[ch]:
                return f"wrong {ch} at {i}"
            stack.pop()
    return f"{stack[-1][0]} at {stack[-1][1]} is never closed" if stack else "fine"

for text in ("{[()]}", "([)]", ")", "a(b[c]"):
    print(f"{text:8}", check(text))

def days_until_warmer(t):
    wait, stack = [0] * len(t), []            # indexes that still wait
    for i, x in enumerate(t):
        while stack and t[stack[-1]] < x:
            j = stack.pop()
            wait[j] = i - j
        stack.append(i)
    return wait

print(days_until_warmer([20, 18, 17, 21, 19, 23]))

def largest_rectangle(h):
    best, stack = 0, []
    for i, x in enumerate(h + [0]):           # the 0 empties the stack
        while stack and h[stack[-1]] > x:
            height = h[stack.pop()]
            left = stack[-1] if stack else -1
            best = max(best, height * (i - left - 1))
        stack.append(i)
    return best

print(largest_rectangle([2, 1, 5, 6, 2, 3]), largest_rectangle([]))

def calculate(text):
    ops = {"+": lambda a, b: a + b, "-": lambda a, b: a - b, "*": lambda a, b: a * b}
    stack = []
    for word in text.split():
        if word in ops:
            b, a = stack.pop(), stack.pop()   # the first popped one is the right one
            stack.append(ops[word](a, b))
        else:
            stack.append(int(word))
    return stack.pop()

print(calculate("3 4 2 * +"), calculate("10 4 -"))`, out: `{[()]}   fine
([)]     wrong ) at 2
)        wrong ) at 0
a(b[c]   ( at 1 is never closed
[3, 2, 1, 2, 1, 0]
10 0
11 6
` },
  codes: [{ title: 'PYTHON', name: "queues.py", src: `from collections import deque

def window_max(a, k):
    q, result = deque(), []                   # indexes, values fall from front to back
    for i, x in enumerate(a):
        while q and a[q[-1]] <= x:
            q.pop()                           # older and smaller: superfluous
        q.append(i)
        if q[0] == i - k:
            q.popleft()                       # has left the window
        if i >= k - 1:
            result.append(a[q[0]])
    return result

print(window_max([1, 3, -1, -3, 5, 3, 6, 7], 3))

class Queue:
    """A queue made of two stacks."""
    def __init__(self):
        self.inbox, self.outbox, self.moves = [], [], 0
    def put(self, x):
        self.inbox.append(x)
    def get(self):
        if not self.outbox:                   # only when it is empty
            while self.inbox:
                self.outbox.append(self.inbox.pop())
                self.moves += 1
        return self.outbox.pop()

q = Queue()
for x in (1, 2, 3):
    q.put(x)
first = q.get()
q.put(4)
print(first, q.get(), q.get(), q.get(), "- moves:", q.moves)

def smallest_number(digits, k):
    stack = []
    for d in digits:
        while stack and k and stack[-1] > d:
            stack.pop()
            k -= 1
        stack.append(d)
    return "".join(stack[:len(stack) - k]).lstrip("0") or "0"

print(smallest_number("1432219", 3), smallest_number("10200", 1), smallest_number("12", 2))`, out: `[3, 3, 5, 5, 6, 7]
1 2 3 4 - moves: 4
1219 200 0
` }],
  quiz: [["Why are three counters not enough to check `([)]`?",["They need too much memory","They know how many are open, but not in which order","They cannot count to zero"],1,"The stack stores the order in which the brackets were opened."],["Next greater element: which elements does a newcomer pop?",["all smaller ones on top of the stack","all greater ones","only the top one, always"],0,"It is the answer for exactly these. What lies below is greater and goes on waiting."],["Maximum of each window with a deque: why may smaller ones at the back be thrown out?",["They have left the window","The deque would become too long","They are older and smaller than the newcomer, so they are never the maximum again"],2,"The newcomer stays in the window longer than they do."]],
  cheat: ["Stack: `list` with `append`, `pop()`, `[-1]`. Queue: `deque` with `append`, `popleft()`.","Brackets: push the opening one, pop and compare at the closing one, empty at the end.","Next greater: `while stack and a[stack[-1]] < x:` pop, the newcomer is the answer.","After popping, the top is the previous greater one. Store indexes.","Largest rectangle: rising stack, width `i - left - 1`, add a bar of 0.","Window maximum: deque of indexes, throw smaller ones out at the back, old ones at the front.","Queue of two stacks: pour only if `outbox` is empty; amortised O(1).","Why O(n): each element is pushed once and popped at most once."],
}),
/* == end stacks-queues == */
/* == linked-lists == */
'linked-lists': lesson({
  min: 32,
  learn: ["Write a node class and walk along a chain","Reverse a list with three names, and explain each line","Remove special cases with a dummy node","Merge two sorted lists by changing links only","Find the middle, a cycle and its entrance","Say when Python code really needs a linked list"],
  met: ["Input", "Operation", "Result"],
  boxes: [["head","head","bolt","first node"],["node","Node","layers","value and next"],["prev","prev","clock","the one before"],["tail","None","lock","the end"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "The playlist", h: "What changes if elements do not lie side by side?", 
      p: ["A music player has a playlist, and songs are often put in and taken out in the middle. In a Python list each of these changes moves all songs behind it. A linked list is built differently: each song is an object of its own, a node, and holds a link to the next one. If you want to insert something, you bend two links, and nothing moves. The price: there is no `songs[500]`, you must walk there.",
          "In daily Python work you hardly ever write a linked list yourself. In interviews it is still a favourite, and for a good reason: it tests whether you can think in names and references. Nothing in these tasks is mathematically difficult. But one line in the wrong order, and half of the list is gone, because nobody refers to it any more. This lesson gives you the few movements from which all these tasks are made."],
      c: ["key","A linked list is a chain of objects. You change links, not places."], on: ["node"], o: {"mem":{"l":"The playlist","c":["insert in the middle","list: move everything behind it","linked: two links"],"hl":[2]}},
      f: [["node","mem","good","list: move everything behind it"]], note: "class Node: def __init__(self, value, next=None): ...", m: ["insert in the middle","list: move everything behind it","linked: two links"] },
    { tag: "THEORY", n: "Node and head", h: "How does Python build a chain?", 
      p: ["A node has two attributes, `value` and `next`. The last one has `next = None`. The whole list is known only by one name, `head`, the reference to the first node. `head = Node(1, Node(2, Node(3)))` builds three objects. An empty list is simply `None`, and that is the reason for many special cases: a function that takes a head must be able to cope with None.",
          "You walk with a second name: `node = head`, then `while node: … node = node.next`. This assignment does not change the list, it only moves the name on to the next object. `node.next = x`, on the other hand, changes the chain itself. Keep these two apart, and the topic loses its horror: to the left of the equals sign stands either a name, then only your finger moves, or an attribute, then an arrow is bent."],
      c: ["key","`node = node.next` moves your finger. `node.next = x` bends an arrow."], on: ["head"], o: {"mem":{"l":"Node and head","c":["head → 1 → 2 → 3 → None","node = node.next, three times","node is None, the list is unchanged"],"hl":[2]}},
      f: [["head","mem","good","node = node.next, three times"]], note: "while node: print(node.value); node = node.next", m: ["head → 1 → 2 → 3 → None","node = node.next, three times","node is None, the list is unchanged"] },
    { tag: "SOLUTION", n: "Reversing", h: "How do I turn all arrows round?", 
      p: ["The classic. 1 → 2 → 3 shall become 3 → 2 → 1, without new nodes. Each arrow must be turned round, and for that each node needs to know its predecessor. So take three names: `prev` (at first None), `node`, and in the loop `after`, which remembers the rest. In each round four steps: remember the rest, turn the arrow, move `prev` on, move `node` on. At the end `prev` stands on the new head.",
          "Why `after`? With `node.next = prev` the link to the rest is overwritten. Without a second name for it, the rest is lost, and in Python it is then even deleted at once, because its reference count falls to 0. The most frequent mistake comes at the very end: whoever returns `head` returns the old first node, which is now the last, so a list with one element. `prev` is right. O(n) time, O(1) space."],
      c: ["key","Remember the rest, turn the arrow, move both on. Return `prev`."], on: ["prev"], o: {"mem":{"l":"Reversing","c":["1 → 2 → 3","each arrow is turned to prev","3 → 2 → 1, head is the old last node"],"hl":[2]}},
      f: [["prev","mem","good","each arrow is turned to prev"]], note: "after = node.next; node.next = prev; prev = node; node = after", m: ["1 → 2 → 3","each arrow is turned to prev","3 → 2 → 1, head is the old last node"] },
    { tag: "PROBLEM", n: "One line of tuples", h: "Why does node.next, prev, node = … go wrong?", 
      p: ["Python can write the four lines in one: `node.next, prev, node = prev, node, node.next`. On the right everything is evaluated first, so all old values are safe, and no `after` is needed. That is correct and elegant. But the left side is worked through from left to right. In `node, prev, node.next = node.next, node, prev` the name `node` is changed first, and `node.next` then means the next of the *new* node.",
          "So with tuple assignment the attribute must stand in front of the name that it uses. This is a real trap in interviews, since both lines look the same at first sight, and the second one ends with an AttributeError at the last node: 'NoneType' object has no attribute 'next'. If you are not completely sure, write the four lines. Nobody takes points away for clear code, and you can explain it line by line."],
      c: ["warn","In a tuple assignment the targets are set from left to right. `node.next` must come before `node`."], bad: ["node"], o: {"mem":{"l":"One line of tuples","c":["node, prev, node.next = …","node is already the next one","the wrong arrow is bent"],"hl":[2]}},
      f: [["node","mem","bad","node is already the next one"]], note: "node.next, prev, node = prev, node, node.next   # right", m: ["node, prev, node.next = …","node is already the next one","the wrong arrow is bent"] },
    { tag: "CONCEPT", n: "The dummy node", h: "How do special cases at the head disappear?", 
      p: ["“Remove all nodes with the value x.” In the middle this is easy: `prev.next = node.next`. But if the first node has the value x, there is no `prev`, and `head` itself must change. That leads to an `if` at the beginning, then a loop for several x at the front, and then the ordinary loop. The dummy removes all that: place an additional node in front, `dummy = Node(None, head)`.",
          "Now every real node has a predecessor, and all are treated the same. At the end return `dummy.next`, whatever it may be. If everything was removed, that is None, and it is right as well. The same trick helps whenever you build a list: `tail = dummy`, then hang on with `tail.next = node; tail = node`, without the question whether the list is still empty. It costs one object and saves half of the branches."],
      c: ["key","A dummy in front gives every node a predecessor. Return `dummy.next`."], on: ["head"], o: {"mem":{"l":"The dummy node","c":["7 → 7 → 3, remove 7","the dummy is prev for the first one too","3"],"hl":[2]}},
      f: [["head","mem","good","the dummy is prev for the first one too"]], note: "dummy = Node(None, head); prev = dummy; ...; return dummy.next", m: ["7 → 7 → 3, remove 7","the dummy is prev for the first one too","3"] },
    { tag: "SOLUTION", n: "Merging", h: "How do two sorted chains become one?", 
      p: ["Two sorted playlists shall become one sorted list. Take a dummy and a `tail` that always stands at the end of the finished part. Compare the two first nodes, hang the smaller one on, and move on in that list. If one is empty, hang on the rest of the other one in a single step: `tail.next = a or b`. With arrays you would have to copy the rest, here one link is enough.",
          "No new nodes are made, only links change: O(n + m) time, O(1) space. Use `<=` in the comparison, so that with equal values the one from the first list comes first, then the merge is stable. This merge is also the heart of merge sort, and for linked lists that is the best sorting method, because it needs no access by index. The large sister of the task, k sorted lists, takes a heap for the comparison."],
      c: ["key","Dummy and tail, hang on the smaller one, at the end the rest with one link."], on: ["node"], o: {"mem":{"l":"Merging","c":["1 → 4 and 2 → 3 → 9","the smaller first node each time","1 → 2 → 3 → 4 → 9"],"hl":[2]}},
      f: [["node","mem","good","the smaller first node each time"]], note: "tail.next = a or b   # the rest, in one step", m: ["1 → 4 and 2 → 3 → 9","the smaller first node each time","1 → 2 → 3 → 4 → 9"] },
    { tag: "CONCEPT", n: "Two distances", h: "How do I remove the third from the end in one pass?", 
      p: ["“Remove the n-th node from the end.” The length is not known. In two passes it is easy: count, then walk to length − n. In one pass take two pointers with a fixed distance. `fast` goes n steps ahead. Then both walk together. When `fast` is at the end, `slow` stands n in front of it. If both start at the dummy, `slow` stops at the predecessor, and that is exactly the one you need for removing.",
          "The other variant is different speed. `slow` one step, `fast` two: when `fast` is at the end, `slow` is in the middle. With an even number there are two middles, and the condition of the loop decides which one you get. `while fast and fast.next` gives the second one. For splitting in merge sort you need the first one, so that both halves become smaller. Try it with two nodes, that shows the difference at once."],
      c: ["key","Fixed distance: from the end. Double speed: the middle."], on: ["prev"], o: {"mem":{"l":"Two distances","c":["1 → 2 → 3 → 4 → 5, n = 2","fast is 2 ahead of slow","4 is removed"],"hl":[2]}},
      f: [["prev","mem","good","fast is 2 ahead of slow"]], note: "for _ in range(n): fast = fast.next", m: ["1 → 2 → 3 → 4 → 5, n = 2","fast is 2 ahead of slow","4 is removed"] },
    { tag: "THEORY", n: "The cycle", h: "How do I notice that a list has no end?", 
      p: ["If the last node refers back to an earlier one, every `while node` runs for ever. The solution with a set of visited nodes is correct, O(n) space. Floyd’s solution needs none: `slow` one step, `fast` two. Without a cycle `fast` finds None. With a cycle both get into it, and from then on the distance shrinks by one in each round. So they meet, after at most one trip round for `slow`.",
          "Compare with `is`, not with `==`. The question is whether it is the same node, not whether the values are equal, and a playlist may contain the same song twice. In Python cycles have a second meaning. A doubly linked list consists of nothing but cycles, node A to B and back, so reference counting alone does not free it. The garbage collector has to do it. More about this in the module “CPython from the Inside”."],
      c: ["key","Different speeds must meet in a cycle. Compare the nodes with `is`."], on: ["node"], o: {"mem":{"l":"The cycle","c":["1 → 2 → 3 → 4 → back to 2","slow 1 step, fast 2","they meet at 4"],"hl":[2]}},
      f: [["node","mem","good","slow 1 step, fast 2"]], note: "if slow is fast: return True", m: ["1 → 2 → 3 → 4 → back to 2","slow 1 step, fast 2","they meet at 4"] },
    { tag: "THEORY", n: "The entrance", h: "Why does starting again at the head find it?", 
      p: ["The hard follow-up question: at which node does the cycle begin? Let the way from the head to the entrance have a steps. The pointers meet b steps behind the entrance, and the cycle has c nodes. `slow` has gone a + b, `fast` twice as much, and the difference consists of full circles: a + b = k · c. So a = k · c − b. In words: from the meeting point, a more steps lead exactly to the entrance.",
          "And from the head it is also a steps to the entrance. So put one pointer back to the head and let both walk with one step each: they meet at the entrance. You do not have to produce this proof fluently, but you should be able to name the one sentence: “slow has gone a multiple of the length of the cycle.” The task with the double number from the lesson “Arrays & Two Pointers” is the same thing in disguise."],
      c: ["key","After the meeting: one back to the head, both with one step. They meet at the entrance."], on: ["head"], o: {"mem":{"l":"The entrance","c":["a = 1, b = 2, c = 3","a + b is a multiple of c","the entrance after 1 more step"],"hl":[2]}},
      f: [["head","mem","good","a + b is a multiple of c"]], note: "slow = head; while slow is not fast: slow, fast = slow.next, fast.next", m: ["a = 1, b = 2, c = 3","a + b is a multiple of c","the entrance after 1 more step"] },
    { tag: "CASE", n: "Palindrome", h: "How do the building blocks fit together?", 
      p: ["“Is the list a palindrome, in O(1) space?” Here you combine three movements that you already know. Find the middle with slow and fast. Reverse the second half. Then walk from both ends at the same time and compare. O(n) time and no list as a copy. Whoever first says “I would copy the values into a list and compare it with its reverse” has a correct answer in O(n) space, and a good starting point.",
          "Other tasks are built in the same way. “Reorder to first, last, second, second-last …”: middle, reverse, merge alternately. “Reverse in groups of k”: reverse pieces and link them with a dummy. “Rotate by k”: close it to a ring and cut it at another place. So do not learn twenty solutions, but five movements: walk, reverse, dummy, distance, speed. And say in the end that you have changed the list, and whether you should restore it."],
      c: ["key","Hard list tasks are three easy ones in a row: middle, reverse, compare or merge."], on: ["tail"], o: {"mem":{"l":"Palindrome","c":["1 → 2 → 2 → 1","reverse the second half: 1 → 2","equal at each step: a palindrome"],"hl":[2]}},
      f: [["tail","mem","good","reverse the second half: 1 → 2"]], note: "middle → reverse(middle) → compare", m: ["1 → 2 → 2 → 1","reverse the second half: 1 → 2","equal at each step: a palindrome"] },
    { tag: "TRADE-OFF", n: "list, deque, linked", h: "When is a linked list the right one?", 
      p: ["In Python a linked list of your own is mostly slower than a `list`, even when inserting. A node is an object of about 50 bytes, scattered in memory, and each step is a jump. `list.insert` in the middle is O(n), but it moves 8-byte addresses in one block, and a million of them take less than a millisecond. Finding the place in the linked list is O(n) as well, and in the slow interpreter.",
          "It pays off if you already hold the node: then removing is O(1), as in the LRU cache. For both ends there is `collections.deque`, written in C, a linked list of blocks with 64 places each. For the order of insertion with fast removal there are `dict` and `OrderedDict`. So the honest answer in an interview is: “In Python I take a deque. A linked list of my own only if I keep references to nodes and remove them in the middle.”"],
      c: ["key","A linked list wins only if you already hold the node. Otherwise `list` or `deque`."], on: ["node"], o: {"mem":{"l":"list, deque, linked","c":["remove a known node","list: O(n), linked: O(1)","that is what the LRU cache lives on"],"hl":[2]}},
      f: [["node","mem","good","list: O(n), linked: O(1)"]], note: "collections.deque   # linked blocks of 64 places, in C", m: ["remove a known node","list: O(n), linked: O(1)","that is what the LRU cache lives on"],
      table: [["Operation","list","linked list"],["element number i","O(1)","O(n)"],["insert at the front","O(n)","O(1)"],["insert behind a known node","O(n)","O(1)"],["memory per element","8 bytes + object","a whole node + object"]] },
    { tag: "INTERVIEW", n: "Drawing first", h: "How do you avoid lost nodes?", 
      p: ["Draw three nodes with arrows before you write anything. Number the arrows in the order in which you will bend them. The rule is: an arrow may only be bent if you have another name for what it pointed to. Say this aloud, and the interviewer sees that you control the thing. Then write, and walk through your own drawing with the code, line by line, with a finger for each name.",
          "Test four cases by hand: the empty list, one node, two nodes, and the case where the head itself changes. Nearly all mistakes sit there. Typical messages are `'NoneType' object has no attribute 'next'`, then a check for None is missing, and a loop that never ends, then an old arrow still points back. After reversing or splitting the last node needs `next = None`, or you have built a cycle."],
      c: ["key","Draw, number the arrows, and never bend one whose target has no other name."], on: ["prev"], o: {"mem":{"l":"Drawing first","c":["before you write","0, 1, 2 nodes, head changes","four cases, nearly all errors"],"hl":[2]}},
      f: [["prev","mem","good","0, 1, 2 nodes, head changes"]], note: "while fast and fast.next:   # protects both steps", m: ["before you write","0, 1, 2 nodes, head changes","four cases, nearly all errors"] },
    { tag: "RECAP", n: "Five movements", h: "What do you keep?", 
      p: ["A linked list is a chain of nodes, known by the name of the first one. Walking moves a name, changing bends an arrow. With five movements you can solve nearly all tasks: walk with `while node`, reverse with three names, avoid special cases with a dummy, keep a fixed distance between two pointers, or give them different speeds. For everything hard you combine two or three of them.",
          "For real programs remember the other half. In Python the built-in types are nearly always the better choice: `list` for access, `deque` for both ends, `dict` for finding. But the way of thinking stays useful, for trees and graphs consist of the same nodes and links, only with more than one arrow each. The next lesson continues with the two structures that take elements only at the ends: stack and queue."],
      c: ["key","Walk, reverse, dummy, distance, speed. Everything else is a combination."], on: ["tail"], o: {"mem":{"l":"Five movements","c":["reverse","three names, one pass","O(n) time, O(1) space"],"hl":[2]}},
      f: [["tail","mem","good","three names, one pass"]], note: "return prev   |   return dummy.next", m: ["reverse","three names, one pass","O(n) time, O(1) space"],
      table: [["Task","Movement"],["remove, merge, build","dummy node"],["n-th from the end","fixed distance"],["middle, cycle","double speed"],["palindrome, reorder","middle, then reverse"]] },
  ],
  code: { title: 'PYTHON', name: "chain.py", src: `class Node:
    def __init__(self, value, next=None):
        self.value, self.next = value, next

def build(values):
    dummy = tail = Node(None)
    for v in values:
        tail.next = Node(v)
        tail = tail.next
    return dummy.next

def show(node):
    parts = []
    while node:
        parts.append(str(node.value))
        node = node.next
    return " → ".join(parts + ["None"])

def reverse(head):
    prev, node = None, head
    while node:
        after = node.next       # remember the rest
        node.next = prev        # turn the arrow
        prev, node = node, after
    return prev                 # the new head

def remove_all(head, value):
    dummy = Node(None, head)
    prev = dummy
    while prev.next:
        if prev.next.value == value:
            prev.next = prev.next.next
        else:
            prev = prev.next
    return dummy.next

def merge(a, b):
    dummy = tail = Node(None)
    while a and b:
        if a.value <= b.value:
            tail.next, a = a, a.next
        else:
            tail.next, b = b, b.next
        tail = tail.next
    tail.next = a or b          # the rest in one step
    return dummy.next

print(show(build([1, 2, 3])), "|", show(reverse(build([1, 2, 3]))))
print(show(remove_all(build([7, 7, 3, 7]), 7)), "|", show(remove_all(build([7]), 7)))
print(show(merge(build([1, 4]), build([2, 3, 9]))))`, out: `1 → 2 → 3 → None | 3 → 2 → 1 → None
3 → None | None
1 → 2 → 3 → 4 → 9 → None
` },
  codes: [{ title: 'PYTHON', name: "pointers.py", src: `class Node:
    def __init__(self, value, next=None):
        self.value, self.next = value, next

def cycle_entrance(head):
    slow = fast = head
    while fast and fast.next:
        slow, fast = slow.next, fast.next.next
        if slow is fast:
            print("  met at", slow.value)
            slow = head
            while slow is not fast:
                slow, fast = slow.next, fast.next
            return slow
    return None

nodes = [Node(v) for v in (1, 2, 3, 4)]
for a, b in zip(nodes, nodes[1:]):
    a.next = b
print("cycle:", cycle_entrance(nodes[0]))
nodes[-1].next = nodes[1]                # 4 → 2
print("entrance:", cycle_entrance(nodes[0]).value)
nodes[-1].next = None

def middle(head):
    slow = fast = head
    while fast and fast.next:
        slow, fast = slow.next, fast.next.next
    return slow

def drop_from_end(head, n):
    dummy = Node(None, head)
    slow = fast = dummy
    for _ in range(n):
        fast = fast.next
    while fast.next:
        slow, fast = slow.next, fast.next
    slow.next = slow.next.next
    return dummy.next

print("middle:", middle(nodes[0]).value)
node, left = drop_from_end(nodes[0], 2), []
while node:
    left.append(node.value)
    node = node.next
print("without the second from the end:", left)`, out: `cycle: None
  met at 4
entrance: 2
middle: 3
without the second from the end: [1, 2, 4]
` }],
  quiz: [["Reversing a list: what do you return?",["`head`","`node`","`prev`"],2,"node is None at the end, and head is the old first node, now the last."],["What is a dummy node good for?",["It saves memory","It gives the first node a predecessor, so special cases disappear","It marks the end"],1,"Return dummy.next, also if the head was removed."],["Slow and fast pointers: what do you compare in the search for a cycle?",["the nodes, with `is`","the values, with `==`","the ids of the values"],0,"Equal values may occur twice in a list without a cycle."]],
  cheat: ["`node = node.next` moves a finger, `node.next = x` bends an arrow.","Reverse: `after = node.next; node.next = prev; prev, node = node, after`; return `prev`.","In one line only as `node.next, prev, node = prev, node, node.next`.","Dummy in front, return `dummy.next`: no special case for the head.","Merge: hang on the smaller one, then `tail.next = a or b`.","n-th from the end: two pointers with the distance n.","Cycle: 1 step and 2 steps, compare with `is`; entrance: one back to the head.","In real programs: `list`, `deque`, `OrderedDict`."],
}),
/* == end linked-lists == */
/* == recursion-backtracking == */
'recursion-backtracking': lesson({
  min: 34,
  learn: ["Write a recursion from its base case and one smaller step","Explain the recursion limit and replace a recursion by a loop","Generate subsets, permutations and combinations with one frame","Avoid the shared list that spoils all results","Prune early, and explain it with the N queens","Estimate how many results there are before you write"],
  met: ["Input", "Operation", "Result"],
  boxes: [["call","Call","code","one level"],["path","Path","layers","choices so far"],["choice","Choices","search","what may come next?"],["result","Results","check","copies"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "The backpack", h: "Which combinations of items fit?", 
      p: ["A hiker has a list of items with weights and wants to see all combinations that weigh exactly 10 kilos. With three items one could write three loops inside each other. But how many loops do you write if the number of items is only known when the program runs? This is the point at which loops end and recursion begins: a function that makes one decision and leaves the rest to itself.",
          "Each item is either in or out. After this decision the same task remains with one item less. If you can describe a task like that, “one step, and then the same thing, only smaller”, the code is nearly written. This lesson first shows recursion alone, then its strongest use, backtracking: choose, go on, take the choice back. With one and the same frame you solve subsets, permutations, sums, Sudoku and the N queens."],
      c: ["key","One decision, then the same task, only smaller. That is recursion."], on: ["choice"], o: {"mem":{"l":"The backpack","c":["3 items, each in or out","2 × 2 × 2","8 combinations"],"hl":[2]}},
      f: [["choice","mem","good","2 × 2 × 2"]], note: "def pack(i, path): ...   # decide about item i, the rest does pack(i + 1, ...)", m: ["3 items, each in or out","2 × 2 × 2","8 combinations"] },
    { tag: "THEORY", n: "Base case and step", h: "What makes a recursion correct?", 
      p: ["Two things are needed. The base case: the smallest task, whose answer is known without a further call. And the step: solve the task with the help of the answer to a smaller one. `def total(items, i=0)`: if `i == len(items)`, the sum is 0. Otherwise it is `items[i] + total(items, i + 1)`. Do not follow all the calls in your head. Believe that the smaller call is right, and check only this one level.",
          "This belief is not laziness but induction, a proof. If the base case is right, and the step turns a right smaller answer into a right larger one, everything is right. Mistakes come from three places: the base case is missing or is never reached, the task does not get smaller, or the result of the smaller call is not returned. The last one is typical in Python: a forgotten `return` gives None without a message."],
      c: ["key","Base case right, step right, task gets smaller: then everything is right."], on: ["call"], o: {"mem":{"l":"Base case and step","c":["total([3, 1, 4])","3 + total([1, 4])","3 + (1 + (4 + 0)) = 8"],"hl":[2]}},
      f: [["call","mem","good","3 + total([1, 4])"]], note: "return 0 if i == len(items) else items[i] + total(items, i + 1)", m: ["total([3, 1, 4])","3 + total([1, 4])","3 + (1 + (4 + 0)) = 8"] },
    { tag: "THEORY", n: "Frames", h: "Where does Python remember what is still to be done?", 
      p: ["Each open call has a frame with its own names and the place where it goes on. With `total` for 1,000 elements, 1,000 frames are open at the same time, since each is waiting for the one below it. That is O(n) memory, though the function stores nothing. Python limits the depth to 1,000 by default and otherwise raises a RecursionError: “maximum recursion depth exceeded”. In interviews mention this number before you are asked.",
          "`sys.setrecursionlimit(10_000)` raises the limit. Since 3.11 calls from Python to Python no longer use the C stack, so this is less dangerous than it was, but it remains a crutch. Python does not optimise tail calls and will not do so, because the traceback would then be incomplete. So use recursion where the depth is small: trees, about log n, or backtracking, as deep as the number of decisions. Not for walking along a list."],
      c: ["warn","Default limit 1,000 frames. Recursion for depth log n or a few hundred, not for a long list."], on: ["call"], o: {"mem":{"l":"Frames","c":["total(range(2000))","one frame per element","RecursionError"],"hl":[2]}},
      f: [["call","mem","good","one frame per element"]], note: "sys.getrecursionlimit()   # 1000", m: ["total(range(2000))","one frame per element","RecursionError"] },
    { tag: "PROBLEM", n: "The same again and again", h: "Why is fib(40) so slow?", 
      p: ["`fib(n) = fib(n - 1) + fib(n - 2)` is right and useless: each call starts two more, and `fib(40)` leads to more than 300 million calls. For `fib(3)` is calculated anew millions of times. The tree of calls grows exponentially, although there are only 41 different tasks in it. If the same smaller tasks return again and again, remember their results: `@functools.cache` above the function, and 41 calls are enough.",
          "This is the borderline between two worlds. If the smaller tasks overlap, it is dynamic programming, the subject of a lesson of its own in “Data Structures & Algorithms: Advanced”. If they are all different, for example with all subsets, nothing can be remembered, and you must really go through everything, only as cleverly as possible. That is backtracking. So the first question for each recursion: do the same arguments occur again? For `cache` the arguments must be hashable, thus a tuple and no list."],
      c: ["key","Same arguments again and again: `@cache`. All different: backtracking."], bad: ["call"], o: {"mem":{"l":"The same again and again","c":["fib(30)","without memory 2,692,537 calls","with @cache 31"],"hl":[2]}},
      f: [["call","mem","bad","without memory 2,692,537 calls"]], note: "@functools.cache", m: ["fib(30)","without memory 2,692,537 calls","with @cache 31"] },
    { tag: "SOLUTION", n: "All subsets", h: "How do I decide item by item?", 
      p: ["The frame of backtracking on the smallest example. `path` holds the choices so far. For item i there are two ways: leave it out and go on with i + 1, or put it into the path, go on, and *take it out again*. When all items are decided, the path is one of the subsets: store a copy. For n items these are 2ⁿ subsets, so O(n · 2ⁿ) with the copying. With 20 items a million, more is hardly possible.",
          "The line that takes back is what the method is named after. All levels share one list, `path`. After the recursive call it must look exactly as before, so that the next branch finds a clean table. `append` before, `pop` after, always as a pair. A different form gives a new list with each call, `pack(i + 1, path + [x])`. Then nothing has to be taken back, but each step copies. For small tasks that is perfectly all right."],
      c: ["key","choose, go on, take back: `append`, call, `pop`."], on: ["choice"], o: {"mem":{"l":"All subsets","c":["items A, B, C","in or out, three times","8 subsets"],"hl":[2]}},
      f: [["choice","mem","good","in or out, three times"]], note: "path.append(items[i]); go(i + 1); path.pop()", m: ["items A, B, C","in or out, three times","8 subsets"] },
    { tag: "PROBLEM", n: "Eight empty lists", h: "Why are all results the same in the end?", 
      p: ["The most frequent mistake: `results.append(path)`. It appends no copy but a reference to the one list that all levels share. At the end of the search the path is empty again, because each `append` was taken back. So the result consists of eight references to the same empty list: `[[], [], [], …]`. While running, everything looks right if you print it, and that makes the search for the error so confusing.",
          "Store a copy: `results.append(path[:])`, `path.copy()` or `tuple(path)`. A related trap is the default argument `def go(i, path=[])`: it exists only once for all calls, so a second call of the function finds the remains of the first. An elegant way out of both is a generator: `yield tuple(path)`, and `yield from go(i + 1)` in the recursion. Then the caller decides how many results are wanted, and nothing has to be stored."],
      c: ["warn","`results.append(path)` stores the same list again and again. Store `path[:]`."], bad: ["result"], o: {"mem":{"l":"Eight empty lists","c":["results.append(path), 8 times","one list, in the end empty","[[], [], [], [], [], [], [], []]"],"hl":[2]}},
      f: [["result","mem","bad","one list, in the end empty"]], note: "results.append(path[:])", m: ["results.append(path), 8 times","one list, in the end empty","[[], [], [], [], [], [], [], []]"] },
    { tag: "SOLUTION", n: "Permutations", h: "What changes if the order matters?", 
      p: ["All orders of A, B, C. Now there is no yes or no per item, but for each place a choice among those not yet used. So a loop stands in the recursion: for each item, if it is not used, take it, mark it, go on, take back both. When the path is as long as the list, it is finished. For n items there are n! orders: 6 for three, 3,628,800 for ten. Beyond ten or eleven it becomes hopeless.",
          "`used` can be a list of booleans or a set of indexes. Use indexes and not values, or equal elements get in each other’s way. If equal elements shall not give duplicate results, sort first and skip an element that is equal to its left neighbour if that one is not used in this path. In real code you take `itertools.permutations`. It treats equal elements as different, too: for \"AAB\" six results, three of them different."],
      c: ["key","Subsets: yes or no per item. Permutations: per place a loop over all that are still free."], on: ["choice"], o: {"mem":{"l":"Permutations","c":["A, B, C","3 × 2 × 1","6 orders"],"hl":[2]}},
      f: [["choice","mem","good","3 × 2 × 1"]], note: "for i in range(n): if not used[i]: ...", m: ["A, B, C","3 × 2 × 1","6 orders"],
      table: [["Question","Number","itertools"],["subsets","2ⁿ","`combinations` for each r"],["orders","n!","`permutations(items)`"],["k out of n, order does not matter","n! / (k! (n − k)!)","`combinations(items, k)`"],["one from each group","product of the sizes","`product(*groups)`"]] },
    { tag: "SOLUTION", n: "Combinations and sums", h: "How do I avoid (A, B) and (B, A)?", 
      p: ["“All combinations of the coins 2, 3, 5 with the sum 8, each coin as often as you like.” If you try all coins at each place, you get 3 + 5 and 5 + 3 as well. The cure is a start index: go on only with the current coin or later ones, `for i in range(start, n)`, and in the recursion hand on `i` (may be used again) or `i + 1` (only once). Then every result is in the order of the list and appears once.",
          "Remember this difference, for nearly all variants of this family are in these few characters. `i`: with repetition. `i + 1`: without. `0`: all orders. For duplicates in the input, for example [1, 1, 2]: sort, and skip `items[i] == items[i - 1]` if `i > start`. The condition `i > start`, and not `i > 0`, is important: the first one on each level may be equal to the one before, for that one was chosen a level higher."],
      c: ["key","Start index: `i` allows repetition, `i + 1` does not, `0` gives all orders."], on: ["choice"], o: {"mem":{"l":"Combinations and sums","c":["coins 2, 3, 5, sum 8","start index prevents 5 + 3","(2, 2, 2, 2), (2, 3, 3), (3, 5)"],"hl":[2]}},
      f: [["choice","mem","good","start index prevents 5 + 3"]], note: "if i > start and items[i] == items[i - 1]: continue", m: ["coins 2, 3, 5, sum 8","start index prevents 5 + 3","(2, 2, 2, 2), (2, 3, 3), (3, 5)"] },
    { tag: "CONCEPT", n: "Pruning", h: "How does the search become faster by a factor of a thousand?", 
      p: ["Whoever first builds everything and then tests is doing too much. If the path already weighs 12 kilos and 10 are wanted, nothing below this branch can fit, for weights are not negative. So stop at once, and you save the whole subtree. The earlier you notice a dead end, the larger the piece that falls away. That is the real difference between backtracking and simply trying everything out.",
          "Three ways to prune. Check the rule at each choice, not at the end. Sort, so that a `break` replaces a `continue`: if this coin is already too large, all later ones are too. And ask for a bound: “Even if I took everything that is left, would I reach the goal?” If not, go back. The worst case remains exponential, and you should say so. But real cases often shrink from millions of steps to a few hundred."],
      c: ["key","Check at each choice. A dead end near the root saves the whole subtree."], on: ["choice"], o: {"mem":{"l":"Pruning","c":["sum 12 already, wanted 10","all below it is pointless","cut the branch"],"hl":[2]}},
      f: [["choice","mem","good","all below it is pointless"]], note: "if items[i] > rest: break   # sorted: all later ones are too large as well", m: ["sum 12 already, wanted 10","all below it is pointless","cut the branch"] },
    { tag: "CASE", n: "N queens", h: "How do eight queens stand without attacking each other?", 
      p: ["On an n × n board n queens shall stand so that none attacks another. In each row there must be exactly one, so the decision per level is: in which column? For the check no board is needed, but three sets: used columns, and the two directions of diagonals. On a falling diagonal `row - col` is constant, on a rising one `row + col`. So the question “is this square attacked?” costs O(1).",
          "Place, note in three sets, on to the next row, take back from three sets. For n = 8 there are 92 solutions. Trying out all placements of eight queens on 64 squares would be over four thousand million cases; with one queen per row and early checking it is about 2,000 placed queens. Here you see both levers at once: a clever choice of the decision makes the tree small, and pruning cuts off what remains."],
      c: ["key","One queen per row, three sets: column, `row - col`, `row + col`."], on: ["path"], o: {"mem":{"l":"N queens","c":["n = 4","row 0: column 1, row 1: column 3, …","2 solutions"],"hl":[2]}},
      f: [["path","mem","good","row 0: column 1, row 1: column 3, …"]], note: "if col in cols or row - col in down or row + col in up: continue", m: ["n = 4","row 0: column 1, row 1: column 3, …","2 solutions"] },
    { tag: "TRADE-OFF", n: "Recursion or loop?", h: "When do I write it with a stack of my own?", 
      p: ["A recursion can always be turned into a loop with a list as a stack. It is worth it if the depth is large: long chains, a graph with a million nodes, deeply nested data from outside, where somebody could provoke a RecursionError on purpose. You push what is to be done, take it off in a loop, and push the next tasks. In return you lose the comfort that after the call the interpreter continues exactly where it was.",
          "For backtracking keep the recursion, since the depth is small and the taking back is easy to read. And before you write it yourself, look at `itertools`: `combinations`, `permutations` and `product` run in C and use hardly any memory. They cannot prune, though. The rule: if you need all of them, itertools. If most of them can be ruled out early, write the search yourself. In the interview show that you know both."],
      c: ["key","Large depth: loop with a stack. All cases: `itertools`. Many dead ends: backtracking."], on: ["call"], o: {"mem":{"l":"Recursion or loop?","c":["chain of 100,000 nodes","recursion: RecursionError","loop with a list as a stack"],"hl":[2]}},
      f: [["call","mem","good","recursion: RecursionError"]], note: "stack = [start]; while stack: node = stack.pop(); stack.extend(children(node))", m: ["chain of 100,000 nodes","recursion: RecursionError","loop with a list as a stack"] },
    { tag: "INTERVIEW", n: "The three questions", h: "How do you begin with a backtracking task?", 
      p: ["Draw the tree of decisions before you write, two levels are enough. Then answer three questions aloud. What is a decision on one level: this item yes or no, or which element at this place? When is a path finished, and what do I store then? When can I stop early? From the answers the code follows line by line, and the interviewer can correct you before you have run in the wrong direction.",
          "After that name the cost. The number of leaves times the work per leaf: subsets O(n · 2ⁿ), permutations O(n · n!), memory O(n) for the path and the stack without the results. If somebody asks for the *number* of solutions or for the *best* one, and not for all, stop and think: perhaps the smaller tasks overlap, and then dynamic programming is much faster. That is a popular trap at the end of such a conversation."],
      c: ["key","What is a decision? When is it finished? When may I stop?"], on: ["result"], o: {"mem":{"l":"The three questions","c":["“all of them” or “how many”","all: backtracking","how many: perhaps dynamic programming"],"hl":[2]}},
      f: [["result","mem","good","all: backtracking"]], note: "# leaves × work per leaf;  space: depth of the tree", m: ["“all of them” or “how many”","all: backtracking","how many: perhaps dynamic programming"] },
    { tag: "RECAP", n: "One frame", h: "What do you keep?", 
      p: ["The hiker gets the list, and the code is about ten lines long. The frame is always the same: if finished, store a copy; for each possible choice: check, choose, go on, take back. What changes is the set of choices. Two branches per item for subsets, all unused ones for permutations, from the start index on for combinations. The rest is pruning, and that decides whether it takes a second or a year.",
          "Check the four typical mistakes at the end. Do I store a copy? Is everything taken back that was changed, the sets too? Does the task get smaller in every branch? And is the number of results at all bearable? Say 2ⁿ or n! aloud, before somebody else does. The next lesson goes the opposite way: there each step does not double the work but halves it."],
      c: ["key","Finished? Store a copy. Otherwise: check, choose, go on, take back."], on: ["path"], o: {"mem":{"l":"One frame","c":["frame","choices and rule are exchanged","subsets, orders, sums, queens"],"hl":[2]}},
      f: [["path","mem","good","choices and rule are exchanged"]], note: "def go(...): if done: store(path[:]); for c in choices: if ok(c): choose(c); go(...); undo(c)", m: ["frame","choices and rule are exchanged","subsets, orders, sums, queens"],
      table: [["Task","Choices on one level","Handed on"],["subsets","item i: out or in","`i + 1`"],["permutations","all unused ones","`used`"],["combinations","from `start` on","`i + 1`"],["with repetition","from `start` on","`i`"],["N queens","free columns of this row","`row + 1`"]] },
  ],
  code: { title: 'PYTHON', name: "backtracking.py", src: `def subsets(items):
    results, path = [], []
    def go(i):
        if i == len(items):
            results.append(path[:])      # a copy!
            return
        go(i + 1)                        # without item i
        path.append(items[i])            # with item i
        go(i + 1)
        path.pop()                       # take it back
    go(0)
    return results

def orders(items):
    used, path = [False] * len(items), []
    def go():
        if len(path) == len(items):
            yield "".join(path)
            return
        for i, x in enumerate(items):
            if not used[i]:
                used[i] = True
                path.append(x)
                yield from go()
                path.pop()
                used[i] = False
    return go()

def change(coins, rest):
    coins, found = sorted(coins), []
    def go(start, rest, path):
        if rest == 0:
            found.append(path)
            return
        for i in range(start, len(coins)):
            if coins[i] > rest:
                break                    # all later ones are too large as well
            go(i, rest - coins[i], path + [coins[i]])
    go(0, rest, [])
    return found

print(subsets("ABC"))
print(list(orders("ABC")))
print(change([2, 3, 5], 8))

def wrong(items):
    results, path = [], []
    def go(i):
        if i == len(items):
            results.append(path)         # no copy
            return
        go(i + 1)
        path.append(items[i])
        go(i + 1)
        path.pop()
    go(0)
    return results

print("without a copy:", wrong("AB"))`, out: `[[], ['C'], ['B'], ['B', 'C'], ['A'], ['A', 'C'], ['A', 'B'], ['A', 'B', 'C']]
['ABC', 'ACB', 'BAC', 'BCA', 'CAB', 'CBA']
[[2, 2, 2, 2], [2, 3, 3], [3, 5]]
without a copy: [[], [], [], []]
` },
  codes: [{ title: 'PYTHON', name: "queens.py", src: `from functools import cache

def queens(n):
    cols, down, up, places, tried = set(), set(), set(), [], 0
    def go(row):
        nonlocal tried
        if row == n:
            yield tuple(places)
            return
        for col in range(n):
            if col in cols or row - col in down or row + col in up:
                continue                 # attacked: do not even begin
            tried += 1
            cols.add(col); down.add(row - col); up.add(row + col)
            places.append(col)
            yield from go(row + 1)
            places.pop()
            cols.remove(col); down.remove(row - col); up.remove(row + col)
    solutions = list(go(0))
    return solutions, tried

for solution in queens(4)[0]:
    print("\\n".join(" ".join("Q" if c == col else "." for c in range(4)) for col in solution), "\\n")
for n in (4, 5, 6):
    found, tried = queens(n)
    print(f"n = {n}: {len(found)} solutions, {tried} queens placed")

calls = 0
def fib(n):
    global calls
    calls += 1
    return n if n < 2 else fib(n - 1) + fib(n - 2)

@cache
def quick(n):
    return n if n < 2 else quick(n - 1) + quick(n - 2)

print(fib(15), "with", calls, "calls;", quick(15), "with", quick.cache_info().misses)`, out: `. Q . .
. . . Q
Q . . .
. . Q . 

. . Q .
Q . . .
. . . Q
. Q . . 

n = 4: 2 solutions, 16 queens placed
n = 5: 10 solutions, 53 queens placed
n = 6: 4 solutions, 152 queens placed
610 with 1973 calls; 610 with 16
` }],
  quiz: [["Why `results.append(path[:])` and not `results.append(path)`?",["A copy is faster","All levels share one list, and in the end it is empty","Lists cannot be stored in lists"],1,"Without a copy all results are references to the same list."],["Combinations with a start index: what do you hand on if each coin may be used again?",["`i`","`i + 1`","`0`"],0,"i + 1 would forbid repetition, 0 would give all orders."],["What makes backtracking faster than trying out everything?",["It uses less memory","It stores results","It leaves a branch as soon as it can no longer succeed"],2,"A dead end near the root saves the whole subtree."]],
  cheat: ["Base case first, then a step that makes the task smaller; do not forget `return`.","Default limit: 1,000 frames; long chains need a loop with a stack.","Same arguments again: `@functools.cache`. All different: backtracking.","Frame: finished → store `path[:]`; else check, choose, go on, take back.","Subsets 2ⁿ, permutations n!, so n ≤ about 20 or 10.","Start index: `i` with repetition, `i + 1` without; duplicates: sort and `i > start`.","Queens: one per row; sets for column, `row - col`, `row + col`.","All cases without pruning: `itertools`."],
}),
/* == end recursion-backtracking == */
/* == binary-search-patterns == */
'binary-search-patterns': lesson({
  min: 32,
  learn: ["Write a binary search whose borders you can justify","Find the first and the last position with one template","Use `bisect_left`, `bisect_right` and `key=`","Search in a rotated list and find the turning point","Search for an answer instead of a value","Recognise the hidden condition: first no, then only yes"],
  met: ["Input", "Operation", "Result"],
  boxes: [["low","low","bolt","left border"],["mid","mid","search","the question"],["high","high","bolt","right border"],["rule","Condition","check","no … no yes … yes"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "The faulty version", h: "In which of 1,000 commits did the error appear?", 
      p: ["Version 1 worked, version 1,000 is broken. Somewhere between the two somebody put the error in. Testing one version takes three minutes. Trying all of them one after the other would take two days. But if version 500 works, the error came later, and 500 versions are settled with one test. After ten tests only one is left, for 2¹⁰ is 1,024. `git bisect` does exactly this.",
          "This is binary search, and the example shows more than the usual one with a sorted list. There are no numbers to compare here, only a question with the answers yes or no: “Is this version broken?” And the answers have an order: first only no, then only yes. We look for the first yes. If you understand binary search in this form, you can solve all variants with a single template, and the famous mistakes at the borders disappear."],
      c: ["key","Binary search finds the first yes in a row of answers: no, no, no, yes, yes."], on: ["rule"], o: {"mem":{"l":"The faulty version","c":["1,000 versions","each test halves the rest","10 tests instead of up to 1,000"],"hl":[2]}},
      f: [["rule","mem","good","each test halves the rest"]], note: "broken(500) → no    broken(750) → yes    broken(625) → ...", m: ["1,000 versions","each test halves the rest","10 tests instead of up to 1,000"] },
    { tag: "SOLUTION", n: "One template", h: "How do I write it so that it is always right?", 
      p: ["`low, high = 0, n`. As long as `low < high`: `mid = (low + high) // 2`. If the condition holds at `mid`, the first yes is at `mid` or further left: `high = mid`. If not, it is further right: `low = mid + 1`. At the end `low == high`, and that is the first yes. If there is none, `low` is n, and that is a clear answer as well. Learn these six lines, and no others.",
          "Why does it always end? `mid` is less than `high`, because it is rounded down. So `high = mid` makes the range smaller, and `low = mid + 1` does too. And why is it right? The invariant: everything to the left of `low` is no, everything from `high` on is yes. It holds at the start, since both parts are empty, and each branch keeps it. When both borders meet, no unknown part is left between them."],
      c: ["key","Left of `low` only no, from `high` on only yes. When they meet, that is the border."], on: ["mid"], o: {"mem":{"l":"One template","c":["low = 0, high = n","yes: high = mid; no: low = mid + 1","low is the first yes"],"hl":[2]}},
      f: [["mid","mem","good","yes: high = mid; no: low = mid + 1"]], note: "while low < high: mid = (low + high) // 2 ...", m: ["low = 0, high = n","yes: high = mid; no: low = mid + 1","low is the first yes"] },
    { tag: "CONCEPT", n: "First and last", h: "Where does 7 begin, where does it end?", 
      p: ["In [2, 5, 7, 7, 7, 9] with duplicates two questions are interesting. Where does the 7 begin? Condition: `a[i] >= 7`, the first yes is index 2. Where does it end? Condition: `a[i] > 7`, the first yes is index 5, so the last 7 stands at 4. The template stays the same, only one sign changes. The number of sevens is the difference, 5 − 2 = 3, in O(log n).",
          "If you search the 6, both conditions give the same index, 2: there is no 6, but this is where it would belong. So always check after the search: `low < len(a) and a[low] == x`. Forgetting the first part gives an IndexError if x is larger than everything. The textbook version with three branches and `return mid` finds just any of the sevens. For duplicates it is of no use, and it needs other borders. So do without it."],
      c: ["key","`>= x` finds the beginning, `> x` the place behind the end."], on: ["low"], o: {"mem":{"l":"First and last","c":["[2, 5, 7, 7, 7, 9], x = 7","first >= 7 and first > 7","2 and 5, so three times"],"hl":[2]}},
      f: [["low","mem","good","first >= 7 and first > 7"]], note: "i = first(lambda i: a[i] >= x); found = i < len(a) and a[i] == x", m: ["[2, 5, 7, 7, 7, 9], x = 7","first >= 7 and first > 7","2 and 5, so three times"] },
    { tag: "CONCEPT", n: "bisect", h: "What does the standard library offer?", 
      p: ["The module `bisect` contains exactly these two: `bisect_left(a, x)` is the first place with `a[i] >= x`, `bisect_right(a, x)` the first with `a[i] > x`. They are written in C. `insort(a, x)` inserts and keeps the order, but costs O(n), since the elements behind it have to move. Finding is O(log n), inserting is not. For many insertions into a large list this is a limit you should name.",
          "Since 3.10 there is `key=`: `bisect_left(orders, 100, key=lambda o: o.total)`. Note that the key is applied to the elements and not to the 100. A typical use is a table with levels: from 50 euros 5 %, from 100 euros 10 %. `rates[bisect_right(limits, amount)]` replaces a chain of ifs. And with a time axis: “which exchange rate was valid at this moment?” is the last entry before it, so `bisect_right(times, t) - 1`."],
      c: ["key","`bisect_left`: first `>=`. `bisect_right`: first `>`. Behind both is the same template."], on: ["mid"], o: {"mem":{"l":"bisect","c":["limits [50, 100], amount 100","bisect_right → 2","the third rate, 10 %"],"hl":[2]}},
      f: [["mid","mem","good","bisect_right → 2"]], note: "rates = [0, 5, 10]; rates[bisect_right([50, 100], amount)]", m: ["limits [50, 100], amount 100","bisect_right → 2","the third rate, 10 %"],
      table: [["Question","Expression"],["first place with `>= x`","`bisect_left(a, x)`"],["first place with `> x`","`bisect_right(a, x)`"],["last place with `<= x`","`bisect_right(a, x) - 1`"],["last place with `< x`","`bisect_left(a, x) - 1`"],["how many from a to b","`bisect_right(v, b) - bisect_left(v, a)`"]] },
    { tag: "PROBLEM", n: "The classic mistakes", h: "Why does the loop never end?", 
      p: ["Mix two templates, and you get an endless loop. With `low <= high` and `high = mid`: if low and high are equal, mid is the same number too, nothing changes any more. Or `low = mid` with two elements: `mid` is rounded down to `low`, and `low` stays where it is. So the pairs are: `low < high` goes with `high = mid` and `low = mid + 1`. The version `low <= high` goes with `high = mid - 1` and `low = mid + 1`.",
          "Three more mistakes. The list is not sorted: no error message, just a wrong answer. A slice in the recursion, `a[mid + 1:]`: it copies, so O(n), and the index is wrong as well. And in other languages `(low + high) / 2` can overflow. In Python integers have no limit, but mention it if the interviewer comes from Java. In Java’s own library this bug lived for nine years, which says something about the difficulty."],
      c: ["warn","`low = mid` with two elements left never ends. One of the two sides needs the + 1."], bad: ["high"], o: {"mem":{"l":"The classic mistakes","c":["low = 3, high = 4","mid = 3, low = mid","3, 4 again, for ever"],"hl":[2]}},
      f: [["high","mem","bad","mid = 3, low = mid"]], note: "# low < high  ↔  high = mid, low = mid + 1", m: ["low = 3, high = 4","mid = 3, low = mid","3, 4 again, for ever"] },
    { tag: "SOLUTION", n: "A rotated list", h: "How do I search in [15, 18, 2, 3, 6, 12]?", 
      p: ["A sorted list was cut somewhere and put together the other way round. Where is the smallest element? Look for a condition with the order no … yes. “Is `a[i]` less than or equal to the last element?” For 15 and 18 no, from the 2 on yes. So the first yes is the smallest element, and the template does it. The comparison with the last element is important. With the first one the case “not rotated at all” would be an exception.",
          "After that you can search in the right half: if x is less than or equal to the last element, then behind the turning point, otherwise in front of it. Two simple searches instead of one with four nested ifs, still O(log n). The popular version in one pass asks each time which half is sorted. It works, but it is much harder to explain. If there are duplicates, for example [2, 2, 2, 0, 2], the condition can fail, and the worst case becomes O(n)."],
      c: ["key","Compare with the last element: first no, then yes. The first yes is the smallest."], on: ["rule"], o: {"mem":{"l":"A rotated list","c":["[15, 18, 2, 3, 6, 12]","a[i] <= 12: no no yes yes yes yes","index 2"],"hl":[2]}},
      f: [["rule","mem","good","a[i] <= 12: no no yes yes yes yes"]], note: "turn = first(0, n - 1, lambda i: a[i] <= a[-1])", m: ["[15, 18, 2, 3, 6, 12]","a[i] <= 12: no no yes yes yes yes","index 2"] },
    { tag: "SOLUTION", n: "Search the answer", h: "How fast must the machine run?", 
      p: ["Several orders with 3, 6, 7 and 11 units, and 8 hours of time. The machine works through at most k units per hour, and only one order per hour. What is the smallest k that is enough? There is no list in which one could search. But there is a question with an order: “Is speed k enough?” For small k no, from some point on always yes, since faster is never worse. We look for the first yes.",
          "So the template runs over the numbers from 1 to 11, and the condition is a small function: `sum(ceil(x / k) for x in orders) <= 8`. For k = 3 it is 1 + 2 + 3 + 4 = 10, too much, for k = 4 it is 1 + 2 + 2 + 3 = 8, enough. The answer is 4. The cost is O(n · log M), with M as the largest value. This way of thinking is called binary search on the answer, and it solves an astonishing number of hard tasks."],
      c: ["key","If “is k enough?” changes only once from no to yes, search k by halving."], on: ["mid"], o: {"mem":{"l":"Search the answer","c":["orders 3, 6, 7, 11 in 8 hours","k = 3 no, k = 4 yes","the smallest speed is 4"],"hl":[2]}},
      f: [["mid","mem","good","k = 3 no, k = 4 yes"]], note: "enough = lambda k: sum(ceil(x / k) for x in orders) <= hours", m: ["orders 3, 6, 7, 11 in 8 hours","k = 3 no, k = 4 yes","the smallest speed is 4"] },
    { tag: "CASE", n: "Smallest maximum", h: "How do I recognise such tasks?", 
      p: ["“Split these packages, in this order, among 3 days, so that the heaviest day is as light as possible.” The words “the largest as small as possible” or “the smallest as large as possible” are the sign. Ask the reverse question: with a given limit L per day, are 3 days enough? That is easy, load each day greedily until the limit is reached. The larger L, the fewer days, so again first no, then yes.",
          "The borders come from the task. The smallest L that makes sense is the heaviest single package, or else it does not fit at all. The largest is the sum of all. That gives `first(max(p), sum(p), enough)`. The numbers may be huge: from 1 to 10¹² the search needs 40 rounds. Other faces of the same task: ships with a load limit, books among students, distances between stables, the k-th smallest element in a table."],
      c: ["key","“The largest as small as possible”: guess the limit, check greedily, search the first yes."], on: ["rule"], o: {"mem":{"l":"Smallest maximum","c":["packages 7, 2, 5, 10, 8 in 2 days","limit 17: no, limit 18: yes","18 = 7 + 2 + 5 … 10 + 8"],"hl":[2]}},
      f: [["rule","mem","good","limit 17: no, limit 18: yes"]], note: "low, high = max(p), sum(p)", m: ["packages 7, 2, 5, 10, 8 in 2 days","limit 17: no, limit 18: yes","18 = 7 + 2 + 5 … 10 + 8"] },
    { tag: "PROBLEM", n: "The peak", h: "Can I halve although nothing is sorted?", 
      p: ["A mountain hike is recorded as heights: 3, 5, 9, 12, 8, 4. Where is the peak? Or more generally: find any element that is higher than its two neighbours, in O(log n), in a list that is not sorted at all. That sounds impossible, yet it works with the question “Does it go down after i?”, so `a[i] > a[i + 1]`. If it goes up at mid, there must be a peak further right, for at the end of the list the climb is over at the latest.",
          "If it goes down, a peak lies at mid or further left. In a list with several peaks the answers are no longer no … yes, they change several times. But we do not need the only border, just one of them, and one always remains in the range. So the exact condition is a little weaker than “exactly one change”: left border no, right border yes, then there is a change in between. This is how one finds the zero of a function too, if its sign differs at the two ends."],
      c: ["key","If the answer is no on the left and yes on the right, a change lies in between. Halving finds one."], on: ["mid"], o: {"mem":{"l":"The peak","c":["3, 5, 9, 12, 8, 4","up: go right; down: stay left","index 3, height 12"],"hl":[2]}},
      f: [["mid","mem","good","up: go right; down: stay left"]], note: "peak = first(0, len(a) - 1, lambda i: a[i] > a[i + 1])", m: ["3, 5, 9, 12, 8, 4","up: go right; down: stay left","index 3, height 12"] },
    { tag: "CONCEPT", n: "Roots and real numbers", h: "How do I search without an integer index?", 
      p: ["The integer square root: the largest k with k · k <= n. The first k with k · k > n is the first yes, and one less is the answer. Test it with n = 0 and 1, there borders like to break. In real code `math.isqrt(n)` does it exactly, for numbers of any size, while `int(n ** 0.5)` is wrong for large n, since floats have only 53 bits. That is a favourite trap: from about 10¹⁶ on do not trust the float.",
          "With real numbers there is no “+ 1”. There you repeat a fixed number of times, for example 100 rounds, and set `low = mid` or `high = mid`. After 100 halvings the range is smaller than any float distance. A loop `while high - low > 1e-9` can run for ever if the numbers are so large that neighbouring floats are further apart than that. A fixed number of rounds always ends and is easier to explain."],
      c: ["key","Integers: the template. Floats: 100 rounds, no comparison with a tiny number."], on: ["high"], o: {"mem":{"l":"Roots and real numbers","c":["the largest k with k² <= 10","first k with k² > 10 is 4","3"],"hl":[2]}},
      f: [["high","mem","good","first k with k² > 10 is 4"]], note: "math.isqrt(10**30 - 1)   # exact; int(... ** 0.5) is not", m: ["the largest k with k² <= 10","first k with k² > 10 is 4","3"] },
    { tag: "TRADE-OFF", n: "Sort or search linearly?", h: "When does binary search not pay?", 
      p: ["It needs order. If the list is unsorted and there is only one question, a linear pass with O(n) is better than sorting with O(n log n). With many questions sorting pays off: k questions cost O((n + k) log n). If you ask only for “is it there”, a set is still better, O(1) per question. Binary search wins when order matters: the next larger one, ranges, the closest value, or if the data is sorted anyway and does not fit into memory.",
          "Databases do something similar with an index, but not with halving. They use a B-tree, in which each page holds hundreds of keys, so three or four pages are enough for a hundred million rows. And if insertions come again and again in between, a sorted list with `insort` is fine up to some ten thousand elements. Beyond that take the package `sortedcontainers`, which keeps many short sorted lists."],
      c: ["key","One question: linear. “Is it there?”: set. Neighbours and ranges in fixed data: `bisect`."], on: ["rule"], o: {"mem":{"l":"Sort or search linearly?","c":["1 question, unsorted","linear O(n)","sorting would cost more"],"hl":[2]}},
      f: [["rule","mem","good","linear O(n)"]], note: "from bisect import insort   # finding O(log n), inserting O(n)", m: ["1 question, unsorted","linear O(n)","sorting would cost more"] },
    { tag: "INTERVIEW", n: "Say the invariant", h: "How do you convince while you write?", 
      p: ["Binary search is the task in which most people make a mistake at the border, and interviewers know it. So do not write from memory, but speak: “I am looking for the first index at which the condition holds. Everything left of low is no, everything from high on is yes. mid is asked. If yes, high = mid, since mid itself can be the first. If no, low = mid + 1, since mid is ruled out.” Whoever says this makes no off-by-one mistake.",
          "Then test three inputs by hand: the empty list, one element, and x larger than all. After that the variants come: “with duplicates?”, “rotated?”, “if you do not know the length?” For the last one double `high` until the condition holds there, 1, 2, 4, 8, and then search between. That is still O(log n). And the closing question “why log n?” has a short answer: how often can one halve n until 1 is left."],
      c: ["key","Say what `low` and `high` promise. The code follows from the promise."], on: ["low"], o: {"mem":{"l":"Say the invariant","c":["length unknown","double high: 1, 2, 4, 8 …","O(log n) in total"],"hl":[2]}},
      f: [["low","mem","good","double high: 1, 2, 4, 8 …"]], note: "while not ok(high): low, high = high + 1, high * 2", m: ["length unknown","double high: 1, 2, 4, 8 …","O(log n) in total"] },
    { tag: "RECAP", n: "The first yes", h: "What do you keep?", 
      p: ["The faulty version is found with ten tests. All the variants of this lesson were the same six lines, only with a different question. In a sorted list: is `a[i] >= x`? In a rotated one: is `a[i]` at most the last element? With the machine: is speed k enough? For the packages: are three days enough with limit L? If the answers change exactly once from no to yes, you may halve. If not, you may not, no matter how sorted things look.",
          "So you have three steps for every task. Find the question whose answers first say no and then only yes. Determine a range in which the border certainly lies. Then use the template, and look at the end whether there was a yes at all. In real code take `bisect`, with `key=` if necessary. The next lesson is about what comes before all this: how a list becomes sorted, and why that cannot be done faster than n log n by comparing."],
      c: ["key","Question with exactly one change, range, template, check at the end."], on: ["rule"], o: {"mem":{"l":"The first yes","c":["any task of this kind","first(low, high, question)","O(log range) questions"],"hl":[2]}},
      f: [["rule","mem","good","first(low, high, question)"]], note: "def first(low, high, ok): ...   # six lines for everything", m: ["any task of this kind","first(low, high, question)","O(log range) questions"],
      table: [["Task","Question for the first yes"],["beginning of x","`a[i] >= x`"],["behind the end of x","`a[i] > x`"],["smallest of a rotated list","`a[i] <= a[-1]`"],["smallest sufficient speed","is k enough?"],["integer root of n, plus 1","`k * k > n`"]] },
  ],
  code: { title: 'PYTHON', name: "first_yes.py", src: `from bisect import bisect_left, bisect_right
from math import ceil, isqrt

def first(low, high, ok):
    """The first i in low..high-1 with ok(i), otherwise high. ok must be: no … no yes … yes."""
    while low < high:
        mid = (low + high) // 2
        if ok(mid):
            high = mid           # mid itself may be the first one
        else:
            low = mid + 1        # mid is ruled out
    return low

a = [2, 5, 7, 7, 7, 9]
start, end = first(0, 6, lambda i: a[i] >= 7), first(0, 6, lambda i: a[i] > 7)
print(start, end, "-", end - start, "times", (bisect_left(a, 7), bisect_right(a, 7)) == (start, end))
print("6 would belong to", bisect_left(a, 6), "and 10 to", bisect_left(a, 10))

tests = []
def broken(version):
    tests.append(version)
    return version >= 618
print("version", first(1, 1001, broken), "after", len(tests), "tests:", tests)

def find_rotated(a, x):
    if not a:
        return -1
    turn = first(0, len(a) - 1, lambda i: a[i] <= a[-1])
    low, high = (turn, len(a)) if x <= a[-1] else (0, turn)
    i = first(low, high, lambda i: a[i] >= x)
    return i if i < high and a[i] == x else -1

r = [15, 18, 2, 3, 6, 12]
print([find_rotated(r, x) for x in (15, 18, 2, 12, 5)])

orders = [3, 6, 7, 11]
print("speed", first(1, 11, lambda k: sum(ceil(x / k) for x in orders) <= 8))
heights = [3, 5, 9, 12, 8, 4]
print("peak at", first(0, len(heights) - 1, lambda i: heights[i] > heights[i + 1]))
print("root", first(0, 11, lambda k: k * k > 10) - 1, isqrt(10))`, out: `2 5 - 3 times True
6 would belong to 2 and 10 to 6
version 618 after 10 tests: [501, 751, 626, 564, 595, 611, 619, 615, 617, 618]
[0, 1, 2, 5, -1]
speed 4
peak at 3
root 3 3
` },
  codes: [{ title: 'PYTHON', name: "answers.py", src: `from bisect import bisect_left, bisect_right, insort

def first(low, high, ok):
    while low < high:
        mid = (low + high) // 2
        if ok(mid):
            high = mid
        else:
            low = mid + 1
    return low

def days_needed(packages, limit):
    days, load = 1, 0
    for p in packages:
        if load + p > limit:
            days, load = days + 1, 0
        load += p
    return days

packages = [7, 2, 5, 10, 8]
best = first(max(packages), sum(packages), lambda limit: days_needed(packages, limit) <= 2)
print("limit", best, "| 17 needs", days_needed(packages, 17), "days, 18 needs", days_needed(packages, 18))

limits, rates = [50, 100, 500], [0, 5, 10, 15]
print({amount: rates[bisect_right(limits, amount)] for amount in (20, 50, 99.9, 100, 800)})

orders = [("Ann", 20), ("Ben", 75), ("Cem", 100), ("Dora", 340)]
i = bisect_left(orders, 100, key=lambda o: o[1])       # since 3.10
print("from 100 on:", [name for name, total in orders[i:]])

def closest(a, x):
    i = bisect_left(a, x)
    return min(a[max(i - 1, 0):i + 1], key=lambda v: abs(v - x))

print([closest([10, 20, 40], x) for x in (5, 14, 31, 99)])
scores = []
for s in (30, 10, 20):
    insort(scores, s)
print(scores)
n = (10 ** 9 + 7) ** 2 - 1
print("float root wrong by", int(n ** 0.5) ** 2 > n)`, out: `limit 18 | 17 needs 3 days, 18 needs 2
{20: 0, 50: 5, 99.9: 5, 100: 10, 800: 15}
from 100 on: ['Cem', 'Dora']
[10, 10, 40, 40]
[10, 20, 30]
float root wrong by True
` }],
  quiz: [["In the template with `low < high`: the condition holds at `mid`. What follows?",["`high = mid`","`high = mid - 1`","`low = mid`"],0,"mid itself can be the first yes, so it has to stay in the range."],["What must be true so that you may search an answer by halving?",["The input list is sorted","The answer is a small number","The answers change only once, from no to yes"],2,"No list is needed at all, only an order in the answers."],["`bisect_left([2, 7, 7, 9], 8)` returns",["-1","3","2"],1,"The place where 8 would belong. Whether 8 is there must be checked afterwards."]],
  cheat: ["Template: `while low < high`; yes → `high = mid`; no → `low = mid + 1`; result `low`.","Invariant: left of `low` only no, from `high` on only yes.","`bisect_left`: first `>= x`. `bisect_right`: first `> x`. `key=` since 3.10.","Check afterwards: `i < len(a) and a[i] == x`.","Rotated list: first `a[i] <= a[-1]` is the smallest element.","“Smallest k that is enough”, “largest as small as possible”: search the answer.","Floats: a fixed number of rounds. Integer root: `math.isqrt`.","`insort` finds in O(log n) but inserts in O(n)."],
}),
/* == end binary-search-patterns == */
/* == complexity-python == */
'complexity-python': lesson({
  min: 30,
  learn: ["Read the Big O of a Python function off its loops and calls","Name the cost of `in`, `append`, `pop(0)`, `insert`, slices and `sorted`","Explain amortised cost with the growth of a list","Find a hidden loop inside a loop and remove it with a set or dict","Judge memory as well as time","Work out from the size of the input which solution is fast enough"],
  met: ["Input", "Operation", "Result"],
  boxes: [["n","Input","layers","n addresses"],["loop","Your loop","code","runs n times"],["call","Call inside it","search","may loop as well"],["cost","Total cost","chart","n × cost of the call"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "The slow import", h: "Why does twice the data take four times as long?", 
      p: ["A shop imports e-mail addresses and must drop the duplicates. The script is four lines long: for each address, `if mail not in seen: seen.append(mail)`. With 1,000 addresses nobody notices it. With 100,000 it takes minutes, and the night job no longer finishes. The machine is the same, the code is the same. Only the number of addresses has changed, and the time has grown much faster than the data.",
          "The reason stands in the short word `in`. On a list it is a loop: Python compares the address with one element after the other. So there is a loop inside the loop, although you see only one. This lesson teaches you to notice such things while reading. You need no stopwatch for it, only one question at each line: how many steps does this take if the input is ten times as large?"],
      c: ["key","Do not ask how long a line takes. Ask how its time grows with the input."], on: ["cost"], o: {"mem":{"l":"The slow import","c":["100,000 addresses","seen is a list","up to 5 billion comparisons"],"hl":[2]}},
      f: [["cost","mem","good","seen is a list"]], note: "if mail not in seen: seen.append(mail)   # seen = []", m: ["100,000 addresses","seen is a list","up to 5 billion comparisons"] },
    { tag: "THEORY", n: "Big O", h: "What does O(n) really say?", 
      p: ["Big O describes growth. If a function takes 3 steps per element and 20 steps at the start, that is 3n + 20. For large n the 20 no longer matters, and the 3 depends on the machine. So one says O(n): twice the input, twice the time. A loop over all pairs has n × n steps, O(n²): twice the input, four times the time. A step whose cost does not depend on n is O(1).",
          "The common classes in order are O(1), O(log n), O(n), O(n log n), O(n²) and O(2ⁿ). For a million elements log n is about 20, and n² is a million million. Between these two lies the difference between “at once” and “never”. Big O says nothing about small inputs: there a list with five elements often beats a set. It answers what happens when the data grows, and data always grows."],
      c: ["key","Drop constants and smaller terms. What stays is how the work grows."], on: ["n"], o: {"mem":{"l":"Big O","c":["3n + 20 steps","n doubles","the time doubles: O(n)"],"hl":[2]}},
      f: [["n","mem","good","n doubles"]], note: "1,000,000 elements:   log n = 20   n log n = 20,000,000   n² = 1,000,000,000,000", m: ["3n + 20 steps","n doubles","the time doubles: O(n)"],
      table: [["Class","n = 1,000","n = 1,000,000"],["O(log n)","10 steps","20 steps"],["O(n)","1,000","1 million"],["O(n log n)","10,000","20 million"],["O(n²)","1 million","1 million million"]] },
    { tag: "CONCEPT", n: "in: list or set", h: "Why is the same word fast here and slow there?", 
      p: ["`x in some_list` starts at the front and compares until it finds x. If x is missing, it has looked at everything: O(n). `x in some_set` works out the hash of x, goes to that place in the table and compares usually one element: O(1) on average. The word is the same, the container decides. A dict looks up its keys in the same way, while `x in d.values()` is again a walk through everything.",
          "“On average” is said for a reason. If many objects have the same hash, the set must compare them one after the other, and in the worst case it is as slow as a list. With str and int this does not happen in practice. A second condition is that elements must be hashable, so lists and dicts cannot go in. For the shop one word is enough: `seen = set()` and `add` in place of `append`."],
      c: ["key","`in` is O(n) for list, tuple and `values()`, and O(1) on average for set and dict keys."], on: ["call"], o: {"mem":{"l":"in: list or set","c":["“zoe@x.in” in seen","list: compare all, set: compute the hash","100,000 steps or about 1"],"hl":[2]}},
      f: [["call","mem","good","list: compare all, set: compute the hash"]], note: "seen = set() ... if mail not in seen: seen.add(mail)", m: ["“zoe@x.in” in seen","list: compare all, set: compute the hash","100,000 steps or about 1"] },
    { tag: "PROBLEM", n: "The hidden loop", h: "Which calls contain a loop that nobody sees?", 
      p: ["`for w in words: counts[w] = words.count(w)` looks like one loop. But `count` walks through the whole list, and it does so for each word: O(n²). The same holds for `words.index(w)`, `min(items)`, `sum(row)`, `list.remove(x)` and `x in items`. A comprehension is no excuse either: `[x for x in a if x in b]` with a list `b` costs len(a) × len(b). In reviews this is the most common reason for slow Python code.",
          "So read the body of a loop once more and ask at each call whether it has to look at everything. If it does, there are three cures. Work the value out once before the loop. Build a set or a dict before the loop, so that asking is cheap. Or keep the value up to date while you walk, as with a running total. For counting, `Counter(words)` does it in one pass."],
      c: ["warn","A call inside a loop costs its own O, multiplied by the number of rounds."], bad: ["call"], o: {"mem":{"l":"The hidden loop","c":["words.count(w) in the loop","n rounds × n comparisons","O(n²), and Counter needs O(n)"],"hl":[2]}},
      f: [["call","mem","bad","n rounds × n comparisons"]], note: "counts = {w: words.count(w) for w in words}   # one line, two loops", m: ["words.count(w) in the loop","n rounds × n comparisons","O(n²), and Counter needs O(n)"] },
    { tag: "THEORY", n: "The ends of a list", h: "Why is pop() cheap and pop(0) dear?", 
      p: ["A list keeps its addresses side by side in one block. Reading `items[500]` is O(1): start plus 500 × 8 bytes. `append` and `pop()` work at the end, where nobody has to move. But `pop(0)` takes the first one away, and all others must move one place to the left, because a list has no holes. The same holds for `insert(0, x)` and `del items[0]`. These are O(n).",
          "A queue made with `items.pop(0)` in a `while` loop is therefore O(n²) in total. The cure is `collections.deque`: `popleft()` and `appendleft()` are O(1), because a deque consists of linked blocks. It pays for this in the middle, since `d[500]` is slower there. If you only want to walk through the elements once, you do not need to take anything out at all: a plain `for` loop or an index does it."],
      c: ["key","The end of a list is cheap, the front is dear. A queue is a `deque`."], on: ["call"], o: {"mem":{"l":"The ends of a list","c":["items.pop(0)","all others move one place","O(n); deque.popleft() is O(1)"],"hl":[2]}},
      f: [["call","mem","good","all others move one place"]], note: "queue = deque(jobs); job = queue.popleft()", m: ["items.pop(0)","all others move one place","O(n); deque.popleft() is O(1)"],
      table: [["Operation","list","deque"],["`x[i]`","O(1)","O(n) in the middle"],["`append`, `pop`","O(1)","O(1)"],["`insert(0, x)`, `pop(0)`, `popleft`","O(n)","O(1)"],["`x in …`","O(n)","O(n)"]] },
    { tag: "THEORY", n: "Amortised", h: "append sometimes copies everything. Why is it still O(1)?", 
      p: ["When the block of a list is full, `append` needs a larger one, and CPython may have to copy all addresses. This single call is O(n). But the new block is larger than needed, about one eighth on top, so the next calls find a free place. The larger the list, the more free places it gets, and the rarer the move becomes. Spread over all calls, a constant amount of work remains for each.",
          "This is called amortised O(1): not each call is cheap, but any long series of them is. Think of a monthly ticket. The first day is dear, the others cost nothing, and what counts is the price per trip. The important detail is that the reserve grows with the list. With a fixed reserve of ten places, there would be a move every ten calls, and n calls would cost O(n²). The dict and the set grow by the same idea."],
      c: ["key","Amortised: a rare dear step, shared by many cheap ones. The reserve must grow in proportion."], on: ["call"], o: {"mem":{"l":"Amortised","c":["1,000 × append","the list moves about 30 times","a constant cost per append"],"hl":[2]}},
      f: [["call","mem","good","the list moves about 30 times"]], note: "capacity: 4, 8, 16, 24, 32, 40, 52, 64, 76, 92, ...", m: ["1,000 × append","the list moves about 30 times","a constant cost per append"] },
    { tag: "PROBLEM", n: "+ makes a copy", h: "Why does result = result + [x] become so slow?", 
      p: ["`result = result + [x]` looks like appending, but `+` always builds a new list with everything that was there, and one more. In round 1 one address is copied, in round 1,000 it is a thousand. Together that is 1 + 2 + … + n, about n²/2. `result += [x]` or `result.append(x)` changes the list itself and is cheap. A small sign, a different class. `sum(lists, [])` falls into the same trap.",
          "Strings cannot be changed, so `text += part` has to build a new string by the rules of the language. CPython has a shortcut if nobody else refers to the string, and then it is often fast. Do not rely on it: an attribute like `self.text += part` misses it, and other implementations do not have it. The clean way is to collect the parts in a list and to call `\"\".join(parts)` once at the end. That is O(total length), always."],
      c: ["warn","`+` in a loop copies everything so far, each time. Collect, then join once."], bad: ["call"], o: {"mem":{"l":"+ makes a copy","c":["result = result + [x], n = 1,000","1 + 2 + … + 1,000 copies","about 500,000 instead of 1,000"],"hl":[2]}},
      f: [["call","mem","bad","1 + 2 + … + 1,000 copies"]], note: "\"\".join(parts)      list(chain.from_iterable(lists))", m: ["result = result + [x], n = 1,000","1 + 2 + … + 1,000 copies","about 500,000 instead of 1,000"] },
    { tag: "CONCEPT", n: "Slices cost too", h: "What does items[1:] do in a recursion?", 
      p: ["A slice is a new list. `items[a:b]` copies b − a addresses, so it is O(k) with k as the length of the slice. That is fine once. In a recursion it becomes dear: `def total(items): return items[0] + total(items[1:])` copies n − 1, then n − 2, then n − 3 addresses. The function looks linear and is O(n²) in time, and all these copies are alive at the same moment, so in memory too.",
          "Instead hand over positions: `total(items, i)` with `i + 1` for the next call. In interviews this is a favourite question about binary search with `items[mid + 1:]`: it copies half of the list and so loses the whole advantage, O(n) instead of O(log n). Other places with quiet copies are `list(x)`, `sorted(x)`, `x[::-1]`, `x.copy()` and `*args`. `reversed(x)` and `itertools.islice` do not copy."],
      c: ["key","`items[a:b]` copies b − a addresses. Pass indexes if you cut again and again."], on: ["call"], o: {"mem":{"l":"Slices cost too","c":["total(items[1:]) for 1,000 elements","999 + 998 + … copies","half a million copies"],"hl":[2]}},
      f: [["call","mem","good","999 + 998 + … copies"]], note: "def total(items, i=0): return 0 if i == len(items) else items[i] + total(items, i + 1)", m: ["total(items[1:]) for 1,000 elements","999 + 998 + … copies","half a million copies"] },
    { tag: "CONCEPT", n: "Several inputs", h: "Is a loop after a loop n²?", 
      p: ["Loops one after the other are added, loops inside each other are multiplied. Two passes over the same list are O(n) + O(n) = O(2n) = O(n). So do not press everything into one loop: two clear passes are in the same class. If a sort comes first, then O(n log n) + O(n) = O(n log n), since the larger term wins. That is why “sort first” is often a cheap start for something better.",
          "With two inputs keep two letters. Comparing `orders` with `customers` is O(n × m), not O(n²), and the difference matters if one of them is tiny. With a set of the customers it becomes O(n + m): once through the customers to build it, once through the orders to ask. Say it like this in an interview, with the letters explained. Whoever says “n” without saying what n is has not yet answered the question."],
      c: ["key","One after the other: add. Inside each other: multiply. Say what n stands for."], on: ["loop"], o: {"mem":{"l":"Several inputs","c":["n orders, m customers","a set of m, then n questions","O(n + m) instead of O(n × m)"],"hl":[2]}},
      f: [["loop","mem","good","a set of m, then n questions"]], note: "known = set(customers); late = [o for o in orders if o.customer in known]", m: ["n orders, m customers","a set of m, then n questions","O(n + m) instead of O(n × m)"] },
    { tag: "TRADE-OFF", n: "Time for space", h: "What does the fast solution cost?", 
      p: ["The set that makes the import fast must be stored. For a million addresses a set needs about 32 MB for its table alone, a list 8 MB. Space complexity counts this additional memory with the same O: the version with the set is O(n) time and O(n) space. The version that sorts in place and compares neighbours is O(n log n) in time and needs little additional space, but it changes the order of the list.",
          "Often you may choose. If data does not fit into memory, a generator that holds one line at a time is O(1) in space, but you can walk through it only once. In an interview name both numbers without being asked: “linear in time, linear in space, because of the set”. The recursion counts as well. Each open call has a frame, so a recursion of depth n is O(n) in space even if it stores nothing itself."],
      c: ["key","Always name both: time and additional space. The stack of a recursion counts."], on: ["n"], o: {"mem":{"l":"Time for space","c":["remove duplicates","set: O(n) time","and O(n) space, about 32 MB per million"],"hl":[2]}},
      f: [["n","mem","good","set: O(n) time"]], note: "sorted in place: O(n log n) time, little space, but the order is lost", m: ["remove duplicates","set: O(n) time","and O(n) space, about 32 MB per million"] },
    { tag: "CASE", n: "Read the limits", h: "Which solution is fast enough?", 
      p: ["Coding tasks state how large n may be, and this is a hint. Python does roughly ten to fifty million simple steps per second. With n ≤ 1,000 a solution with n² has a million steps: fine. With n ≤ 100,000 it has ten thousand million: hopeless. There you need O(n) or O(n log n). With n ≤ 20 even all subsets are possible, 2²⁰ is a million, and that points to backtracking.",
          "At work it is the same estimate. How many rows today, how many in two years, and how often does it run? An O(n²) comparison of 50 opening hours is perfectly all right, and a clever version would only be harder to read. But the same loop over orders is an incident with a date in the future. Write down the estimate in one line, choose the simplest solution that survives it, and then measure with real data."],
      c: ["key","Take n, put it into the class, and compare with some ten million steps per second."], on: ["cost"], o: {"mem":{"l":"Read the limits","c":["n ≤ 100,000","n² = 10,000,000,000 steps","too slow: look for O(n log n) or O(n)"],"hl":[2]}},
      f: [["cost","mem","good","n² = 10,000,000,000 steps"]], note: "n ≤ 20: 2ⁿ     n ≤ 1,000: n²     n ≤ 1,000,000: n log n or n", m: ["n ≤ 100,000","n² = 10,000,000,000 steps","too slow: look for O(n log n) or O(n)"] },
    { tag: "INTERVIEW", n: "“What is the complexity?”", h: "How do you answer without guessing?", 
      p: ["Go through the code aloud. “n is the number of addresses. The loop runs n times. Inside, the question to the set is O(1) on average, and so is add. Together O(n) time. The set may hold all addresses, so O(n) space.” That takes twenty seconds and shows that you did not guess. If you have written `in` on a list, you notice it at exactly this point and can repair it yourself before anybody asks.",
          "Then come the follow-up questions. “Can it be better?” Every address has to be read at least once, so O(n) is the limit for time. “And the worst case?” If all hashes collide, the set falls back to O(n) per question. “Does `sorted` change anything?” Yes, O(n log n), though it uses runs that are already in order: for a sorted list Timsort needs only n − 1 comparisons."],
      c: ["key","Say what n is, go line by line, name time and space, then the worst case."], on: ["loop"], o: {"mem":{"l":"“What is the complexity?”","c":["for mail in mails: … in seen","n rounds × O(1) on average","O(n) time, O(n) space"],"hl":[2]}},
      f: [["loop","mem","good","n rounds × O(1) on average"]], note: "# time O(n) on average, space O(n)", m: ["for mail in mails: … in seen","n rounds × O(1) on average","O(n) time, O(n) space"] },
    { tag: "RECAP", n: "The price list", h: "Which costs do you know by heart?", 
      p: ["The import now runs in under a second. The change was one word, and you found it by reading, not by measuring. Keep the price list of the containers in your head: the end of a list is cheap, the front and the search are dear, set and dict answer in one step, slices and `+` copy. With these few lines you can judge nearly every function that you will meet in an interview or in a review.",
          "And keep the order of work. First a correct and simple solution. Then its class, line by line. Then the question whether the real n can bear it. Only if not, look for the hidden loop, and mostly a set, a dict, a sort or a running total removes it. The next lessons are exactly these tools: two pointers, sliding windows, hashing, stacks and binary search, each one a way to save a loop."],
      c: ["key","Loop × call. Find the call that loops, and replace it by a question to a set or dict."], on: ["cost"], o: {"mem":{"l":"The price list","c":["100,000 addresses","list → set","5 billion comparisons → 100,000 questions"],"hl":[2]}},
      f: [["cost","mem","good","list → set"]], note: "unique = list(dict.fromkeys(mails))   # O(n), keeps the order", m: ["100,000 addresses","list → set","5 billion comparisons → 100,000 questions"],
      table: [["Operation","Cost"],["`items[i]`, `append`, `pop()`, `len`","O(1)"],["`x in list`, `insert(0, x)`, `pop(0)`, `remove`","O(n)"],["`x in set`, `d[key]`, `add`","O(1) on average"],["`items[a:b]`, `a + b`","O(length of the result)"],["`sorted(items)`","O(n log n)"]] },
  ],
  code: { title: 'PYTHON', name: "duplicates.py", src: `class Mail:
    """An address that counts how often it is compared."""
    compared = 0

    def __init__(self, text):
        self.text = text

    def __hash__(self):
        return hash(self.text)

    def __eq__(self, other):
        Mail.compared += 1
        return self.text == other.text

def with_list(mails):
    seen = []
    for mail in mails:
        if mail not in seen:       # a loop inside the loop
            seen.append(mail)
    return seen

def with_dict(mails):
    return list(dict.fromkeys(mails))

for n in (100, 200, 400):
    line = f"n = {n}:"
    for f in (with_list, with_dict):
        mails = [Mail(f"user{i:03}@shop.in") for i in range(n // 2)] * 2   # each address twice
        Mail.compared = 0
        found = f(mails)
        line += f"  {f.__name__} {Mail.compared}"
        assert len(found) == n // 2
    print(line)
print("twice the data, four times the comparisons")`, out: `n = 100:  with_list 2450  with_dict 0
n = 200:  with_list 9900  with_dict 0
n = 400:  with_list 39800  with_dict 0
twice the data, four times the comparisons
` },
  codes: [{ title: 'PYTHON', name: "growth.py", src: `import struct
import sys

# When does a growing list have to move to a larger block?
items, moves, last = [], [], sys.getsizeof([])
for i in range(1000):
    items.append(i)
    size = sys.getsizeof(items)
    if size != last:
        moves.append((size - sys.getsizeof([])) // struct.calcsize("P"))
        last = size
print("capacities:", moves[:10])
print("moves for 1000 appends:", len(moves))

# How many addresses does \`result = result + [x]\` copy?
def copied(n):
    return sum(length for length in range(n))

for n in (10, 100, 1000):
    print(f"n = {n:4}: append writes {n}, result + [x] copies {copied(n)} more")

def total_slices(items):
    return items[0] + total_slices(items[1:]) if items else 0

def total_index(items, i=0):
    return items[i] + total_index(items, i + 1) if i < len(items) else 0

numbers = list(range(200))
print(total_slices(numbers), total_index(numbers), "- same result, O(n²) and O(n)")`, out: `capacities: [4, 8, 16, 24, 32, 40, 52, 64, 76, 92]
moves for 1000 appends: 28
n =   10: append writes 10, result + [x] copies 45 more
n =  100: append writes 100, result + [x] copies 4950 more
n = 1000: append writes 1000, result + [x] copies 499500 more
19900 19900 - same result, O(n²) and O(n)
` }],
  quiz: [["What is the cost of `x in items` for a list?",["O(1)","O(log n)","O(n)"],2,"It compares one element after the other. For a set it is O(1) on average."],["Why is `append` called amortised O(1)?",["Rare moves of the whole list are spread over many cheap calls","It never copies anything","Python knows the final length"],0,"The reserve grows with the list, so moves become rarer and rarer."],["`for w in words: words.count(w)` costs",["O(n)","O(n²)","O(n log n)"],1,"count is itself a loop over all words. Counter does it in one pass."]],
  cheat: ["Loops one after the other: add. Loops inside each other: multiply.","`in` on list, tuple, `values()`: O(n). On set and dict keys: O(1) on average.","`append`, `pop()`: O(1) amortised. `insert(0, x)`, `pop(0)`: O(n), so use `deque`.","`items[a:b]`, `list(x)`, `a + b`: a copy, O(length).","`count`, `index`, `min`, `sum`, `remove`: hidden loops.","`sorted`: O(n log n), and only n − 1 comparisons if already in order.","Strings: collect the parts, then `\"\".join(parts)`.","Always name both: time and additional space, and say what n is."],
}),
/* == end complexity-python == */
/* == sorting-algorithms == */
'sorting-algorithms': lesson({
  min: 34,
  learn: ["Write merge sort, quicksort and heapsort from their one central idea","Compare them by time, space and stability","Explain when quicksort becomes quadratic, and the cure","Prove roughly why comparing cannot be faster than n log n","Sort small whole numbers in O(n) by counting","Say what Timsort does and use `sorted` with good keys"],
  met: ["Input", "Operation", "Result"],
  boxes: [["data","List","layers","unsorted"],["split","Divide","bolt","into parts"],["join","Put together","gear","merge or swap"],["done","Sorted","check","and stable?"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "The results list", h: "Why learn sorting if sorted() exists?", 
      p: ["A sports club has a list of 100,000 runners with their times and wants a results list. In practice this is one line, `sorted(runners, key=lambda r: r.time)`, and nobody should write anything else. Still, “implement merge sort” is one of the most frequent questions. For in the sorting algorithms you find all the tools of this module in a small space: recursion, two pointers, invariants, amortised thinking, the trade between time and memory.",
          "The interviewer does not want the code learned by heart but three things. Can you name the central idea in one sentence? Do you know the price, so time, memory and stability? And do you know which one you would take when? This lesson goes through insertion sort, merge sort, quicksort, heapsort and counting sort in this way, and it ends with what Python really does, a mixture of two of them."],
      c: ["key","In real code `sorted`. In the interview: the idea in one sentence, the price, and when."], on: ["data"], o: {"mem":{"l":"The results list","c":["100,000 runners","sorted(runners, key=...)","O(n log n), stable"],"hl":[2]}},
      f: [["data","mem","good","sorted(runners, key=...)"]], note: "results = sorted(runners, key=lambda r: r.time)", m: ["100,000 runners","sorted(runners, key=...)","O(n log n), stable"] },
    { tag: "CONCEPT", n: "Insertion sort", h: "How do you sort cards in your hand?", 
      p: ["Take one card after the other and push it to its place among those already sorted. In code: hold `x = a[i]`, move all larger ones on its left one place to the right, put x in the gap. On the left of i everything is always sorted, that is the invariant. In the worst case, a list in reverse order, each element walks past all before it: n²/2 steps, O(n²). For large data this is out of the question.",
          "Yet this method is alive. If the list is nearly sorted, each element moves only a few places, and it is O(n). For very short lists, up to some 60 elements, it beats all the clever methods, since it has hardly any overhead. That is why Timsort uses it for its small pieces. So the word “bad algorithm” is wrong. It is bad for large, disordered data. Bubble sort, on the other hand, has no advantage at all, and you can leave it out."],
      c: ["key","On the left everything is sorted, the next one is pushed in. O(n²), but O(n) if nearly in order."], on: ["join"], o: {"mem":{"l":"Insertion sort","c":["[3, 7, 9] sorted, 5 and 1 not yet","9 and 7 move on, 5 goes in","[3, 5, 7, 9] sorted"],"hl":[2]}},
      f: [["join","mem","good","9 and 7 move on, 5 goes in"]], note: "while j and a[j - 1] > x: a[j] = a[j - 1]; j -= 1", m: ["[3, 7, 9] sorted, 5 and 1 not yet","9 and 7 move on, 5 goes in","[3, 5, 7, 9] sorted"] },
    { tag: "SOLUTION", n: "Merge sort", h: "What is easy about two sorted halves?", 
      p: ["Merging two sorted lists is easy: compare the two first elements, take the smaller one, go on. That is one pass. So divide the list in the middle, sort both halves in the same way, and merge them. A list with one element is already sorted, that is the base case. All the work happens when merging, on the way back from the recursion. The dividing itself does nothing but calculate a middle.",
          "The cost can be read off the tree: it has log₂ n levels, for one can halve that often, and on each level all n elements are merged once. That gives n · log n, always, even in the worst case. The price is a second list for merging, O(n) memory. For linked lists it is not needed, and for data on disk merge sort is the only sensible way: sort pieces that fit into memory, write them away, merge with `heapq.merge`."],
      c: ["key","Halve, sort both, merge. log n levels with n steps each, always."], on: ["split"], o: {"mem":{"l":"Merge sort","c":["[5, 2, 9, 1]","[2, 5] and [1, 9] are merged","[1, 2, 5, 9]"],"hl":[2]}},
      f: [["split","mem","good","[2, 5] and [1, 9] are merged"]], note: "return merge(sort(a[:mid]), sort(a[mid:]))", m: ["[5, 2, 9, 1]","[2, 5] and [1, 9] are merged","[1, 2, 5, 9]"] },
    { tag: "THEORY", n: "Stable", h: "Why does <= matter when merging?", 
      p: ["Two runners have the same time. Who comes first? A sorting method is stable if equal elements keep their former order. When merging, this hangs on a single character: with `left[i] <= right[j]` the left one goes first on equality, as it stood further left before. With `<` the right one would overtake it. The result would still be sorted, but no longer stable, and no test with plain numbers would show it.",
          "Stability is worth money. Sort by name first, then by age, and those of the same age are still in order of their names. This is how you sort by several criteria in different directions: from the least important to the most important one, `sort(key=name)`, then `sort(key=points, reverse=True)`. Python promises stability, also with `reverse=True`. Quicksort and heapsort, in contrast, are not stable, since they swap over long distances."],
      c: ["key","Stable: equal elements keep their order. When merging that hangs on `<=`."], on: ["done"], o: {"mem":{"l":"Stable","c":["(Ann, 12.1), (Ben, 11.9), (Cem, 12.1)","sorted by time","Ben, Ann, Cem"],"hl":[2]}},
      f: [["done","mem","good","sorted by time"]], note: "if left[i] <= right[j]: take(left)   # not <", m: ["(Ann, 12.1), (Ben, 11.9), (Cem, 12.1)","sorted by time","Ben, Ann, Cem"] },
    { tag: "SOLUTION", n: "Quicksort", h: "How does sorting work without a second list?", 
      p: ["Choose one element, the pivot. Bring all smaller ones to its left and all larger ones to its right. Now the pivot stands in its final place. Do the same with both sides. Here the work happens when dividing, and there is nothing to put together, since the parts already lie right. The dividing is the partition from the lesson “Arrays & Two Pointers”, done by swapping in place. So no second list is needed, only O(log n) for the recursion.",
          "The popular three-line version with comprehensions, `quick(small) + equal + quick(large)`, is good for explaining, but it needs additional lists and so loses the very advantage. Say this in the interview. On average quicksort is O(n log n), and in C mostly faster than merge sort, because it walks through memory in order and copies nothing. That is why many languages use it for simple numbers. In pure Python this advantage does not show."],
      c: ["key","Put the pivot in its place, smaller to the left, larger to the right, then both sides."], on: ["split"], o: {"mem":{"l":"Quicksort","c":["[6, 2, 8, 1, 7, 3], pivot 6","smaller 2, 1, 3, larger 8, 7","the 6 is at its final place"],"hl":[2]}},
      f: [["split","mem","good","smaller 2, 1, 3, larger 8, 7"]], note: "quick(a, low, p - 1); quick(a, p + 1, high)", m: ["[6, 2, 8, 1, 7, 3], pivot 6","smaller 2, 1, 3, larger 8, 7","the 6 is at its final place"] },
    { tag: "PROBLEM", n: "Bad pivots", h: "When does quicksort become quadratic?", 
      p: ["If the pivot is always the smallest or the largest element, one side is empty and the other only one shorter. Then the tree has n levels in place of log n, and it becomes O(n²). With the first element as the pivot this happens for a list that is already sorted, so in one of the most frequent cases of all. In Python a second damage comes on top: the recursion is n deep, and from 1,000 elements on you get a RecursionError.",
          "The cure is a random pivot. The worst case is still possible, but no particular input triggers it any more, and nobody can construct one. Many equal elements are a second trap: with a simple partition all of them land on one side. Three regions, smaller, equal, larger, solve this, and the equal ones are finished at once. And always sort the smaller side first in the recursion and the larger one in a loop: then the depth is at most log n."],
      c: ["warn","First element as pivot plus a sorted list: O(n²) and RecursionError. Choose at random, three regions."], bad: ["split"], o: {"mem":{"l":"Bad pivots","c":["[1, 2, 3, 4, 5], pivot = first","0 on the left, 4 on the right","n levels: O(n²)"],"hl":[2]}},
      f: [["split","mem","bad","0 on the left, 4 on the right"]], note: "pivot = a[random.randint(low, high)]", m: ["[1, 2, 3, 4, 5], pivot = first","0 on the left, 4 on the right","n levels: O(n²)"] },
    { tag: "CONCEPT", n: "Heapsort", h: "How does a heap sort?", 
      p: ["A heap is a list in which each element is at most as large as its two children, at `2i + 1` and `2i + 2`. So the smallest is always in front. Taking it away costs O(log n), as the last one moves to the front and sinks down to its place. If you do this n times, the elements come out in order: O(n log n). `heapify` builds the heap in O(n), which often surprises people. If you use a heap with the largest in front, it even works inside the list itself.",
          "So heapsort has a guaranteed worst case like merge sort and needs no memory like quicksort. Still it is rarely used, because it jumps about in memory, and that is slow on real computers, and because it is not stable. Its great strength lies elsewhere: if you only want the ten smallest out of a million, `heapq.nsmallest(10, a)` is enough, O(n log k) instead of sorting everything. More about it in “Heaps & Top K”."],
      c: ["key","Build a heap in O(n), take the smallest n times. Guaranteed O(n log n), O(1) memory."], on: ["join"], o: {"mem":{"l":"Heapsort","c":["heapify, then heappop again and again","smallest, next smallest …","sorted"],"hl":[2]}},
      f: [["join","mem","good","smallest, next smallest …"]], note: "heapq.heapify(a); result = [heapq.heappop(a) for _ in range(len(a))]", m: ["heapify, then heappop again and again","smallest, next smallest …","sorted"] },
    { tag: "THEORY", n: "The limit", h: "Why can nobody beat n log n?", 
      p: ["Whoever only compares learns one bit per comparison: smaller or not. After k comparisons at most 2ᵏ different cases can be told apart. But there are n! possible orders of the list, and for each of them the program must do something different. So 2ᵏ must be at least n!, and k at least log₂(n!), which is about n log n. For three elements there are 6 orders, two comparisons tell 4 cases apart, thus three are needed.",
          "This holds for every method that only compares, whether already invented or not. It is one of the few places where one can prove that something is impossible, and in an interview a sketch of it leaves a very good impression. The way out is hidden in the condition: *only by comparing*. If you know more about the elements, for example that they are small whole numbers, you can calculate their place in place of asking for it."],
      c: ["key","n! orders, one bit per comparison: at least log₂(n!) ≈ n log n comparisons."], on: ["split"], o: {"mem":{"l":"The limit","c":["3 elements: 6 orders","2 comparisons tell only 4 cases apart","3 are needed"],"hl":[2]}},
      f: [["split","mem","good","2 comparisons tell only 4 cases apart"]], note: "2 ** k >= factorial(n)", m: ["3 elements: 6 orders","2 comparisons tell only 4 cases apart","3 are needed"] },
    { tag: "SOLUTION", n: "Counting", h: "How do I sort a million ages in O(n)?", 
      p: ["Ages lie between 0 and 120. Count how often each occurs, 121 counters, one pass. Then write each age as often as it was counted. Not a single comparison, O(n + k), with k as the number of possible values. This is counting sort. For ages, marks, letters or bytes it is unbeatable. For salaries up to a million it still works, for arbitrary 64-bit numbers it does not, since k would be gigantic.",
          "If whole records hang on the numbers, the simple version is not enough, as it creates the numbers anew. Then put the records in boxes, one list per value, and join the boxes in order: stable, too. Radix sort goes one step further: it sorts numbers digit by digit, from the last one to the first, each time with stable boxes. Because the method is stable, the order of the earlier digits is kept. Here you see once more why stability is no decoration."],
      c: ["key","Small range of values: count instead of comparing, O(n + k)."], on: ["join"], o: {"mem":{"l":"Counting","c":["ages [3, 1, 3, 0, 1, 3]","counters: 1, 2, 0, 3","[0, 1, 1, 3, 3, 3]"],"hl":[2]}},
      f: [["join","mem","good","counters: 1, 2, 0, 3"]], note: "[v for v, n in enumerate(counts) for _ in range(n)]", m: ["ages [3, 1, 3, 0, 1, 3]","counters: 1, 2, 0, 3","[0, 1, 1, 3, 3, 3]"] },
    { tag: "CASE", n: "Timsort", h: "What does sorted() really do?", 
      p: ["Real data is rarely disordered. Time stamps are nearly in order, a list was sorted and somebody added ten entries at the end. Timsort, written in 2002 by Tim Peters for Python, uses this. It looks for runs, pieces that already rise, and turns strictly falling ones round. Pieces that are too short it extends by insertion sort to 32 to 64 elements. Then it merges the runs, as in merge sort. For a sorted list there is only one run, n − 1 comparisons, O(n).",
          "Java has taken it over for objects. Since Python 3.11 the merges follow a better plan called Powersort. For your daily work this means: do not fear sorting again after appending, `items.sort()` on a nearly sorted list is cheap. And joining two sorted lists is well done with `sorted(a + b)`: two runs, one merge, linear. The key function is called exactly once per element, so it may be a bit expensive."],
      c: ["key","Timsort finds runs that are already in order and merges them. Sorted input costs only O(n)."], on: ["done"], o: {"mem":{"l":"Timsort","c":["1,000 sorted numbers + 1 at the end","two runs, one merge","far fewer than n log n comparisons"],"hl":[2]}},
      f: [["done","mem","good","two runs, one merge"]], note: "items.sort()   # in place, returns None", m: ["1,000 sorted numbers + 1 at the end","two runs, one merge","far fewer than n log n comparisons"] },
    { tag: "TRADE-OFF", n: "The comparison", h: "Which one would you take when?", 
      p: ["There is no best one, only conditions. Do equal elements have to keep their order, or do you need a guaranteed time? Merge sort. Is memory tight, and equal ones do not matter? Quicksort with a random pivot, or heapsort if the worst case must be guaranteed too. Small range of whole numbers? Counting. Nearly sorted or very short? Insertion sort. Larger than memory? Sort pieces, then merge. Only the k smallest? A heap.",
          "In Python you nearly always take `sorted`, since it runs in C and any method in Python itself is ten to a hundred times slower. The real question there is a different one: must I sort at all? For the smallest there is `min`, for the k smallest `heapq.nsmallest`, for the median `statistics.median`, for removing duplicates a set. And a database sorts better than your program, if an index exists."],
      c: ["key","Ask for conditions: stable, guaranteed, memory, range of values, how much is needed."], on: ["done"], o: {"mem":{"l":"The comparison","c":["only the 10 fastest of a million","heapq.nsmallest(10, …)","O(n log 10) instead of n log n"],"hl":[2]}},
      f: [["done","mem","good","heapq.nsmallest(10, …)"]], note: "fastest = heapq.nsmallest(10, runners, key=lambda r: r.time)", m: ["only the 10 fastest of a million","heapq.nsmallest(10, …)","O(n log 10) instead of n log n"],
      table: [["Method","On average, at worst","Memory","Stable"],["insertion","n², n² (nearly sorted: n)","1","yes"],["merge","n log n, n log n","n","yes"],["quick","n log n, n²","log n","no"],["heap","n log n, n log n","1","no"],["counting","n + k, n + k","n + k","with boxes"],["Timsort","n log n, n log n (sorted: n)","n","yes"]] },
    { tag: "INTERVIEW", n: "“Write merge sort”", h: "In which order do you proceed?", 
      p: ["Begin with one sentence: “Halve, sort both halves, merge.” Then write `merge` first, since it contains the real work, and test it by hand with [1, 4] and [2, 3]. After that the recursion takes three lines. Speak as you write: base case length 0 or 1, `<=` because of stability, at the end append the rest of both lists. Name the cost without being asked, with the picture of the levels: log n levels, n steps each, a second list.",
          "Popular follow-up questions: “Without recursion?” Merge from below, first pieces of 1, then 2, 4, 8. “How many inversions does the list have?” Count while merging: if an element comes from the right, it overtakes all that are still waiting on the left. “The k-th smallest without sorting?” Quickselect: partition and then go on in only one side, O(n) on average. All three are small changes to what you have just written."],
      c: ["key","Write `merge` first, then the recursion. Mention `<=` and the levels yourself."], on: ["join"], o: {"mem":{"l":"“Write merge sort”","c":["“How many inversions?”","right one is taken: + number waiting on the left","O(n log n)"],"hl":[2]}},
      f: [["join","mem","good","right one is taken: + number waiting on the left"]], note: "inversions += len(left) - i", m: ["“How many inversions?”","right one is taken: + number waiting on the left","O(n log n)"] },
    { tag: "RECAP", n: "The idea in one sentence", h: "What do you keep?", 
      p: ["Insertion: push the next one into the sorted left part. Merge: halve, sort, put together, the work is on the way back. Quick: put the pivot in its place, the work is on the way down. Heap: always take the smallest away. Counting: do not compare, calculate the place. Timsort: use what is already in order. If you can say these six sentences, you can derive the code, and that lasts longer than learning by heart.",
          "The results list of the club is still one line, `sorted` with a key. But now you know why it is stable, why it is fast when the list is nearly in order, and what it could never do. With this the module is complete: complexity, pointers, windows, hashing, chains, stacks, recursion, halving, sorting. In “Data Structures & Algorithms: Advanced” these tools meet trees, graphs and dynamic programming."],
      c: ["key","Know the sentence, the price and the condition. In real code take `sorted`."], on: ["done"], o: {"mem":{"l":"The idea in one sentence","c":["merge sort","log n levels × n steps","O(n log n), stable, O(n) memory"],"hl":[2]}},
      f: [["done","mem","good","log n levels × n steps"]], note: "sorted(items, key=..., reverse=...)", m: ["merge sort","log n levels × n steps","O(n log n), stable, O(n) memory"],
      table: [["Method","Idea","Weakness"],["insertion","push in on the left","large lists"],["merge","halve and put together","needs a second list"],["quick","pivot in its place","bad pivots, not stable"],["heap","take the smallest away","jumps in memory, not stable"],["counting","calculate the place","large range of values"]] },
  ],
  code: { title: 'PYTHON', name: "sorts.py", src: `import random

def insertion_sort(a):
    a = a[:]
    for i in range(1, len(a)):
        x, j = a[i], i
        while j and a[j - 1] > x:
            a[j] = a[j - 1]             # larger ones move to the right
            j -= 1
        a[j] = x
    return a

def merge(left, right):
    result, i, j = [], 0, 0
    while i < len(left) and j < len(right):
        if left[i] <= right[j]:         # <= keeps it stable
            result.append(left[i])
            i += 1
        else:
            result.append(right[j])
            j += 1
    return result + left[i:] + right[j:]

def merge_sort(a):
    if len(a) < 2:
        return a[:]
    mid = len(a) // 2
    return merge(merge_sort(a[:mid]), merge_sort(a[mid:]))

def quick_sort(a, low=0, high=None):
    if high is None:
        high = len(a) - 1
    while low < high:
        pivot = a[random.randint(low, high)]
        lt, i, gt = low, low, high      # smaller | equal | unknown | larger
        while i <= gt:
            if a[i] < pivot:
                a[lt], a[i] = a[i], a[lt]
                lt, i = lt + 1, i + 1
            elif a[i] > pivot:
                a[gt], a[i] = a[i], a[gt]
                gt -= 1
            else:
                i += 1
        if lt - low < high - gt:        # recursion only into the smaller side
            quick_sort(a, low, lt - 1)
            low = gt + 1
        else:
            quick_sort(a, gt + 1, high)
            high = lt - 1
    return a

def counting_sort(a, k):
    counts = [0] * k
    for x in a:
        counts[x] += 1
    return [v for v, n in enumerate(counts) for _ in range(n)]

data = [5, 2, 9, 1, 5, 6]
print(insertion_sort(data), merge_sort(data))
print(quick_sort(data[:]), counting_sort(data, 10))
big = [random.randrange(1000) for _ in range(3000)]
print(all(f(big) == sorted(big) for f in (merge_sort, lambda a: quick_sort(a[:]), lambda a: counting_sort(a, 1000))))`, out: `[1, 2, 5, 5, 6, 9] [1, 2, 5, 5, 6, 9]
[1, 2, 5, 5, 6, 9] [1, 2, 5, 5, 6, 9]
True
` },
  codes: [{ title: 'PYTHON', name: "compared.py", src: `import heapq
from functools import total_ordering

@total_ordering
class Num:
    """A number that counts its comparisons."""
    count = 0
    def __init__(self, v):
        self.v = v
    def __lt__(self, other):
        Num.count += 1
        return self.v < other.v
    def __eq__(self, other):
        return self.v == other.v

def comparisons(values):
    Num.count = 0
    sorted(Num(v) for v in values)
    return Num.count

n = 1024
mixed = [i * 379 % n for i in range(n)]          # every number once, well mixed
print("already sorted:", comparisons(range(n)))
print("reversed:      ", comparisons(range(n, 0, -1)))
print("mixed: below n log n?", comparisons(mixed) < n * 10)

runners = [("Ann", 12.1), ("Ben", 11.9), ("Cem", 12.1), ("Dora", 11.9)]
print([name for name, time in sorted(runners, key=lambda r: r[1])])
print([name for name, time in sorted(runners, key=lambda r: r[1], reverse=True)])
print(heapq.nsmallest(2, mixed), list(heapq.merge([1, 4], [2, 3], [0, 9])))

def inversions(a):
    if len(a) < 2:
        return a, 0
    mid = len(a) // 2
    (left, x), (right, y) = inversions(a[:mid]), inversions(a[mid:])
    result, i, n = [], 0, x + y
    for v in right:
        while i < len(left) and left[i] <= v:
            result.append(left[i])
            i += 1
        n += len(left) - i                       # v overtakes all that still wait
        result.append(v)
    return result + left[i:], n

print(inversions([2, 4, 1, 3, 5]))`, out: `already sorted: 1023
reversed:       1023
mixed: below n log n? True
['Ben', 'Dora', 'Ann', 'Cem']
['Ann', 'Cem', 'Ben', 'Dora']
[0, 1] [0, 1, 2, 3, 4, 9]
([1, 2, 3, 4, 5], 3)
` }],
  quiz: [["Why does merge sort need `<=` when comparing left and right?",["So that no element is lost","Because of stability: with equal elements the left one goes first","Because it is faster"],1,"With < the result is still sorted, but equal elements may swap."],["Quicksort with the first element as the pivot gets a sorted list. What happens?",["O(n²), and in Python a RecursionError soon","O(n), the best case","O(n log n) as always"],0,"One side is always empty. Choose the pivot at random."],["You want to sort a million ages. What is the cheapest?",["heapsort","quicksort","counting, O(n + 121)"],2,"The range of values is small, so no comparison is needed."]],
  cheat: ["Insertion: push into the sorted left part; O(n²), nearly sorted O(n).","Merge: halve, sort, merge with `<=`; always O(n log n), O(n) memory, stable.","Quick: random pivot, three regions, both sides; O(n log n) on average, worst O(n²), not stable.","Heap: heapify O(n), n times pop O(log n); not stable.","Counting: small range of values, O(n + k).","Limit for comparing: log₂(n!) ≈ n log n.","`sorted` is Timsort: finds runs, stable, sorted input O(n), key once per element.","Only the k smallest: `heapq.nsmallest`; k-th smallest: quickselect."],
}),
/* == end sorting-algorithms == */
};
