export default {
/* == arrays-two-pointers == */
'arrays-two-pointers': [
  ["m", "Pair with sum t in a sorted list, two pointers from both ends. The sum is too large. What do you do?", ["`left += 1`","`left -= 1`","`right -= 1`","Move both"], 2, "Only a smaller right element makes the sum smaller."],
  ["m", "Why may `left` leave the smallest element if the sum with the largest is too small?", ["With every other partner the sum would be even smaller","Because the list has no duplicates","Because it was already used in another pair","It may not; one must come back later"], 0, "The largest one is the best partner it could have. So all of its pairs are settled."],
  ["m", "What is the time and space cost of the pair search in a list that is already sorted?", ["O(n log n) and O(n)","O(log n) and O(1)","O(n²) and O(1)","O(n) and O(1)"], 3, "At most n − 1 rounds, and only two indexes."],
  ["m", "The list is NOT sorted and the task wants the original indexes of the pair. What is best?", ["Sort, then two pointers","A dict from value to index, one pass","Two loops","Binary search for each element"], 1, "Sorting loses the positions. The dict needs O(n) memory and one pass."],
  ["m", "What does the pointer `write` mean when you remove elements in place?", ["The element that is deleted next","The end of the list","The place where the next good element belongs","The number of elements that were removed"], 2, "Everything in front of it is finished."],
  ["m", "Can `write` overtake `read`, so that something still needed is overwritten?", ["No, write moves at most as often as read","Yes, with many good elements","Yes, if the list is not sorted","Only with an empty list"], 0, "In each round read moves by one, write by one or zero."],
  ["m", "`for x in items: if x == 0: items.remove(x)` with `[0, 0, 7]` gives", ["`[7]`","a RuntimeError","`[0, 0, 7]`","`[0, 7]`"], 3, "After the removal the second zero moves to index 0, and the loop goes on with index 1."],
  ["m", "Sorted list, each number may stay at most twice. With what do you compare `items[read]`?", ["`items[read - 1]`","`items[write - 2]`","`items[write]`","`items[read + 2]`"], 1, "If the element two places back in the finished part is equal, there are already two of them."],
  ["m", "Three colours (0, 1, 2): what lies between `low` and `mid`?", ["Only zeros","Only twos","Only ones","What has not been looked at yet"], 2, "In front of low zeros, behind high twos, from mid to high the unknown."],
  ["m", "Three colours: why may `mid` move on after a swap with `low`?", ["What comes from `low` is a 1 that was already looked at","Because `low` is always 0","It may not, it must stay","Because the list is sorted"], 0, "Only the swap with high brings something unknown."],
  ["m", "What is the condition of the loop for three colours?", ["`low < high`","`mid < high`","`low <= mid`","`mid <= high`"], 3, "The element at high itself has not been looked at yet, so the equal sign is needed."],
  ["m", "`slow` makes one step, `fast` two. `fast` is at the end. Where is `slow`?", ["One step before the end","In the middle","At the start","At a quarter"], 1, "It has made half as many steps. The length did not have to be known."],
  ["m", "Why do `slow` and `fast` meet for certain if there is a circle?", ["Because both have the same speed at some time","Because the circle has an even length","Because the distance shrinks by one in each round","They only meet with luck"], 2, "Fast comes from behind and gains one place per round, so it cannot jump over slow."],
  ["m", "What does 3Sum cost with sorting and two pointers?", ["O(n²)","O(n log n)","O(n³)","O(n)"], 0, "n fixed numbers, one pass for each. The sorting is the smaller term."],
  ["m", "3Sum: why `if i and items[i] == items[i - 1]: continue`?", ["It saves the sorting","It avoids an IndexError at the end","It leaves out negative numbers","So that the same triple is not found again with an equal first number"], 3, "All triples with this first number were found in the round before."],
  ["m", "Container with the most water: which wall moves, and why?", ["The higher one, so that it becomes even higher","The lower one, because with it no narrower pair can be better","Always the left one","The one with the higher neighbour"], 1, "The water never stands above the lower wall, and the width only shrinks."],
  ["m", "Sorted list, count the pairs with a sum below t. `a[left] + a[right] < t`. How many pairs are found at once?", ["1","`right - left + 1`","`right - left`","`len(a) - left`"], 2, "left fits with every partner from left + 1 to right."],
  ["m", "Which word in a task is the strongest hint at two pointers?", ["“unique”","“maximum”","“string”","“sorted”"], 3, "A sorted list gives you a direction: larger to the right, smaller to the left."],
  ["m", "Your loop with two pointers never ends. What is the most probable cause?", ["A branch in which no pointer moves","The list is too long","The list has an odd length","`left < right` instead of `left <= right`"], 0, "Check each branch: after equal elements, for example, one often forgets to move on."],
  ["m", "Checking a palindrome with two pointers: how many comparisons are needed at most for n characters?", ["n","n // 2","n log n","n²"], 1, "One from the left, one from the right, until they meet. The middle one needs no check."],
  ["o", `a, left, right, steps = [1, 3, 4, 6, 9], 0, 4, 0
while left < right:
    s = a[left] + a[right]
    steps += 1
    if s == 10:
        break
    if s < 10:
        left += 1
    else:
        right -= 1
print(a[left], a[right], steps)`, ["4 6 3","1 9 0","1 9 1","4 6 1"], 2, "1 + 9 = 10 at the first look. 4 + 6 would be another solution, but the loop stops."],
  ["o", `items, w = [5, 0, 6, 0, 7], 0
for r in range(len(items)):
    if items[r]:
        items[w] = items[r]
        w += 1
print(items, w)`, ["[5, 6, 7] 3","[5, 6, 7, 0, 7] 3","[5, 6, 7, 0, 0] 3","[5, 0, 6, 0, 7] 3"], 1, "Behind w the old values are still there. Only `del items[w:]` cuts them off."],
  ["o", `nums = [1, 2, 3, 4, 5, 6]
for n in nums:
    if n % 2 == 0:
        nums.remove(n)
print(nums)`, ["[1, 3, 5]","[1, 3, 4, 5]","[1, 2, 3, 4, 5, 6]","[1, 3, 5, 6]"], 0, "Right by luck: after each even number an odd one is skipped, and it would have stayed anyway. With [2, 2] it goes wrong."],
  ["o", `nums = [2, 2, 3, 4, 4]
for n in nums:
    if n % 2 == 0:
        nums.remove(n)
print(nums)`, ["[3]","[2, 2, 3, 4, 4]","[2, 3, 4]","[3, 4]"], 2, "Of each pair one is skipped, because it moves under the index that has just been read."],
  ["o", `a, low, mid, high = [1, 2, 0], 0, 0, 2
while mid <= high:
    if a[mid] == 0:
        a[low], a[mid] = a[mid], a[low]; low += 1; mid += 1
    elif a[mid] == 1:
        mid += 1
    else:
        a[mid], a[high] = a[high], a[mid]; high -= 1
print(a, low, mid, high)`, ["[0, 1, 2] 0 2 2","[0, 2, 1] 1 2 1","[0, 1, 2] 1 1 1","[0, 1, 2] 1 2 1"], 3, "The 0 from the back is looked at after the swap and goes to the front."],
  ["o", `a = [1, 1, 1, 2, 2, 3]
w = 2
for r in range(2, len(a)):
    if a[r] != a[w - 2]:
        a[w] = a[r]
        w += 1
print(a[:w])`, ["[1, 2, 3]","[1, 1, 2, 2, 3]","[1, 1, 1, 2, 2, 3]","[1, 1, 2, 3]"], 1, "Each number at most twice: compare with the good element two places back."],
  ["o", `h = [3, 1, 2, 4]
left, right, best = 0, 3, 0
while left < right:
    best = max(best, (right - left) * min(h[left], h[right]))
    if h[left] < h[right]:
        left += 1
    else:
        right -= 1
print(best)`, ["9","12","4","6"], 0, "3 × min(3, 4) = 9 at the first look. All others are narrower and not higher."],
  ["o", `s = "anna"
i, j = 0, len(s) - 1
while i < j and s[i] == s[j]:
    i, j = i + 1, j - 1
print(i, j, i >= j)`, ["2 1 False","1 2 True","2 1 True","4 -1 True"], 2, "With an even length the pointers pass each other. i >= j means: no difference was found."],
  ["o", `a = [1, 2, 3, 4, 5]
i, j = 0, 4
while i < j:
    a[i], a[j] = a[j], a[i]
    i += 1
    j -= 1
print(a, i, j)`, ["[5, 4, 3, 2, 1] 3 1","[5, 2, 3, 4, 1] 1 3","[1, 2, 3, 4, 5] 2 2","[5, 4, 3, 2, 1] 2 2"], 3, "Reversing in place: two swaps, the middle one stays."],
  ["o", `a, t, left, right, n = [1, 2, 3, 4, 5], 6, 0, 4, 0
while left < right:
    if a[left] + a[right] < t:
        n += right - left
        left += 1
    else:
        right -= 1
print(n)`, ["2","4","6","3"], 1, "(1,2), (1,3), (1,4), (2,3) have a sum below 6. For 1 three pairs are counted at once."],
  ["o", `nums = [1, 3, 4, 2, 2]
slow = fast = nums[0]
while True:
    slow, fast = nums[slow], nums[nums[fast]]
    if slow == fast:
        break
slow = nums[0]
while slow != fast:
    slow, fast = nums[slow], nums[fast]
print(slow)`, ["1","4","2","3"], 2, "Two places lead to 2, so the circle starts there: this is the double number."],
  ["o", `a, b = [1, 4, 7], [2, 4]
i = j = 0
out = []
while i < len(a) and j < len(b):
    if a[i] <= b[j]:
        out.append(a[i]); i += 1
    else:
        out.append(b[j]); j += 1
print(out, i, j)`, ["[1, 2, 4, 4] 2 2","[1, 2, 4, 4, 7] 3 2","[1, 4, 7, 2, 4] 3 2","[1, 2, 4] 2 1"], 0, "The 7 is missing: after the loop the rest of the other list has to be added."],
  ["t", "Explain the search for a pair in a sorted list with two pointers, and prove that nothing is missed.", "I start with the smallest and the largest. If the sum is too small, the smallest element cannot belong to any solution, since I have just tried it with its largest possible partner. So I move left. If the sum is too large, the largest one is out by the same argument, and I move right. Each step rules out one element with all its pairs, so after at most n − 1 steps all pairs are settled. That is O(n) time and O(1) space."],
  ["t", "When do you take a dict for “two numbers with sum t”, and when two pointers?", "If the list is unsorted and I need the original indexes, I take a dict: one pass, and for each number I ask whether t − x has already been there. O(n) time and O(n) space. If the list is already sorted, two pointers are better, because they need no memory. They also answer other questions: closest sum, number of pairs below t, triples. If I had to sort only for that, it costs O(n log n) and I lose the positions."],
  ["t", "Describe the pattern of the reading and the writing pointer.", "`read` runs over all elements. `write` marks the end of the finished part. If the element at read shall stay, I copy it to write and move write on, otherwise I only go on reading. Since write never overtakes read, nothing that I still need is lost. At the end I cut the list at write or return write as the new length. This solves removing a value, moving zeros to the end, and removing duplicates in sorted lists, all in O(n) time and O(1) space."],
  ["t", "Explain the Dutch national flag. Where do people make mistakes?", "Three pointers divide the list: zeros in front of low, ones between low and mid, unknown from mid to high, twos behind high. I look at the element at mid. A 0 is swapped with low, both move on. A 1 stays. A 2 is swapped with high, and only high moves. The typical mistake is to move mid on there too: the element from the back has not been looked at, and a 0 would stay in the wrong place. The second mistake is `mid < high`, which leaves out the last element."],
  ["t", "How do you solve 3Sum without duplicates in the result?", "I sort. Then an outer loop fixes the first number, and to the right of it two pointers look for the pair with the opposite sum. That is O(n²). To avoid duplicates I skip a first number that equals the one before, and after a hit I move left on as long as the value stays the same. If the first number is positive, I can stop. A set of tuples would also remove duplicates, but it needs memory and hides that one did not understand where they come from."],
  ["t", "Why does the lower wall move in the container problem?", "The area is the width times the lower wall. Suppose I kept the lower one and moved the higher one inwards. The width shrinks, and the height can never become larger than the lower wall. So every other pair with this lower wall is worse than the one I have just measured, and I can cross the wall out. This argument replaces the sorting: it tells me for each step which candidates are settled. That is why one pass is enough."],
  ["t", "What happens when you change a list while a for loop runs over it?", "The for loop keeps an index and asks for the element at this position in each round. If I remove the current element, all others move one to the left, the index still grows by one, and one element is skipped. If I insert in front, an element is visited twice, and with append in the loop it may never end. Lists do not report this, dicts and sets raise a RuntimeError. I build a new list with a comprehension, or I walk from the back."],
  ["t", "How do slow and fast pointers find a circle, and why with O(1) memory?", "slow goes one step, fast two. Without a circle fast reaches the end. With a circle both are in it at some time, and then the distance between them shrinks by one per round, so they must meet. A set of visited nodes would do it too, but needs O(n) memory. Here two variables are enough. The trick also works on a list of numbers if each value is read as the next index, for example to find a double number without changing the list."],
  ["t", "Develop the solution for “trapped rain water” from the simple to the best version.", "Above each place the water stands as high as the lower of the two highest walls on the left and on the right, minus the own height. Directly that is O(n²). Then I compute the maxima from the left and from the right in advance: O(n) time and space. Finally two pointers: on the side with the lower maximum the water is already decided, because on the other side there is something at least as high. I count it and move on. That needs O(1) space."],
  ["t", "How do you check the borders in a solution with two pointers before you run it?", "I ask whether both pointers may stand on the same element. For a pair they may not, so `left < right`. If the last single element still has to be handled, `<=`. Then I check that in every branch at least one pointer moves, or the loop never ends. Then I walk through the small cases by hand: empty list, one element, two elements, all equal, no solution. And I check inner while loops that skip duplicates: they need the border as well."],
  ["c", "Move zeros to the end", "Write `move_zeros(items)`: move all zeros to the end, in place, keeping the order of the other elements. Return None. No second list: the tests give you a list that forbids `append`, `insert`, `pop`, `remove` and slices.", `def move_zeros(items):
    for x in items:
        if x == 0:
            items.remove(x)
            items.append(x)`, `class Fixed(list):
    def _no(self, *a, **k): raise AssertionError("only reading and writing by index")
    append = insert = pop = remove = extend = clear = sort = _no
    def __getitem__(self, i):
        assert not isinstance(i, slice), "no slices"
        return list.__getitem__(self, i)
    def __setitem__(self, i, v):
        assert not isinstance(i, slice), "no slices"
        list.__setitem__(self, i, v)
for given, want in [([0, 0, 7, 0, 3], [7, 3, 0, 0, 0]), ([1, 2], [1, 2]), ([], []), ([0], [0]), ([0, 0], [0, 0]), ([4, 0, 5], [4, 5, 0])]:
    x = Fixed(given)
    assert move_zeros(x) is None
    assert list(x) == want, f"{given} -> {list(x)}"`, `def move_zeros(items):
    write = 0
    for read in range(len(items)):
        if items[read] != 0:
            items[write], items[read] = items[read], items[write]
            write += 1`],
  ["c", "The closest pair", "Write `closest(prices, t)` for a sorted list with at least two elements: the pair `(a, b)` with a before b whose sum is closest to t. If two pairs are equally close, take the one with the smaller sum. One pass, no loop inside the loop.", `def closest(prices, t):
    return prices[0], prices[-1]`, `from itertools import combinations
import random
assert closest([2, 5, 8, 11, 13, 19], 24) in [(5, 19), (11, 13)]
assert closest([1, 2], 100) == (1, 2)
assert closest([1, 4, 6], 6) == (1, 4), "5 and 7 are equally close: the smaller sum"
rnd = random.Random(3)
for _ in range(300):
    a = sorted(rnd.randrange(60) for _ in range(rnd.randrange(2, 9)))
    t = rnd.randrange(120)
    want = min((abs(x + y - t), x + y) for x, y in combinations(a, 2))
    x, y = closest(a, t)
    assert (abs(x + y - t), x + y) == want, (a, t, (x, y))
import time
start = time.perf_counter()
closest(list(range(100_000)), 99_999)
closest(list(range(100_000)), 10 ** 9)
assert time.perf_counter() - start < 2, "too slow: one pass is enough"`, `def closest(prices, t):
    left, right = 0, len(prices) - 1
    best, pair = None, None
    while left < right:
        total = prices[left] + prices[right]
        key = (abs(total - t), total)
        if best is None or key < best:
            best, pair = key, (prices[left], prices[right])
        if total < t:
            left += 1
        elif total > t:
            right -= 1
        else:
            break
    return pair`],
  ["c", "Partition around a value", "Write `partition(items, pivot)`: reorder the list in place so that first all smaller elements stand, then all equal ones, then all larger ones (the order inside a group does not matter). Return `(a, b)`: the index of the first equal one and the index behind the last equal one. One pass, only swaps.", `def partition(items, pivot):
    items.sort()
    return 0, len(items)`, `import random
rnd = random.Random(5)
class Swaps(list):
    def sort(self, *a, **k): raise AssertionError("no sorting: one pass is enough")
for _ in range(200):
    data = [rnd.randrange(6) for _ in range(rnd.randrange(10))]
    x = Swaps(data)
    a, b = partition(x, 3)
    assert sorted(list(x)) == sorted(data), "elements were lost"
    assert all(v < 3 for v in list(x)[:a]) and all(v == 3 for v in list(x)[a:b]) and all(v > 3 for v in list(x)[b:]), (data, list(x), a, b)
x = Swaps([1, 2])
assert partition(x, 9) == (2, 2)`, `def partition(items, pivot):
    low, mid, high = 0, 0, len(items) - 1
    while mid <= high:
        if items[mid] < pivot:
            items[low], items[mid] = items[mid], items[low]
            low += 1
            mid += 1
        elif items[mid] == pivot:
            mid += 1
        else:
            items[mid], items[high] = items[high], items[mid]
            high -= 1
    return low, mid`],
],
/* == end arrays-two-pointers == */
/* == sliding-window == */
'sliding-window': [
  ["m", "A window of 90 days moves over 1,000 days. How many operations does the sum need per step with the sliding window?", ["90","2","1,000","45"], 1, "One element comes in, one goes out. The length of the window does not matter."],
  ["m", "The window of length k ends at index i (included). Which element has just fallen out?", ["`a[i - k + 1]`","`a[i - 1]`","`a[i - k]`","`a[k]`"], 2, "The window begins at i − k + 1, so the one in front of it has left."],
  ["m", "A window goes from `left` to `right`, both included. How long is it?", ["`right - left + 1`","`right - left`","`right - left - 1`","`right + left`"], 0, "With left = right there is one element in it."],
  ["m", "Why is the variable window O(n), although there is a `while` inside the `for`?", ["The while loop runs at most once per round","Python optimises loops inside each other","It is O(n²), but fast in practice","Each element comes in once and goes out at most once"], 3, "left only moves forward, at most n steps over the whole run."],
  ["m", "Which state cannot be updated simply when an element leaves the window?", ["The sum","The maximum","The number of zeros","The counts of the characters"], 1, "If the largest leaves, you would have to look for the second largest. That needs a monotonic queue."],
  ["m", "“Longest piece with at most 2 different values.” What is a suitable state?", ["A set of the values","The sum of the values","A dict with the count of each value","A sorted list of the window"], 2, "With a set you do not know whether another equal value is still in the window when one leaves."],
  ["m", "You look for the SHORTEST piece with a sum of at least t. Where do you measure?", ["After the while loop, when the window is invalid","Only at the end of the list","Before the new element comes in","In the while loop, as long as the window is valid"], 3, "Shrink while it holds, and note each length."],
  ["m", "Why does the window fail for “sum exactly k” with negative numbers?", ["A larger window can have a smaller sum, so shrinking drops solutions","Negative numbers cannot be added","The dict cannot hold negative keys","The sum overflows"], 0, "The window needs: growing makes it larger, shrinking makes it smaller."],
  ["m", "`prefix = list(accumulate(a, initial=0))`. What is the sum of `a[2:5]`?", ["`prefix[5] - prefix[3]`","`prefix[5] - prefix[2]`","`prefix[4] - prefix[2]`","`prefix[4] - prefix[1]`"], 1, "The borders are the same as in the slice."],
  ["m", "Why does one put a 0 at the front of the prefix sums?", ["So that the list is sorted","Because accumulate needs a start value","To mark negative numbers","So that ranges from the beginning need no special case"], 3, "The sum of the first i elements is prefix[i] − prefix[0]."],
  ["m", "Prefix sums are ready, and then one value in the middle changes. What does that mean?", ["Nothing","Only one prefix sum changes","All sums behind it are wrong, updating is O(n)","The sums before it are wrong"], 2, "For many changes one takes another structure, for example a Fenwick tree."],
  ["m", "Count the pieces with the sum k with a dict. Why does it start with `{0: 1}`?", ["So that pieces beginning at index 0 are counted","Because k can be 0","To avoid a KeyError","Because the first element is skipped"], 0, "If the running sum itself is k, then total − k = 0, and that must already be there."],
  ["m", "Same task: why ask the dict first and then note the current sum?", ["It is faster","The order does not matter","The dict would be sorted wrongly","With k = 0 the sum would find itself, an empty piece"], 3, "total − 0 = total would be there at once and would count a piece of length 0."],
  ["m", "10,000 times “add x to the days a to b”, then one evaluation. What is best?", ["Prefix sums, updated each time","A difference array, then accumulate once","A loop from a to b each time","A sliding window"], 1, "Each change notes only its two edges, O(1)."],
  ["m", "Difference array: +5 on the days 2 to 4 (included). What do you write?", ["`d[2] += 5; d[4] -= 5`","`d[2] += 5; d[3] += 5; d[4] += 5`","`d[2] += 5; d[5] -= 5`","`d[1] += 5; d[5] -= 5`"], 2, "The minus stands behind the last day, so that day 4 still gets its 5."],
  ["m", "Kadane: what does `here = max(x, here + x)` decide?", ["Whether the piece goes on or begins anew at x","Whether x is positive","Whether the best sum is updated","Whether x is the largest element"], 0, "If the past is negative, it can only do harm."],
  ["m", "Kadane with `best = 0` at the start. When is the result wrong?", ["With an empty list only","If the largest number is at the end","With floats","If all numbers are negative"], 3, "The best piece would be the largest single number, for example −1, and not 0."],
  ["m", "Which task is NOT one for windows or prefix sums?", ["Longest substring without repetition","Average of the last 5 values","Longest increasing subsequence","Number of pieces with an even sum"], 2, "A subsequence may have gaps. That is dynamic programming or binary search."],
  ["m", "“At most 100 requests in the last 60 seconds.” Which state fits?", ["A counter that is set to 0 each minute","A deque of time stamps; the old ones fall out on the left","A list with `pop(0)`","A sum of all time stamps"], 1, "The length of the deque is the number of requests in the window."],
  ["m", "“Sum of the piece is divisible by 7.” What is the key in the dict?", ["`total // 7`","`total`","`x % 7`","`total % 7`"], 3, "Two prefix sums with the same remainder: their difference is divisible by 7."],
  ["o", `a, k = [4, 2, 1, 7, 8], 3
total = sum(a[:k])
sums = [total]
for i in range(k, len(a)):
    total += a[i] - a[i - k]
    sums.append(total)
print(sums)`, ["[7, 14, 22]","[7, 9, 15]","[7, 10, 16]","[7, 10, 16, 15]"], 2, "4+2+1, then +7 −4, then +8 −2."],
  ["o", `from itertools import accumulate
print(list(accumulate([3, 1, 4], initial=0)))`, ["[3, 4, 8]","[0, 3, 4, 8]","[0, 3, 1, 4]","[8, 4, 3, 0]"], 1, "One longer than the list, because of the 0 at the front."],
  ["o", `from itertools import accumulate
print(list(accumulate([3, 1, 4, 1, 5], max)))`, ["[3, 3, 4, 4, 5]","[5, 5, 5, 5, 5]","[3, 4, 8, 9, 14]","[3, 1, 4, 1, 5]"], 0, "accumulate takes any function of two arguments. Here it is the highest value so far."],
  ["o", `s, seen, left, best = "abba", {}, 0, 0
for right, c in enumerate(s):
    if c in seen:
        left = seen[c] + 1
    seen[c] = right
    best = max(best, right - left + 1)
print(best)`, ["2","4","1","3"], 3, "A bug on purpose: at the last a left jumps back from 2 to 1. Right is `max(left, seen[c] + 1)`, then it is 2."],
  ["o", `from collections import Counter
seen, total, n = Counter({0: 1}), 0, 0
for x in [1, -1, 1, -1]:
    total += x
    n += seen[total]
    seen[total] += 1
print(n)`, ["2","3","4","6"], 2, "Pieces with the sum 0: [0:2], [1:3], [2:4], [0:4]."],
  ["o", `from itertools import accumulate
d = [0] * 6
for a, b, x in [(0, 2, 1), (1, 4, 2)]:
    d[a] += x
    d[b + 1] -= x
print(list(accumulate(d)))`, ["[1, 3, 3, 2, 2, 0]","[1, 2, 0, -1, 0, -2]","[1, 3, 3, 3, 2, 0]","[1, 3, 2, 2, 2, 2]"], 0, "The first change ends after day 2, the second after day 4."],
  ["o", `here = best = -5
for x in [-2, -8, 3, -1, 4]:
    here = max(x, here + x)
    best = max(best, here)
print(here, best)`, ["4 4","6 6","7 7","-9 3"], 1, "The piece begins anew at 3: 3 − 1 + 4 = 6."],
  ["o", `a, left, total, best = [2, 3, 1, 2, 4, 3], 0, 0, 99
for right, x in enumerate(a):
    total += x
    while total >= 7:
        best = min(best, right - left + 1)
        total -= a[left]
        left += 1
print(best, left)`, ["3 3","2 4","4 0","2 5"], 3, "[4, 3] has the length 2. It is taken apart as well, down to a sum of 3: left stands at 5."],
  ["o", `from collections import deque
now, times = 0, deque()
out = []
for now in (1, 5, 9, 12, 13):
    while times and times[0] <= now - 10:
        times.popleft()
    times.append(now)
    out.append(len(times))
print(out)`, ["[1, 2, 3, 4, 5]","[1, 2, 3, 4, 4]","[1, 2, 3, 3, 4]","[1, 2, 3, 2, 3]"], 2, "At 12 the 1 falls out (1 <= 2), and at 13 nothing."],
  ["o", `from itertools import pairwise
prices = [7, 9, 8, 12]
print([b - a for a, b in pairwise(prices)])`, ["[2, 1, 4]","[2, -1, 4]","[7, 2, -1, 4]","[2, -1, 4, 12]"], 1, "pairwise is a window of length 2 as an iterator, since 3.10. n elements give n − 1 pairs."],
  ["o", `prices, low, best = [7, 1, 5, 3, 6, 4], 99, 0
for p in prices:
    low = min(low, p)
    best = max(best, p - low)
print(low, best)`, ["1 6","1 4","1 5","3 3"], 2, "Buy at 1, sell at 6. The low point must come before the sale, so 7 − 1 does not count."],
  ["o", `a, k = [1, 2], 5
print(sum(a[:k]), [sum(a[i:i + k]) for i in range(len(a) - k + 1)])`, ["3 []","3 [3]","0 []","IndexError: list index out of range"], 0, "A slice past the end is no error. So check k > len(a) yourself."],
  ["t", "Explain the sliding window with a fixed length and its cost.", "I work out the first window in the ordinary way, O(k). Then the window moves by one place at a time: the new element is added, the one k places behind is subtracted. All others stay in the window, so I do not touch them. That is two operations per step, together O(n) time and O(1) space, whatever k is. Adding every window anew would be O(n × k). At the borders I pay attention: the window that ends at i begins at i − k + 1."],
  ["t", "Describe the frame of the variable window for “longest” and for “shortest”.", "In both, right moves on by one and takes an element into the state. For the longest valid piece I shrink on the left while the window is invalid, and then measure: it is the longest that ends here. For the shortest valid piece I measure and shrink while the window is valid. The state is a sum, a counter or a dict of counts. left never goes back, so each element comes and goes at most once, and the whole is O(n)."],
  ["t", "When may you use a variable window, and when not?", "It needs a rule that only gets worse when the window grows: if a window is invalid, every larger one that contains it must be invalid too. That holds for “no repetition”, “at most k different” and “sum at most t” with numbers that are not negative. For “sum exactly k” with negative numbers it does not hold, since a longer piece can have a smaller sum again. Then I take prefix sums with a dict. The words “positive integers” in the task are the permission."],
  ["t", "What are prefix sums, and when do they pay off?", "prefix[i] is the sum of the first i elements, with 0 at the front. The sum of a[i:j] is then prefix[j] − prefix[i]. Building costs O(n) time and space, each question O(1). It pays off with many questions about fixed data, and as a building block, for example to count pieces with a given sum. In two dimensions the same works for rectangles in a table. If the data changes often, it does not pay, because a change spoils all later sums."],
  ["t", "How do you count the pieces with the sum k in O(n)?", "A piece from i to j has the sum prefix[j] − prefix[i]. For each j I need the number of earlier i with prefix[i] = prefix[j] − k. So I walk once through the list with a running total and a dict that counts how often each sum has occurred. I ask for total − k first and add its count, then I note total. The dict starts with {0: 1} for the pieces from the beginning. That also works with negative numbers and with k = 0."],
  ["t", "Explain the difference array with a booking example.", "Each booking says: from day a to day b there are x guests more. Instead of raising every day, I write +x at a and −x at b + 1, two operations. At the end a running sum over the array gives the guests of each day, because +x is carried along until −x takes it away. With m bookings and n days it is O(m + n) instead of O(m × n). If the axis is long and nearly empty, I sort the events and walk over them, a sweep line."],
  ["t", "How does Kadane’s algorithm work, and what is the trap?", "For each element I keep the best sum of a piece that ends exactly here. It is either the element alone or the element plus the best piece that ended before it: here = max(x, here + x). So a negative past is dropped. The largest of these values is the answer. One pass, O(n), constant memory. The trap is the start: with best = 0 a list with only negative numbers gives 0. I start both with the first element, and an empty list needs its own decision."],
  ["t", "How would you find the maximum of each window of length k efficiently?", "The sum trick does not work, because if the maximum leaves, I do not know the next one. With a deque of indexes it does: before the new element is added, I remove all smaller ones from the back, since they can never be the maximum again. From the front I remove the index that has left the window. Then the front is the maximum. Each index comes and goes once, so O(n). A heap with lazy deletion is an alternative with O(n log n)."],
  ["t", "How do you build a rate limiter “at most 100 requests per 60 seconds” as a sliding window?", "For each customer I keep a deque with the time stamps of the accepted requests. With a new request I first remove from the left all that are older than 60 seconds. If fewer than 100 are left, I append the new one and accept, otherwise I refuse. That is exact and amortised O(1), but needs up to 100 time stamps per customer. Fixed minutes with a counter need less memory, but let up to 200 through around the change of the minute. In several processes the state belongs in Redis."],
  ["t", "“Shortest piece of s that contains all characters of t.” Explain your approach.", "A variable window of the kind “shortest”. The state is a Counter of the characters still needed and a number `missing`. A new character lowers missing if it was needed, and always lowers its count, so that surplus becomes negative. While missing is 0, the window is valid: I note it if it is shorter, give back the left character and move left. If its count becomes positive, something is missing again. Each character comes and goes once, O(len(s) + len(t)), and duplicates in t are handled by the counts."],
  ["c", "At most k zeros", "Write `longest_ones(bits, k)`: the length of the longest piece of a list of 0 and 1 that contains at most `k` zeros (these may be turned into ones). One pass.", `def longest_ones(bits, k):
    best = 0
    for i in range(len(bits)):
        n = 0
        while i + n < len(bits) and bits[i + n]:
            n += 1
        best = max(best, n)
    return best`, `import random, time
assert longest_ones([1, 1, 0, 0, 1, 1, 1, 0, 1], 1) == 5
assert longest_ones([0, 0, 0], 0) == 0 and longest_ones([], 3) == 0 and longest_ones([0, 0], 5) == 2
rnd = random.Random(1)
for _ in range(200):
    b, k = [rnd.randrange(2) for _ in range(rnd.randrange(12))], rnd.randrange(4)
    want = max((j - i for i in range(len(b) + 1) for j in range(i, len(b) + 1) if b[i:j].count(0) <= k), default=0)
    assert longest_ones(b, k) == want, (b, k)
start = time.perf_counter()
assert longest_ones([1] * 100_000, 0) == 100_000
assert time.perf_counter() - start < 2, "too slow: left must never go back"`, `def longest_ones(bits, k):
    left = zeros = best = 0
    for right, bit in enumerate(bits):
        zeros += bit == 0
        while zeros > k:
            zeros -= bits[left] == 0
            left += 1
        best = max(best, right - left + 1)
    return best`],
  ["c", "Sums of ranges", "Write `class Ranges`, made with `Ranges(numbers)`. `total(a, b)` returns the sum from index a to b, both included, in O(1). `best(k)` returns the start index of the first window of length k with the largest sum. Later changes to the list of the caller must not matter.", `class Ranges:
    def __init__(self, numbers):
        self.numbers = numbers
    def total(self, a, b):
        return sum(self.numbers[a:b])
    def best(self, k):
        return 0`, `data = [3, 1, 4, 1, 5, 9, 2, 6]
r = Ranges(data)
assert r.total(0, 0) == 3 and r.total(1, 3) == 6 and r.total(0, 7) == 31, "b is included"
assert r.best(3) == 5, "9 + 2 + 6 = 17"
assert r.best(1) == 5 and r.best(8) == 0
assert Ranges([2, 2, 2]).best(2) == 0, "the first of equal ones"
data[0] = 1000
assert r.total(0, 1) == 4
import time
big = Ranges(range(100_000))
start = time.perf_counter()
for i in range(20_000):
    big.total(10, 99_000)
assert time.perf_counter() - start < 2, "too slow: use prefix sums"`, `from itertools import accumulate

class Ranges:
    def __init__(self, numbers):
        self.prefix = list(accumulate(numbers, initial=0))

    def total(self, a, b):
        return self.prefix[b + 1] - self.prefix[a]

    def best(self, k):
        p = self.prefix
        return max(range(len(p) - k), key=lambda i: p[i + k] - p[i])`],
  ["c", "Longest piece with a sum", "Write `longest_with_sum(items, k)`: the length of the longest piece whose sum is exactly `k`. Numbers may be negative. If there is none, return 0. O(n).", `def longest_with_sum(items, k):
    left = total = best = 0
    for right, x in enumerate(items):
        total += x
        while total > k and left <= right:
            total -= items[left]
            left += 1
        if total == k:
            best = max(best, right - left + 1)
    return best`, `import random
assert longest_with_sum([1, 9, -9, 5], 6) == 4, "a window drops the 1"
assert longest_with_sum([1, -1, 5, -2, 3], 3) == 4
assert longest_with_sum([1, 2], 9) == 0 and longest_with_sum([], 0) == 0
rnd = random.Random(2)
for _ in range(300):
    a, k = [rnd.randrange(-4, 5) for _ in range(rnd.randrange(10))], rnd.randrange(-3, 6)
    want = max((j - i for i in range(len(a)) for j in range(i + 1, len(a) + 1) if sum(a[i:j]) == k), default=0)
    assert longest_with_sum(a, k) == want, (a, k)`, `def longest_with_sum(items, k):
    first, total, best = {0: 0}, 0, 0
    for i, x in enumerate(items, 1):
        total += x
        if total - k in first:
            best = max(best, i - first[total - k])
        first.setdefault(total, i)      # only the earliest place
    return best`],
],
/* == end sliding-window == */
/* == hashing-problems == */
'hashing-problems': [
  ["m", "Two Sum in an unsorted list, positions wanted. What does the dict hold?", ["position → number","number → position","number → its partner","sum → pair"], 1, "For x you ask for want − x and get its position at once."],
  ["m", "Which key groups anagrams correctly?", ["`len(word)`","`set(word)`","`sum(map(ord, word))`","`tuple(sorted(word))`"], 3, "A set is not hashable and forgets how often a letter occurs. The sum is equal for “ad” and “bc”."],
  ["m", "Why is `f\"{a}{b}\"` a bad key for two numbers?", ["(1, 23) and (12, 3) give the same text","Strings are not hashable","f-strings are too slow","The order is lost"], 0, "The border between the parts disappears. A tuple keeps it."],
  ["m", "How many entries has `{1: \"a\", 1.0: \"b\", True: \"c\"}`?", ["3","2","1","A TypeError is raised"], 2, "All three are equal and have the same hash. The first key stays, the last value wins."],
  ["m", "What does `d[x]` do with a missing key in a `defaultdict(list)`?", ["It raises a KeyError","It returns None","It creates an empty list under x and returns it","It returns an empty list and stores nothing"], 2, "That is why reading in a loop over the same dict can end in a RuntimeError."],
  ["m", "What does a `Counter` return for a missing key?", ["0, and the key is not created","0, and the key is created","A KeyError","None"], 0, "Different from defaultdict: asking does not make it grow."],
  ["m", "Longest run of consecutive numbers: when do you start counting at x?", ["When x + 1 is in the set","At each x","When x is the smallest of all","When x − 1 is not in the set"], 3, "Then x is the beginning of a run. This makes the whole O(n)."],
  ["m", "You look for the LONGEST piece between two equal prefix sums. Which index do you store?", ["The last one, overwritten each time","The first one, never overwritten","All of them","None, a set is enough"], 1, "The earlier the start, the longer the piece: `setdefault`."],
  ["m", "“Is there a duplicate at a distance of at most k?” Which index do you store for each number?", ["The first one","A counter","The last one","The largest one"], 2, "The nearest earlier occurrence matters, so overwrite it each time."],
  ["m", "You define `__eq__` in a class but no `__hash__`. What happens?", ["Objects of the class are unhashable, `__hash__` is None","The hash comes from the id","The hash is computed from the fields","Python raises an error at the class"], 0, "A protection: equal objects with different hashes would get lost."],
  ["m", "A key object is changed after it was put into a dict. What is the consequence?", ["The dict moves it to its new place","A RuntimeError at the next access","The entry is deleted","It is not found any more, although it is still inside"], 3, "It lies in the place of the old hash and is looked for under the new one."],
  ["m", "What is the simplest way to a class that works as a key?", ["`@dataclass`","`@dataclass(slots=True)`","`@dataclass(frozen=True)`","`class C(dict)`"], 2, "It makes `__eq__` and `__hash__` from the fields and forbids changes. Without frozen the hash is None."],
  ["m", "Which two structures make up a classic LRU cache?", ["two dicts","a dict and a doubly linked list","a list and a heap","a set and a queue"], 1, "The dict finds the node, the list knows the order and moves nodes in O(1)."],
  ["m", "What does `popitem(last=False)` do on an OrderedDict?", ["It removes the oldest entry","It removes the newest entry","It removes nothing and returns False","It removes the smallest key"], 0, "last=False means the front. With move_to_end for used entries that is the LRU."],
  ["m", "`Counter(a) - Counter(b)`: what happens to negative numbers?", ["They stay negative","A ValueError is raised","They become positive","They are dropped"], 3, "The operator keeps only positive counts. `subtract` keeps negative ones."],
  ["m", "Which question can a dict NOT answer well?", ["How often does x occur?","Is x there?","Which key is the next larger one after x?","Which value belongs to x?"], 2, "Hashing knows equality only. For order take a sorted list with bisect."],
  ["m", "Deleting entries while you loop over a dict gives", ["a wrong result without an error","a RuntimeError: dictionary changed size during iteration","a KeyError","no problem since Python 3.7"], 1, "Build a new dict, or loop over `list(d)`."],
  ["m", "The keys are the 26 small letters and it has to be fast. What can replace the dict?", ["A sorted list of tuples","A string","A deque","A list with 26 numbers, index `ord(c) - 97`"], 3, "The letter itself is the place. No hashing needed."],
  ["m", "Are two words anagrams? Which line is correct and O(n)?", ["`Counter(a) == Counter(b)`","`set(a) == set(b)`","`sorted(a) is sorted(b)`","`a in b and b in a`"], 0, "The set forgets duplicates. `sorted(a) == sorted(b)` would be right too, but O(n log n)."],
  ["m", "Can “aab” be cut out of “abacus”? Which test fits (Python 3.10+)?", ["`Counter(\"aab\") < Counter(\"abacus\")` only","`set(\"aab\") <= set(\"abacus\")`","`Counter(\"aab\") <= Counter(\"abacus\")`","`\"aab\" in \"abacus\"`"], 2, "For each letter there must be at least as many. The comparison of Counters came with 3.10."],
  ["o", `seen = {}
for i, x in enumerate([5, 3, 7]):
    seen[x] = i
    if 10 - x in seen:
        print(seen[10 - x], i)
        break`, ["1 2","0 0","0 2","nothing is printed"], 1, "Stored first, asked afterwards: the 5 finds itself."],
  ["o", `from collections import defaultdict
d = defaultdict(int)
if d["a"] or "b" in d:
    pass
print(len(d), dict(d))`, ["0 {}","2 {'a': 0, 'b': 0}","1 {'a': 0}","KeyError: 'a'"], 2, "`d[\"a\"]` creates the key, `in` does not."],
  ["o", `from collections import Counter
c = Counter("hello")
c.subtract("help")
print(c["l"], c["p"], c["h"], c["z"])`, ["1 -1 0 0","1 0 0 0","2 -1 0 0","1 -1 0 None"], 0, "subtract keeps negative numbers, and a missing key gives 0."],
  ["o", `from collections import Counter
a, b = Counter(x=3, y=1), Counter(x=1, y=2)
print(a - b, a & b, a | b)`, ["Counter({'x': 2, 'y': -1}) Counter({'x': 1, 'y': 1}) Counter({'x': 3, 'y': 2})","Counter({'x': 2}) Counter({'x': 3, 'y': 2}) Counter({'x': 1, 'y': 1})","Counter({'x': 2}) Counter({'x': 1, 'y': 1}) Counter({'x': 4, 'y': 3})","Counter({'x': 2}) Counter({'x': 1, 'y': 1}) Counter({'x': 3, 'y': 2})"], 3, "Minus drops what is not positive, & takes the smaller, | the larger number."],
  ["o", `d = {1: "one"}
d[True] = "yes"
d["1"] = "text"
print(d)`, ["{1: 'one', True: 'yes', '1': 'text'}","{1: 'yes', '1': 'text'}","{True: 'yes', '1': 'text'}","{1: 'text'}"], 1, "True equals 1: the old key stays, the value is new. The text \"1\" is another key."],
  ["o", `class P:
    def __init__(self, x): self.x = x
    def __eq__(self, o): return self.x == o.x
try:
    {P(1)}
except TypeError:
    print("unhashable", P.__hash__)`, ["no output","unhashable <slot wrapper '__hash__' of 'object' objects>","unhashable None","AttributeError: __hash__"], 2, "`__eq__` without `__hash__` sets `__hash__` to None."],
  ["o", `from collections import OrderedDict
d = OrderedDict(a=1, b=2, c=3)
d.move_to_end("a")
print(d.popitem(last=False), list(d))`, ["('b', 2) ['c', 'a']","('a', 1) ['b', 'c']","('c', 3) ['b', 'a']","('b', 2) ['a', 'c']"], 0, "a goes to the end, so b is the oldest."],
  ["o", `first, total, best = {0: 0}, 0, 0
for i, b in enumerate([1, 1, 0, 0, 1], 1):
    total += 1 if b else -1
    best = max(best, i - first.setdefault(total, i))
print(best, total)`, ["2 1","4 1","5 1","4 0"], 1, "After four elements the total is 0 again, as at the start. At the end it is 1, first seen at 1: length 4 too."],
  ["o", `words = ["Anna", "anna", "ANNA", "Ben"]
groups = {}
for w in words:
    groups.setdefault(w.casefold(), []).append(w)
print(len(groups), groups["anna"])`, ["4 ['anna']","2 ['anna']","2 ['anna', 'anna', 'anna']","2 ['Anna', 'anna', 'ANNA']"], 3, "The key is normalised, the values stay as they were."],
  ["o", `d = {"a": 1, "b": 1, "c": 2}
try:
    for k in d:
        if d[k] == 1:
            del d[k]
except RuntimeError as e:
    print(e, len(d))`, ["dictionary changed size during iteration 3","dictionary keys changed during iteration 1","dictionary changed size during iteration 2","list index out of range 2"], 2, "The first deletion works. The next step of the iterator notices it."],
  ["o", `from collections import Counter
print(Counter("abracadabra").most_common(2))`, ["[('a', 5), ('r', 2)]","[('a', 5), ('b', 2)]","{'a': 5, 'b': 2}","[('a', 5), ('b', 2), ('r', 2)]"], 1, "b and r both occur twice. With equal counts the first seen comes first."],
  ["o", `nums = {5, 1, 2, 9, 3}
starts = sorted(x for x in nums if x - 1 not in nums)
print(starts)`, ["[1, 5, 9]","[1, 2, 3, 5, 9]","[1]","[3, 5, 9]"], 0, "2 and 3 have a predecessor. Three runs: 1–3, 5 and 9."],
  ["t", "Explain Two Sum with a dict, and compare it with the simple solution.", "For each number I need to know whether its partner, want − x, has already occurred. The simple solution searches for it in the list, a loop inside the loop, O(n²). I remember the earlier numbers in a dict from number to position instead. Then the question is O(1) on average, and one pass is enough: O(n) time, O(n) space. I ask first and store afterwards, or a number would be its own partner. If the list is sorted already, two pointers do it without memory."],
  ["t", "What is a canonical key? Give three examples.", "It is a value that is the same exactly for the things that belong to one group. With it grouping becomes one pass with a defaultdict(list). For anagrams it is the sorted letters or a tuple of 26 counts. For points on one line through a given point it is the direction as a reduced fraction with a fixed sign. For customers whose names are typed differently it is the name with casefold and without additional spaces. The key must be hashable and neither too coarse nor too fine."],
  ["t", "How do you find the longest run of consecutive numbers in O(n)?", "I put all numbers into a set. Then I go through the set, and for each x I check whether x − 1 is there. If so, x lies in the middle of a run and I skip it. If not, a run begins at x, and I count upwards while the next number is in the set. Each number is counted in exactly one run, so all inner loops together take n steps. Sorting would also work, with O(n log n)."],
  ["t", "When do you take dict, defaultdict, Counter and set?", "A set if I only need to know whether something was there. A Counter for how often, also for most_common and for comparing amounts. A defaultdict if each key collects something, a list of members for example. A plain dict if I store a position or if a missing key shall be an error. With defaultdict I take care that reading creates keys, and I turn it into a dict before I give it out."],
  ["t", "Which conditions must an object fulfil to be a dict key, and why?", "It needs `__hash__` and `__eq__`, equal objects must have equal hashes, and the hash must not change as long as the object is a key. The dict chooses the place by the hash. If two equal objects had different hashes, one would not be found through the other. If a key changes afterwards, it lies in the wrong place and is lost, though it is still there. So I use str, numbers, tuples of such things or a frozen dataclass, and never lists."],
  ["t", "Design an LRU cache with O(1) for get and put.", "I need two abilities: find by key, and know the order of use. A dict finds, a doubly linked list keeps the order. The dict points to nodes. With get I unhook the node and put it at the end, with put I append it and, if there are too many, remove the first node and its key. In Python OrderedDict has both: move_to_end and popitem(last=False). For functions I would use functools.lru_cache. With several threads a lock is necessary around both steps."],
  ["t", "Is a dict really O(1)? What do you answer in an interview?", "On average yes, amortised, because the table grows from time to time. The worst case is O(n) per access, if many keys have the same hash, for example with a bad `__hash__` of my own. For strings Python mixes in a random seed per process, so that an attacker cannot prepare such keys. I also mention that hashing a key costs its length, and that the memory is O(n). If a guarantee is needed, a balanced tree gives O(log n) in each case."],
  ["t", "How do you find duplicates if the data is larger than the memory?", "I divide it up by hash: I read row by row and write each into one of, say, 100 files, chosen by hash(key) % 100, with a stable hash such as zlib.crc32 or hashlib. Equal keys always land in the same file. Then I read one file after the other, each is small enough for a set. An alternative is to sort outside of the memory and compare neighbours. If a few wrong hits are acceptable, a Bloom filter needs very little memory."],
  ["t", "What goes wrong with floats as keys?", "Two results that should be equal mathematically often differ in the last bit: 0.1 + 0.2 is not 0.3, so they become two keys. For slopes I therefore use a reduced fraction, a tuple of dy and dx divided by their gcd, or fractions.Fraction. NaN is not equal to itself, so it is only found if it is the very same object. And 1.0 is the same key as 1 and True. For money I take whole cents or Decimal."],
  ["t", "An interviewer changes the task: “Now accents and upper case shall not matter.” How is your code prepared?", "I have the key in a function of its own, for example key(word), and the algorithm uses only that. So I change this one place: casefold for the case, and unicodedata.normalize with NFD, then drop the combining characters, for the accents. Grouping, counting and comparing stay the same. I also say that casefold is stronger than lower, since ß becomes ss, and that the original words are kept as values, so that the output still shows them unchanged."],
  ["c", "Group by shape", "Write `group_shifted(words)`: group words that can be turned into each other by shifting all letters by the same amount (z goes on with a): \"abc\", \"bcd\" and \"xyz\" belong together, as do \"az\" and \"ba\". Only small letters, also empty words. Groups in the order of their first word, the words in the order of the input.", `def group_shifted(words):
    groups = {}
    for w in words:
        groups.setdefault(len(w), []).append(w)
    return list(groups.values())`, `assert group_shifted(["abc", "bcd", "acef", "xyz", "az", "ba", "a", "z"]) == [["abc", "bcd", "xyz"], ["acef"], ["az", "ba"], ["a", "z"]]
assert group_shifted([]) == []
assert group_shifted(["", "a", ""]) == [["", ""], ["a"]]
assert group_shifted(["ab", "ba"]) == [["ab"], ["ba"]], "ab goes up by one, ba by 25"`, `def group_shifted(words):
    groups = {}
    for w in words:
        key = tuple((ord(c) - ord(w[0])) % 26 for c in w)
        groups.setdefault(key, []).append(w)
    return list(groups.values())`],
  ["c", "LRU cache", "Write `class LRU` with `LRU(room)`, `get(key)` (None if missing) and `put(key, value)`. Both count as use. If there are more than `room` entries, the one that was not used for the longest time goes. Both must be O(1). `len(cache)` returns the number of entries.", `class LRU:
    def __init__(self, room):
        self.room, self.data = room, {}
    def __len__(self):
        return len(self.data)
    def get(self, key):
        return self.data.get(key)
    def put(self, key, value):
        self.data[key] = value
        if len(self.data) > self.room:
            self.data.pop(next(iter(self.data)))`, `c = LRU(2)
c.put("a", 1); c.put("b", 2)
assert c.get("a") == 1
c.put("c", 3)
assert c.get("b") is None and c.get("a") == 1 and c.get("c") == 3, "a was used, so b goes"
c.put("a", 10)
c.put("d", 4)
assert c.get("c") is None and c.get("a") == 10, "putting an existing key is a use too"
assert len(c) == 2
one = LRU(1)
one.put("x", 1); one.put("x", 2)
assert one.get("x") == 2 and len(one) == 1
import time
big = LRU(20_000)
start = time.perf_counter()
for i in range(60_000):
    big.put(i, i); big.get(i // 2)
assert time.perf_counter() - start < 2, "too slow"`, `from collections import OrderedDict

class LRU:
    def __init__(self, room):
        self.room, self.data = room, OrderedDict()

    def __len__(self):
        return len(self.data)

    def get(self, key):
        if key not in self.data:
            return None
        self.data.move_to_end(key)
        return self.data[key]

    def put(self, key, value):
        self.data[key] = value
        self.data.move_to_end(key)
        if len(self.data) > self.room:
            self.data.popitem(last=False)`],
  ["c", "The nearest duplicate", "Write `nearest_duplicate(items)`: the smallest distance between two equal elements, or None if all are different. One pass.", `def nearest_duplicate(items):
    first = {}
    for i, x in enumerate(items):
        if x in first:
            return i - first[x]
        first[x] = i
    return None`, `import random
assert nearest_duplicate(["a", "b", "a", "c", "c"]) == 1
assert nearest_duplicate([1, 2, 3]) is None and nearest_duplicate([]) is None
assert nearest_duplicate([1, 9, 8, 1, 7, 1]) == 2, "always compare with the last one"
rnd = random.Random(4)
for _ in range(200):
    a = [rnd.randrange(8) for _ in range(rnd.randrange(12))]
    want = min((j - i for i in range(len(a)) for j in range(i + 1, len(a)) if a[i] == a[j]), default=None)
    assert nearest_duplicate(a) == want, a`, `def nearest_duplicate(items):
    last, best = {}, None
    for i, x in enumerate(items):
        if x in last and (best is None or i - last[x] < best):
            best = i - last[x]
        last[x] = i
    return best`],
],
/* == end hashing-problems == */
/* == stacks-queues == */
'stacks-queues': [
  ["m", "Which Python type do you take for a stack in an algorithm?", ["A `list` with `append` and `pop()`","A `list` with `insert(0, x)` and `pop(0)`","`queue.LifoQueue`","A `set`"], 0, "The end of a list is O(1). LifoQueue is made for threads and locks each time."],
  ["m", "Why is a list a bad queue?", ["It cannot hold different types","`append` is O(n)","`pop(0)` moves all other elements","It has a fixed length"], 2, "A deque takes from the front in O(1)."],
  ["m", "Checking brackets: what does it mean if the stack is not empty at the end?", ["Everything is fine","At least one opening bracket was never closed","A closing bracket is too many","Two brackets cross"], 1, "That is why the last line is `return not stack`."],
  ["m", "Which text is wrongly accepted by three separate counters?", ["`(()`","`)(`","`{[}`","`([)]`"], 3, "The number of each kind is right, only the order is wrong."],
  ["m", "Next greater element: why does the stack hold indexes and not values?", ["With the index you know the value and the place, for example for distances","Indexes need less memory","Values cannot be compared","Because values may be negative"], 0, "`a[i]` gives the value. From a value you do not get back to the place."],
  ["m", "How do the values on the stack run in “next greater element”, from bottom to top?", ["They rise","In no order","They fall","They are all equal"], 2, "Something larger on top of something smaller cannot happen: the smaller one would have been popped."],
  ["m", "There is a `while` in the `for`. Why is the monotonic stack O(n)?", ["The while runs at most twice per round","Each index is pushed once and popped at most once","Because the stack stays small","It is O(n log n)"], 1, "At most 2n steps over the whole run, though one single round can pop many."],
  ["m", "You look for the next SMALLER element. When do you pop?", ["While the top is smaller than x","While the stack is not empty","Never","While the top is greater than x"], 3, "The newcomer x is the answer for all greater ones on top."],
  ["m", "After popping in “next greater”: what is the element that is now on top?", ["The nearest earlier element that is not smaller than x","The smallest element so far","The next greater of x","The element directly before x"], 0, "The previous greater one comes for free (with `<` it can also be an equal one)."],
  ["m", "Largest rectangle: why is a bar of height 0 added at the end?", ["Because of an empty list","So that the width is right","It pops all bars that are still waiting","It makes the list sorted"], 2, "Without it you would need a second loop after the first one."],
  ["m", "Largest rectangle: bar j is popped by bar i, the new top is `left`. How wide is the rectangle?", ["`i - j`","`i - left - 1`","`i - left`","`j - left`"], 1, "left and i are both lower and do not belong to it."],
  ["m", "Maximum of each window: when does the index at the front of the deque leave?", ["When a larger value comes","In each round","When the deque has k elements","When it is `i - k`, so outside the window"], 3, "Larger newcomers throw out at the back. The front goes because of its age."],
  ["m", "Window maximum with a heap instead of a deque: what does it cost?", ["O(n log n) with old entries thrown away when reading","O(n)","O(n · k)","O(log n)"], 0, "A good first answer. The deque makes it O(n)."],
  ["m", "Queue made of two stacks: when do you pour from inbox to outbox?", ["With each put","With each get","Only when outbox is empty","When inbox has more than k elements"], 2, "Otherwise newer ones would land on top of older ones."],
  ["m", "What does `get` cost in the queue made of two stacks?", ["Always O(1)","Amortised O(1), a single call can be O(n)","Always O(n)","O(log n)"], 1, "Each element is poured exactly once in its life."],
  ["m", "Calculating “10 4 -” with a stack. What comes first from the stack?", ["10, the left operand","the minus","the result","4, the right operand"], 3, "So `b = pop(); a = pop(); a - b`. The wrong order gives −6."],
  ["m", "What does `deque(maxlen=3)` do with a fourth `append`?", ["The element at the other end is dropped","It raises an IndexError","It ignores the new one","It grows"], 0, "Handy for the last n lines of a file."],
  ["m", "Which wording points to a monotonic stack?", ["“the k largest”","“all pairs with the sum t”","“for each day, the next warmer one”","“the number of different values”"], 2, "For each element the nearest one that is greater or smaller."],
  ["m", "For each element the GREATEST of all elements behind it is wanted. What is simplest?", ["A monotonic stack","One pass from the right with a running maximum","A heap","Sorting"], 1, "Not the nearest greater one, but the greatest of all: one variable is enough."],
  ["m", "A list falls strictly: 9, 7, 5, 3. What happens on the stack in “next greater”?", ["Each is popped at once","The stack is always empty","Only the 9 stays","Nobody is popped, at the end all are still waiting"], 3, "No element has a greater one behind it. All answers are “none”."],
  ["o", `stack = []
for ch in "ab-c--d":
    if ch == "-":
        stack.pop()
    else:
        stack.append(ch)
print("".join(stack))`, ["abcd","ad","d","cd"], 2, "`-` deletes like the backspace key: b, then c, then a. At the end d."],
  ["o", `from collections import deque
q = deque("abc")
q.append("d")
print(q.popleft(), q.pop(), len(q))`, ["a d 2","d a 2","a c 2","a d 3"], 0, "In front the oldest, at the back the newest. b and c are left."],
  ["o", `a, stack, res = [2, 1, 3, 2], [], [-1] * 4
for i, x in enumerate(a):
    while stack and a[stack[-1]] < x:
        res[stack.pop()] = x
    stack.append(i)
print(res, stack)`, ["[3, 3, 3, 3] []","[3, 2, -1, -1] [2, 3]","[1, 3, 2, -1] [3]","[3, 3, -1, -1] [2, 3]"], 3, "3 answers 1 and 2. The 3 and the last 2 are still waiting."],
  ["o", `s = "(()())"
depth = best = 0
for c in s:
    depth += 1 if c == "(" else -1
    best = max(best, depth)
print(best, depth)`, ["3 0","2 0","2 2","1 0"], 1, "One kind of bracket: a counter is enough, and it also gives the depth."],
  ["o", `a, stack, prev = [3, 1, 2, 5], [], []
for x in a:
    while stack and stack[-1] <= x:
        stack.pop()
    prev.append(stack[-1] if stack else None)
    stack.append(x)
print(prev)`, ["[None, 3, 1, None]","[None, None, 1, 2]","[None, 3, 3, None]","[3, 3, 3, 5]"], 2, "The previous greater one: what remains on the stack after popping."],
  ["o", `stack = []
for w in "5 1 2 + 4 * + 3 -".split():
    if w.isdigit():
        stack.append(int(w))
    else:
        b, a = stack.pop(), stack.pop()
        stack.append({"+": a + b, "-": a - b, "*": a * b}[w])
print(stack)`, ["[14]","[-8]","[17, 3]","[21]"], 0, "(1 + 2) * 4 = 12, + 5 = 17, − 3 = 14."],
  ["o", `from collections import deque
a, k, q, out = [4, 2, 5, 1], 2, deque(), []
for i, x in enumerate(a):
    while q and a[q[-1]] <= x:
        q.pop()
    q.append(i)
    if q[0] <= i - k:
        q.popleft()
    if i >= k - 1:
        out.append(a[q[0]])
print(out, list(q))`, ["[4, 5, 5] [3]","[4, 2, 5] [2, 3]","[5, 5, 5] [2]","[4, 5, 5] [2, 3]"], 3, "The 5 throws out the 2 and the 4. At the end the 5 is the maximum, the 1 waits behind it."],
  ["o", `inbox, outbox = [1, 2, 3], []
while inbox:
    outbox.append(inbox.pop())
inbox.append(4)
print(outbox.pop(), outbox, inbox)`, ["3 [1, 2] [4]","1 [3, 2] [4]","4 [3, 2, 1] []","1 [2, 3] [4]"], 1, "Pouring turns the order round: the oldest lies on top."],
  ["o", `h, stack, best = [2, 4, 3], [], 0
for i, x in enumerate(h + [0]):
    while stack and h[stack[-1]] > x:
        height = h[stack.pop()]
        left = stack[-1] if stack else -1
        best = max(best, height * (i - left - 1))
    stack.append(i)
print(best)`, ["4","9","6","7"], 2, "Height 3 over the bars 4 and 3: 6. Height 2 over all three: 6 too."],
  ["o", `stack = [1, 2, 3]
try:
    while True:
        x = stack.pop()
except IndexError as e:
    print(x, e)`, ["1 pop from empty list","3 pop from empty list","None pop from empty list","1 list index out of range"], 0, "After the loop x still holds the last popped element."],
  ["o", `s, stack = "abbaca", []
for c in s:
    if stack and stack[-1] == c:
        stack.pop()
    else:
        stack.append(c)
print("".join(stack))`, ["abaca","abca","c","ca"], 3, "bb goes, then a meets a and goes too, c and a stay."],
  ["o", `import heapq
q = []
for item in [(2, "b"), (1, "z"), (2, "a")]:
    heapq.heappush(q, item)
print([heapq.heappop(q)[1] for _ in range(3)])`, ["['b', 'z', 'a']","['z', 'a', 'b']","['z', 'b', 'a']","['a', 'b', 'z']"], 1, "The smallest tuple first. With equal priority the second part decides, not the arrival."],
  ["t", "How do you check brackets of several kinds, and which errors must you distinguish?", "I go through the text and push each opening bracket, with its position. At a closing one I look at the top: if the stack is empty, there is a closing one too many. If the kind does not fit, two brackets cross or the wrong one was typed. If it fits, I pop. At the end the stack must be empty, or an opening one was never closed, and its position is on the stack. O(n) time and space. Counters would not notice the crossing in `([)]`."],
  ["t", "Explain the monotonic stack with “next greater element”.", "The indexes of all elements that have no answer yet wait on the stack. When a new element x comes, it is the answer for all waiting ones that are smaller, and because of the order they lie on top. I pop them and note x. Then x goes on the stack. So the values fall from bottom to top. Each index is pushed once and popped at most once, that gives O(n) time instead of O(n²). Who is left at the end has no greater one behind it."],
  ["t", "How do you find the largest rectangle in a histogram in O(n)?", "Each bar is the lowest one of some best rectangle, so I need the nearest lower bar on the left and on the right for each. A stack with rising heights delivers both. If a lower bar i comes, I pop: the popped bar has its right border at i, and its left border is the new top of the stack, or −1. The area is height times (i − left − 1). A bar of height 0 at the end empties the stack. Each bar is pushed and popped once."],
  ["t", "Why does a deque solve the window maximum, while a simple variable does not?", "With a variable I would not know who is next when the maximum leaves the window. The deque stores the candidates: when a new value comes, I remove all smaller ones at the back, since they are older and smaller and can never win again. At the front I remove the index that has left the window. The front is the maximum, and behind it stand the successors in falling order. Each index comes and goes once, O(n) independent of k."],
  ["t", "What is the difference between `collections.deque`, `queue.Queue` and `heapq`?", "deque is a plain data structure with fast ends, right for algorithms such as breadth-first search or sliding windows. queue.Queue is made for several threads: put and get lock, can wait and have a maximum size, and join waits until all is done. In a single thread this is only slow. heapq turns a list into a priority queue: always the smallest element first, O(log n) for push and pop. For coroutines there is asyncio.Queue."],
  ["t", "Build a queue out of two stacks. What does an operation cost?", "New elements go on the stack inbox. When taking, I pop from outbox. If outbox is empty, I pour the whole inbox over, and that turns the order round, so the oldest is on top. I may pour only when outbox is empty, or newer elements would lie over older ones. One get can cost O(n), but each element is pushed twice and popped twice in its life, so amortised O(1) per operation. This idea is also used for persistent queues in functional languages."],
  ["t", "How would you turn a recursive function into a loop with a stack?", "The interpreter keeps a frame for each open call: the arguments and the place where it goes on. I keep a list with what I need of it. For a depth-first search I push the start, then in a loop pop a node, handle it, and push its neighbours, in reverse order if the order matters. If work has to be done after the children, I push a mark or an iterator together with the node. The advantage: no recursion limit of 1,000, and I can see the state."],
  ["t", "In which tasks does a newcomer make earlier elements superfluous? Give examples.", "In the next greater element, the newcomer answers all smaller ones, so nobody needs them any more. In the window maximum smaller older ones can never win. When making a number as small as possible by removing k digits, a smaller newcomer throws out larger digits before it. In the largest rectangle a lower bar ends all higher ones. The common sign is a comparison with the nearest element. I then ask who waits, whom the newcomer throws out, and what is known at that moment."],
  ["t", "An interviewer doubts that your solution with while in for is linear. What do you say?", "I count per element and not per round. Each index is appended exactly once, in its round. It can be removed at most once, because after that it is no longer there. So the body of the while loop runs at most n times during the whole run, and the for loop n times: at most 2n steps. One round can be dear, for example if the last element empties the stack, but then many rounds without a pop came before. That is an amortised argument."],
  ["t", "How would you implement undo and redo in an editor?", "With two stacks. Each action is pushed on the undo stack, as an object that knows how to do and undo itself, or as the earlier state. Undo pops the top action, reverses it and pushes it on the redo stack. Redo goes the other way. If the user makes a new action, the redo stack is cleared, because the old future no longer exists. To limit the memory I use a deque with maxlen for undo, so that the oldest steps fall out."],
  ["c", "Repair the brackets", "Write `missing(text)`: how many brackets have to be inserted at least so that a text of `(` and `)` is right? Other characters do not count.", `def missing(text):
    return abs(text.count("(") - text.count(")"))`, `assert missing("())") == 1 and missing("(((") == 3 and missing("()") == 0 and missing("") == 0
assert missing(")(") == 2, "the numbers are equal, but the order is wrong"
assert missing("())(") == 2
assert missing("f(a)) + (b") == 2`, `def missing(text):
    open_ones = needed = 0
    for ch in text:
        if ch == "(":
            open_ones += 1
        elif ch == ")":
            if open_ones:
                open_ones -= 1
            else:
                needed += 1
    return needed + open_ones`],
  ["c", "Price span", "Write `spans(prices)`: for each day the number of days in a row up to and including this day on which the price was not higher than today. [100, 80, 60, 70, 60, 75, 85] gives [1, 1, 1, 2, 1, 4, 6]. O(n).", `def spans(prices):
    return [1] * len(prices)`, `import random, time
assert spans([100, 80, 60, 70, 60, 75, 85]) == [1, 1, 1, 2, 1, 4, 6]
assert spans([]) == [] and spans([5, 5, 5]) == [1, 2, 3], "equal prices count"
rnd = random.Random(6)
for _ in range(100):
    p = [rnd.randrange(6) for _ in range(rnd.randrange(10))]
    want = []
    for i in range(len(p)):
        n = 0
        while i - n >= 0 and p[i - n] <= p[i]:
            n += 1
        want.append(n)
    assert spans(p) == want, p
start = time.perf_counter()
assert spans(list(range(50_000)))[-1] == 50_000
assert time.perf_counter() - start < 2, "too slow"`, `def spans(prices):
    result, stack = [], []          # indexes, prices fall
    for i, x in enumerate(prices):
        while stack and prices[stack[-1]] <= x:
            stack.pop()
        result.append(i - stack[-1] if stack else i + 1)
        stack.append(i)
    return result`],
  ["c", "Undo and redo", "Write `class Editor` with the attribute `text` (at first `\"\"`), `type(s)` (appends s), `undo()` and `redo()`. `undo` takes back the last `type`, `redo` repeats it. A new `type` clears what could be redone. With nothing to undo or redo, nothing happens.", `class Editor:
    def __init__(self):
        self.text = ""
    def type(self, s):
        self.text += s
    def undo(self):
        self.text = self.text[:-1]
    def redo(self):
        pass`, `e = Editor()
e.undo(); e.redo()
assert e.text == ""
e.type("Hello"); e.type(" world")
e.undo()
assert e.text == "Hello"
e.undo(); assert e.text == ""
e.redo(); e.redo(); e.redo()
assert e.text == "Hello world"
e.undo(); e.type("!")
e.redo()
assert e.text == "Hello!", "a new action clears the redo stack"
e.undo(); e.undo(); e.undo()
assert e.text == ""`, `class Editor:
    def __init__(self):
        self.text = ""
        self.past, self.future = [], []

    def type(self, s):
        self.past.append(self.text)
        self.future.clear()
        self.text += s

    def undo(self):
        if self.past:
            self.future.append(self.text)
            self.text = self.past.pop()

    def redo(self):
        if self.future:
            self.past.append(self.text)
            self.text = self.future.pop()`],
],
/* == end stacks-queues == */
/* == linked-lists == */
'linked-lists': [
  ["m", "What does the line `node = node.next` change?", ["Only what the name `node` refers to","The link of the current node","The head of the list","It removes the current node"], 0, "No attribute stands on the left. The list stays as it is."],
  ["m", "Reversing: why is `after = node.next` needed before `node.next = prev`?", ["To count the nodes","So that prev is not None","Or else the rest of the list cannot be reached any more","It is only for readability"], 2, "The only link to the rest is overwritten."],
  ["m", "What does a reversing function return at the end?", ["`head`","`prev`","`node`","`head.next`"], 1, "node is None at the end, prev stands on the old last node, the new head."],
  ["m", "Which one-line version reverses correctly?", ["`node, prev, node.next = node.next, node, prev`","`prev, node, node.next = node, node.next, prev`","`node, node.next, prev = node.next, prev, node`","`node.next, prev, node = prev, node, node.next`"], 3, "The targets are set from left to right. The attribute must come before node changes."],
  ["m", "What does the dummy node achieve when removing nodes?", ["The head has a predecessor too, so it is no special case","The list becomes faster","The removed nodes can be restored","The list may contain None"], 0, "Return `dummy.next`, since the head may have changed."],
  ["m", "Merging two sorted linked lists: what is the additional space?", ["O(n + m)","O(log n)","O(1)","O(min(n, m))"], 2, "Only links are changed. The nodes are used again."],
  ["m", "`tail.next = a or b` at the end of the merge. What does it do?", ["It compares the two values","It hangs on the list that is not empty yet, in one step","It joins both lists","It sets the end to None in any case"], 1, "One of the two is None. The other one, a chain, comes on with a single link."],
  ["m", "You want the n-th node from the end in one pass. How?", ["Reverse first","Use a dict of positions","Walk with double speed","Two pointers with a fixed distance of n"], 3, "When the front one is at the end, the back one stands n nodes before it."],
  ["m", "`while fast and fast.next`: why both conditions?", ["fast makes two steps, and both must be possible","One for each pointer","The second one is only for cycles","fast could be equal to slow"], 0, "With an even length fast itself becomes None, with an odd one fast.next."],
  ["m", "How much additional memory does Floyd’s search for a cycle need?", ["O(n)","O(length of the cycle)","O(1)","O(log n)"], 2, "Two names. A set of visited nodes would need O(n)."],
  ["m", "Why do you compare `slow is fast` and not `slow.value == fast.value`?", ["It is faster","Equal values can stand in different nodes","Values cannot be compared","`==` changes the nodes"], 1, "A list 1 → 1 → None has no cycle, but equal values."],
  ["m", "Slow and fast have met. How do you find the entrance of the cycle?", ["It is the meeting point","Go back one step","Count the nodes with a set","Put one pointer to the head, then both one step at a time until they meet"], 3, "From the head and from the meeting point it is equally far to the entrance, apart from full circles."],
  ["m", "Which built-in type is made of linked blocks and fast at both ends?", ["`collections.deque`","`list`","`array.array`","`tuple`"], 0, "Blocks of 64 places in CPython. That is why the middle is slow to reach."],
  ["m", "When is a linked list really better than a Python list?", ["When inserting at the end","When searching a value","When you already hold the node and want to remove it in the middle","When sorting"], 2, "Then it is O(1). If the place must be searched first, the advantage is gone."],
  ["m", "After splitting a list in the middle for merge sort, what is often forgotten?", ["To sort the values","To set `next = None` at the end of the first half","To count the length","To create new nodes"], 1, "Or else the first half still contains the second one."],
  ["m", "You meet `'NoneType' object has no attribute 'next'`. What is the most probable cause?", ["The class Node has no attribute next","The list has a cycle","The value is None","A step beyond the end: a check for None is missing"], 3, "Typical with the empty list and with the double step of fast."],
  ["m", "What does access to element number i cost in a linked list?", ["O(i), one must walk there","O(1)","O(log n)","O(1) after the first access"], 0, "There is no calculation of the place as in an array."],
  ["m", "Is a linked list a palindrome, with O(1) space? Which building blocks do you need?", ["A dict and a counter","Merge and sort","Middle, reverse the second half, compare","A dummy and a heap"], 2, "Three known movements one after the other."],
  ["m", "Doubly linked lists: why does reference counting alone not free them?", ["Nodes have no count","Neighbours refer to each other, so no count falls to 0","They are too large","`__del__` is missing"], 1, "Cycles of references. The garbage collector takes care of them."],
  ["m", "Which order is right when you insert `new` behind `node`?", ["`node.next = new`, then `new.next = node.next`","Only `node.next = new`","`new.next = node`, then `node = new`","`new.next = node.next`, then `node.next = new`"], 3, "The other way round new would refer to itself, and the rest is lost."],
  ["o", `class N:
    def __init__(s, v, n=None): s.v, s.n = v, n
head = N(1, N(2, N(3)))
node = head
while node.n:
    node = node.n
print(head.v, node.v)`, ["3 3","1 None","1 3","1 2"], 2, "Walking changes only the name node. head still stands at the front."],
  ["o", `class N:
    def __init__(s, v, n=None): s.v, s.n = v, n
head = N(1, N(2, N(3)))
prev, node = None, head
while node:
    node.n, prev, node = prev, node, node.n
print(prev.v, prev.n.v, head.v, head.n)`, ["3 2 1 None","1 2 3 None","3 2 3 None","3 2 1 2"], 0, "head is still the old first node, and it is now the last one."],
  ["o", `class N:
    def __init__(s, v, n=None): s.v, s.n = v, n
a = N(1)
a.n = N(2, a.n)
a.n = N(3, a.n)
out = []
while a:
    out.append(a.v)
    a = a.n
print(out)`, ["[1, 2, 3]","[3, 2, 1]","[1, 3]","[1, 3, 2]"], 3, "Always inserted directly behind the first node. On the right the old a.n is read first."],
  ["o", `class N:
    def __init__(s, v, n=None): s.v, s.n = v, n
head = N(7, N(7, N(3)))
dummy = N(0, head)
p = dummy
while p.n:
    if p.n.v == 7:
        p.n = p.n.n
    else:
        p = p.n
print(dummy.n.v, head.v)`, ["3 3","3 7","7 7","7 3"], 1, "The name head still refers to the first removed node. That is why you return dummy.n."],
  ["o", `class N:
    def __init__(s, v, n=None): s.v, s.n = v, n
h = N(1, N(2, N(3, N(4))))
slow = fast = h
while fast and fast.n:
    slow, fast = slow.n, fast.n.n
print(slow.v)`, ["2","4","3","1"], 2, "With an even length this condition gives the second middle."],
  ["o", `class N:
    def __init__(s, v, n=None): s.v, s.n = v, n
h = N(1, N(2, N(3, N(4))))
slow, fast = h, h.n
while fast and fast.n:
    slow, fast = slow.n, fast.n.n
print(slow.v)`, ["2","3","1","4"], 0, "With fast one step ahead at the start you get the first middle, right for splitting."],
  ["o", `class N:
    def __init__(s, v): s.v, s.n = v, None
a, b, c, d = map(N, "abcd")
a.n, b.n, c.n, d.n = b, c, d, b
slow = fast = a
steps = 0
while True:
    slow, fast, steps = slow.n, fast.n.n, steps + 1
    if slow is fast:
        break
print(slow.v, steps)`, ["b 2","c 2","a 4","d 3"], 3, "slow: b, c, d. fast: c, b, d. They meet at d after three rounds."],
  ["o", `class N:
    def __init__(s, v, n=None): s.v, s.n = v, n
x = N(1, N(2))
y = x
x = x.n
y.n = None
print(x.v, x.n, y.v, y.n)`, ["2 None 2 None","2 None 1 None","1 None 1 None","AttributeError: 'NoneType' object has no attribute 'v'"], 1, "x holds the second node by its own name, so it survives the cut."],
  ["o", `from collections import deque
d = deque([1, 2, 3, 4, 5])
d.rotate(2)
print(list(d), d[0])`, ["[4, 5, 1, 2, 3] 4","[3, 4, 5, 1, 2] 3","[1, 2, 3, 4, 5] 1","[5, 4, 3, 2, 1] 5"], 0, "A positive number rotates to the right: the last two come to the front."],
  ["o", `class N:
    def __init__(s, v, n=None): s.v, s.n = v, n
    def __iter__(s):
        while s:
            yield s.v
            s = s.n
print(sum(N(1, N(2, N(3)))), list(N("a", N("b"))))`, ["1 ['a']","6 ['b', 'a']","6 ['a', 'b']","TypeError: 'N' object is not iterable"], 2, "With `__iter__` as a generator a chain works with sum, list and for. s is only a local name."],
  ["o", `class N:
    def __init__(s, v, n=None): s.v, s.n = v, n
def length(n):
    return 1 + length(n.n) if n else 0
h = None
for i in range(5000):
    h = N(i, h)
try:
    print(length(h))
except RecursionError:
    print("RecursionError")`, ["5000","RecursionError","1000","4999"], 1, "One frame per node, and the limit is 1,000. For long chains take a loop."],
  ["o", `class N:
    def __init__(s, v, n=None): s.v, s.n = v, n
a, b = N(1, N(4)), N(2, N(3))
d = t = N(0)
while a and b:
    if a.v <= b.v:
        t.n, a = a, a.n
    else:
        t.n, b = b, b.n
    t = t.n
t.n = a or b
out, d = [], d.n
while d:
    out.append(d.v); d = d.n
print(out)`, ["[1, 4, 2, 3]","[1, 2, 3]","[0, 1, 2, 3, 4]","[1, 2, 3, 4]"], 3, "After the loop the 4 is left in a. It is hung on with one link."],
  ["t", "Explain step by step how to reverse a linked list in place.", "I need three names. prev stands on the finished, reversed part and begins with None. node stands on the current node. In each round I first remember the rest, after = node.next, since I am about to overwrite this link. Then I turn the arrow, node.next = prev. Then prev moves to node and node to after. When node is None, prev stands on the old last node, and that is the new head. One pass, O(n) time, O(1) space. An empty list returns None without a special case."],
  ["t", "Why is a dummy node useful? Give two tasks.", "Without it the head is a special case, because it has no predecessor. When removing all nodes with a value, the head itself could go, even several times. With a dummy in front each node has a predecessor, and I return dummy.next. When merging or building, the first node would need an if, since there is no tail yet. With tail = dummy I can hang on from the beginning. It costs one additional object and removes the branches in which most mistakes happen."],
  ["t", "How does Floyd’s cycle detection work, and why must the pointers meet?", "slow makes one step, fast two. If the list has an end, fast finds None. If there is a cycle, both are in it after a while. From then on fast gains one node per round. The distance between them in the direction of travel shrinks by exactly one, so it reaches 0 and cannot be jumped over. That takes at most one trip round the cycle for slow. So it is O(n) time and O(1) space. The nodes are compared with `is`, not the values."],
  ["t", "Why does the second phase find the entrance of the cycle?", "Let a be the way from the head to the entrance, b from there to the meeting point, c the length of the cycle. slow went a + b, fast 2(a + b), and the difference a + b is a whole number of circles. So if I walk a more steps from the meeting point, I have gone b + a behind the entrance, thus full circles, and stand at the entrance. A second pointer from the head is there after a steps too. So both, with one step each, meet exactly at the entrance."],
  ["t", "Compare a Python list with a linked list for inserting in the middle.", "In a list the insertion moves all addresses behind the place, O(n), but as one block in C, which is very fast. In a linked list the insertion itself is O(1), two links, but first I must walk to the place, O(n), in the interpreter and through scattered memory. So in practice list wins nearly always. The linked list wins if I already hold the node, as in an LRU cache where the dict delivers it. For both ends I take a deque."],
  ["t", "How do you sort a linked list, and why with merge sort?", "I find the middle with slow and fast, cut there, sort both halves recursively and merge them. Merge sort only walks forward, it never needs access by index, and merging needs no additional array, since only links are bent. That gives O(n log n) time and O(log n) for the recursion. Quicksort and heapsort need jumps to arbitrary places. In real Python code I would collect the values, use sorted, and build the chain again, unless memory forbids it."],
  ["t", "Which test cases do you try for each linked list function?", "The empty list, so head is None. One node, since then head and tail are the same and fast.next is None. Two nodes, the smallest case in which an order matters, and even length. A case in which the head changes, for example if the first node is removed or a smaller one comes in front. The last node, because of next = None. And for functions with a position: the first and the last allowed value. If one of them fails, I find it with a drawing of three nodes."],
  ["t", "What happens in memory when you lose the reference to a part of the list?", "In Python an object lives as long as something refers to it. If I overwrite node.next without another name for the rest, the count of the next node falls to 0, it is freed, then the one behind it, and so on, the whole chain. In C this would be a leak, in Python the data is simply gone. If the part contains a cycle, or in a doubly linked list, the counts do not fall to 0, and the garbage collector frees it later."],
  ["t", "How would you check whether two linked lists end in common nodes?", "Common means the same node objects, so I compare with `is`. The simple way: put all nodes of the first list into a set and walk along the second, O(n + m) time and O(n) space. Without memory: two pointers, each walks through its own list and then changes to the head of the other. Both have then gone the same way n + m, so they arrive at the first common node at the same time, or both at None if there is none."],
  ["t", "Would you use a linked list in production Python code? Explain.", "Rarely one of my own. For access by position and for looping list is smaller and faster, for queues there is collections.deque, for order plus fast finding there are dict and OrderedDict, all in C. A linked structure of my own makes sense if I hold references to elements and must remove or move them in O(1), for example in a scheduler with cancellable entries, or if parts are shared, like persistent versions of a list. Then I hide the nodes in a class and offer a normal interface with `__iter__`."],
  ["c", "Reverse a part", "Write `reverse_part(head, a, b)`: reverse the nodes from position a to b (counting from 1, both included) and return the new head. Only links are changed, no new nodes except a dummy. `Node(value, next)` is given.", `class Node:
    def __init__(self, value, next=None):
        self.value, self.next = value, next

def reverse_part(head, a, b):
    return head`, `def build(v):
    h = None
    for x in reversed(v): h = Node(x, h)
    return h
def values(n):
    out = []
    while n:
        out.append(n.value); n = n.next
        assert len(out) < 100, "there is a cycle"
    return out
for v, a, b, want in [([1, 2, 3, 4, 5], 2, 4, [1, 4, 3, 2, 5]), ([1, 2, 3], 1, 3, [3, 2, 1]), ([1, 2], 1, 1, [1, 2]), ([1], 1, 1, [1]), ([1, 2, 3], 2, 3, [1, 3, 2])]:
    assert values(reverse_part(build(v), a, b)) == want, (v, a, b)
h = build([1, 2, 3])
last = h.next.next
assert reverse_part(h, 1, 3) is last, "the same nodes, not new ones"`, `class Node:
    def __init__(self, value, next=None):
        self.value, self.next = value, next

def reverse_part(head, a, b):
    dummy = Node(None, head)
    before = dummy
    for _ in range(a - 1):
        before = before.next
    prev, node = None, before.next
    for _ in range(b - a + 1):
        node.next, prev, node = prev, node, node.next
    before.next.next = node      # the old first one of the part is now its last
    before.next = prev
    return dummy.next`],
  ["c", "A list with a friendly face", "Write `class Chain` on linked nodes: `Chain(iterable=())`, `push(x)` (in front), `append(x)` (at the end, O(1)), `pop()` (from the front, IndexError if empty), `reverse()` in place, `len()` in O(1), and iteration.", `class Chain:
    def __init__(self, items=()):
        self.items = list(items)
    def push(self, x):
        self.items.append(x)
    def append(self, x):
        self.items.append(x)
    def pop(self):
        return self.items.pop()
    def reverse(self):
        pass
    def __len__(self):
        return len(self.items)
    def __iter__(self):
        return iter(self.items)`, `c = Chain([1, 2, 3])
c.push(0); c.append(4)
assert list(c) == [0, 1, 2, 3, 4] and len(c) == 5
assert c.pop() == 0 and len(c) == 4
c.reverse()
assert list(c) == [4, 3, 2, 1]
c.append(9)
assert list(c) == [4, 3, 2, 1, 9], "after reversing append must know the new end"
e = Chain()
try:
    e.pop()
except IndexError:
    pass
else:
    raise AssertionError("pop from an empty chain")
e.append("x")
assert e.pop() == "x"
e.append("y"); e.reverse()
assert list(e) == ["y"] and list(e) == ["y"], "loop twice"
assert not any(isinstance(v, (list, tuple, dict)) for v in vars(c).values()), "use nodes"`, `class Chain:
    class Node:
        __slots__ = ("value", "next")

        def __init__(self, value, next=None):
            self.value, self.next = value, next

    def __init__(self, items=()):
        self.head = self.tail = None
        self.n = 0
        for x in items:
            self.append(x)

    def push(self, x):
        self.head = self.Node(x, self.head)
        self.tail = self.tail or self.head
        self.n += 1

    def append(self, x):
        node = self.Node(x)
        if self.tail:
            self.tail.next = node
        else:
            self.head = node
        self.tail = node
        self.n += 1

    def pop(self):
        if not self.head:
            raise IndexError("pop from an empty chain")
        node, self.head = self.head, self.head.next
        if not self.head:
            self.tail = None
        self.n -= 1
        return node.value

    def reverse(self):
        self.tail, prev, node = self.head, None, self.head
        while node:
            node.next, prev, node = prev, node, node.next
        self.head = prev

    def __len__(self):
        return self.n

    def __iter__(self):
        node = self.head
        while node:
            yield node.value
            node = node.next`],
  ["c", "Palindrome without a copy", "Write `is_palindrome(head)` for a linked list, with O(1) additional space: find the middle, reverse the second half, compare. Restore the list before you return. `Node(value, next)` is given.", `class Node:
    def __init__(self, value, next=None):
        self.value, self.next = value, next

def is_palindrome(head):
    return head is None or head.next is None`, `def build(v):
    h = None
    for x in reversed(v): h = Node(x, h)
    return h
def values(n):
    out = []
    while n:
        out.append(n.value); n = n.next
        assert len(out) < 50, "there is a cycle"
    return out
for v in ([], [1], [1, 1], [1, 2], [1, 2, 1], [1, 2, 2, 1], [1, 2, 3, 1], [1, 2, 3, 2, 1], [1, 1, 2]):
    h = build(v)
    assert is_palindrome(h) == (v == v[::-1]), v
    assert values(h) == v, f"{v}: the list was not restored: {values(h)}"`, `class Node:
    def __init__(self, value, next=None):
        self.value, self.next = value, next

def reverse(node):
    prev = None
    while node:
        node.next, prev, node = prev, node, node.next
    return prev

def is_palindrome(head):
    slow = fast = head
    while fast and fast.next:
        slow, fast = slow.next, fast.next.next
    back = reverse(slow)            # the second half, the middle included
    a, b, same = head, back, True
    while b:
        if a.value != b.value:
            same = False
            break
        a, b = a.next, b.next
    reverse(back)
    return same`],
],
/* == end linked-lists == */
/* == recursion-backtracking == */
'recursion-backtracking': [
  ["m", "Which two parts does every correct recursion need?", ["A loop and a counter","A base case and a step that makes the task smaller","A global list and a return","A cache and a limit"], 1, "Without a base case, or if the task does not shrink, it ends in a RecursionError."],
  ["m", "A recursive function sometimes returns None, although each branch calculates something. What is the usual reason?", ["The base case is wrong","The recursion limit was reached","A `return` is missing in front of the recursive call","The arguments are not hashable"], 2, "Without return the result of the smaller call is thrown away."],
  ["m", "What is Python’s default recursion limit?", ["100","10,000","none","1,000"], 3, "`sys.getrecursionlimit()`. A few frames are already in use when your function starts."],
  ["m", "Does Python optimise tail recursion?", ["No, each call keeps its frame","Yes, since 3.11","Only with `@cache`","Only for functions without arguments"], 0, "Tracebacks should stay complete. So write a loop for long chains."],
  ["m", "How many subsets has a set of 10 elements?", ["100","3,628,800","1,024","55"], 2, "In or out for each element: 2¹⁰."],
  ["m", "How many orders are there for 5 different elements?", ["25","120","32","60"], 1, "5! = 5 · 4 · 3 · 2 · 1."],
  ["m", "`results.append(path)` instead of `results.append(path[:])`. What is in results after the search?", ["The right results, but in the wrong order","Nothing","A TypeError is raised","Many references to the same list, which is empty at the end"], 3, "All levels share path, and each append was taken back."],
  ["m", "What must happen after the recursive call in backtracking?", ["Everything that was changed for this choice is taken back","The path is sorted","The results are copied","The recursion limit is reset"], 0, "The next branch must find the state as it was: path, sets, marks."],
  ["m", "Combinations of coins, each may be used as often as you like. What does the recursion hand on as start?", ["`i + 1`","`0`","`i`","`start + 1`"], 2, "i allows the same coin again, but no earlier one, so no order appears twice."],
  ["m", "What happens if you always hand on 0 as the start index?", ["Endless recursion in each case","The same combination appears in several orders","Combinations are missing","Each coin is used once at most"], 1, "(3, 5) and (5, 3) are both found."],
  ["m", "Input [1, 1, 2], results without duplicates. Which condition skips correctly after sorting?", ["`if items[i] == items[i - 1]: continue`","`if i > 0 and items[i] == items[i - 1]: continue`","`if i > start or items[i] == items[i - 1]: continue`","`if i > start and items[i] == items[i - 1]: continue`"], 3, "The first one on each level may equal the element chosen one level higher, or (1, 1, 2) would be lost."],
  ["m", "What is pruning?", ["Leaving a branch as soon as it can no longer lead to a solution","Deleting results at the end","Limiting the depth to 1,000","Storing results of smaller tasks"], 0, "The nearer to the root, the larger the part of the tree that is saved."],
  ["m", "The coins are sorted. Why may you write `break` instead of `continue` if a coin is too large?", ["break is faster in Python","Because each coin is used only once","All later coins are even larger","Because the path is full"], 2, "Without sorting a smaller one could still follow."],
  ["m", "N queens: which values are equal for two squares on the same falling diagonal (to the lower right)?", ["`row + col`","`row - col`","`row * col`","`abs(row - col)`"], 1, "One step down and one to the right: both grow by one, the difference stays."],
  ["m", "Why does one decide per row in the N queens problem, and not per square?", ["Because the board is stored by rows","Because queens only move in rows","So that the recursion limit is not reached","In each row there must be exactly one queen, so the tree is much smaller"], 3, "n levels with at most n choices, instead of all ways to choose n from n² squares."],
  ["m", "When does `@functools.cache` help a recursion?", ["If the same arguments occur again and again","Always","If the depth is greater than 1,000","If all branches are different"], 0, "For all subsets every path is different, there is nothing to remember."],
  ["m", "What does `@cache` demand of the arguments?", ["They must be numbers","They must be sorted","They must be hashable","There must be only one"], 2, "A list raises a TypeError. Hand over a tuple or an index."],
  ["m", "You need all 3-element combinations of 30 items, without any condition. What do you take?", ["Backtracking of your own","`itertools.combinations(items, 3)`","`itertools.permutations(items, 3)`","Three recursive functions"], 1, "Written in C and hardly any memory. Your own search pays off only with pruning."],
  ["m", "How much memory does a backtracking search over n decisions need, without the results?", ["O(2ⁿ)","O(n!)","O(1)","O(n) for the path and the stack"], 3, "Only one branch is open at a time."],
  ["m", "“In how many ways can 100 be paid with these coins?” What should you think of?", ["Dynamic programming, since only the number is wanted","Backtracking, and count the results","`itertools.product`","Sorting and two pointers"], 0, "The smaller sums overlap. Listing all ways would be much too slow."],
  ["o", `def f(n):
    if n == 0:
        return "."
    return str(n) + f(n - 1) + str(n)
print(f(3))`, ["321.",".123","321.123","123.321"], 2, "What stands before the call comes on the way down, what stands after it on the way back."],
  ["o", `def last(items):
    if len(items) == 1:
        return items[0]
    last(items[1:])
print(last([7, 8, 9]))`, ["9","None","7","RecursionError"], 1, "The return is missing in front of the call. The 9 is found and then thrown away."],
  ["o", `def go(i, path):
    if i == 2:
        out.append(path)
        return
    go(i + 1, path)
    go(i + 1, path + [i])
out = []
go(0, [])
print(out)`, ["[[], [1], [0], [0, 1]]","[[], [], [], []]","[[0, 1], [0], [1], []]","[[], [0], [1], [0, 1]]"], 0, "`path + [i]` makes a new list each time, so nothing has to be taken back or copied."],
  ["o", `out, path = [], []
def go(i):
    if i == 2:
        out.append(path)
        return
    go(i + 1)
    path.append(i)
    go(i + 1)
    path.pop()
go(0)
print(out)`, ["[[], [1], [0], [0, 1]]","[[0, 1], [0, 1], [0, 1], [0, 1]]","[]","[[], [], [], []]"], 3, "Four references to one list, and at the end it is empty."],
  ["o", `from itertools import permutations
p = ["".join(x) for x in permutations("AAB")]
print(len(p), len(set(p)))`, ["3 3","6 6","6 3","9 3"], 2, "permutations goes by position. The two A’s count as different."],
  ["o", `from itertools import combinations, product
print(len(list(combinations(range(5), 2))), len(list(product("ab", repeat=3))))`, ["10 8","20 8","10 6","25 9"], 0, "5 · 4 / 2 = 10 pairs, and 2 · 2 · 2 = 8 words."],
  ["o", `def add(x, bag=[]):
    bag.append(x)
    return bag
add(1)
print(add(2), len(add(3)))`, ["[2] 1","[1, 2, 3] 3","[1, 2] 3","[2] [3]"], 1, "The default list exists once. print receives it after all calls, so the 3 is already in it."],
  ["o", `from functools import cache
calls = 0
@cache
def f(n):
    global calls
    calls += 1
    return n if n < 2 else f(n - 1) + f(n - 2)
print(f(10), calls)`, ["55 177","55 10","89 11","55 11"], 3, "Each n from 0 to 10 is calculated exactly once."],
  ["o", `def hanoi(n):
    return 0 if n == 0 else 2 * hanoi(n - 1) + 1
print([hanoi(n) for n in range(5)])`, ["[0, 1, 2, 4, 8]","[1, 3, 7, 15, 31]","[0, 1, 3, 7, 15]","[0, 1, 4, 9, 16]"], 2, "Smaller tower away, the largest disc, smaller tower back: 2ⁿ − 1 moves."],
  ["o", `def depth(x):
    return 1 + max(map(depth, x), default=0) if isinstance(x, list) else 0
print(depth([1, [2, [3]], []]), depth([]), depth(5))`, ["3 1 0","3 0 0","2 1 0","4 1 1"], 0, "An empty list has the depth 1, thanks to default=0."],
  ["o", `def walk(n):
    if n:
        yield from walk(n - 1)
        yield n
        yield from walk(n - 1)
print(list(walk(3)))`, ["[1, 2, 3, 2, 1]","[3, 2, 1, 1, 2, 1, 1]","[1, 2, 3]","[1, 2, 1, 3, 1, 2, 1]"], 3, "Left part, the middle, right part. The pattern of the marks on a ruler."],
  ["o", `def f(n):
    return 1 if n == 0 else 1 + f(n - 1)
try:
    print(f(3000))
except RecursionError as e:
    print(str(e)[:32])`, ["3001","maximum recursion depth exceeded","1000","stack overflow at line 2"], 1, "3,000 open calls are more than the limit of 1,000."],
  ["t", "How do you develop a recursive function without getting lost in the calls?", "I define exactly what the function returns, in one sentence. Then I write the base case, the smallest input whose answer I know. For the step I assume that the call with the smaller input already returns the right answer, and only think about how I get from there to the answer for the present input. Then I check that each branch makes the task smaller and that each branch returns something. I test it with the empty input, with one and with two elements. That is induction, so I need not follow all levels."],
  ["t", "Explain the frame of backtracking with an example.", "There is a shared state, the path. On each level I ask: is the path complete? Then I store a copy. Otherwise I go through all possible choices. For each I check whether it is allowed, make it, call the function for the next level, and take it back. With subsets the choice is item i in or out, with permutations any unused element. After the return the state is exactly as before, so that the next choice starts clean. The memory is only O(depth), since only one branch is open."],
  ["t", "Why do beginners get a list of empty lists, and what are the cures?", "They append path itself. All levels work with one list object, and results then holds many references to it. In the end every append has been undone by a pop, so all of them show an empty list. The cure is a copy at the moment of storing, path[:] or tuple(path). Another way is to hand on a new list with each call, path + [x], then nothing is shared, but each step copies. Or a generator that yields tuples."],
  ["t", "What is pruning, and which kinds do you know?", "Pruning means leaving a branch as soon as no solution can lie below it. First, check the rule at each choice and not at the end, as with the queens. Second, sort the choices, so that after the first one that is too large all others can be skipped with break. Third, estimate a bound: if even with everything that is left the goal cannot be reached, go back. The worst case stays exponential, but cutting near the root removes huge subtrees, and in practice that is often a factor of thousands."],
  ["t", "When does recursion become a problem in Python, and what do you do?", "When the depth grows with the size of the data: a linked list, a path-like tree, a depth-first search in a large graph. The limit is 1,000 frames, then a RecursionError comes. I rewrite it as a loop with a list as the stack, or I choose breadth-first search. I raise the limit with sys.setrecursionlimit only for a known, moderate depth. With input from outside the depth is also a matter of security, since somebody can send deeply nested data on purpose."],
  ["t", "How do you avoid duplicates when the input contains equal elements?", "I sort the input, so that equal ones stand side by side. On each level of the recursion I skip an element that equals its left neighbour, if the neighbour was a choice on the same level: i > start and items[i] == items[i − 1]. The first of the equal ones is allowed, so that results with several equal elements stay possible. With permutations the condition is: skip if the equal left neighbour is not used in this path. A set of tuples at the end works too, but does all the work several times."],
  ["t", "Explain your solution for the N queens and its cost.", "In each row there must be exactly one queen, so level r decides the column in row r. Attacked squares I recognise with three sets: columns, row − col for the falling and row + col for the rising diagonals, each question O(1). If a square is free, I enter it in the three sets, go to the next row and take it out again. When row n is reached, a solution is complete. An upper bound is n!, since each column is used once, and pruning makes it much smaller. Memory is O(n)."],
  ["t", "When do you use itertools, and when a search of your own?", "If I really need all combinations, permutations or products, itertools is right: tested, written in C, and it delivers one after the other without storing them. If there are conditions that rule out many cases early, it is wrong, because it cannot prune: it would produce millions of permutations of which I throw nearly all away. Then I write the recursion and check at each choice. In an interview I say this in one sentence and ask whether I should write it by hand."],
  ["t", "How do you decide between backtracking and dynamic programming?", "I look at the question and the arguments. If all solutions are to be listed, I must visit each one, so backtracking. If only the number, the best value or yes/no is wanted, the way to a state is often unimportant, and only the state counts, for example index and rest. If the same state is reached by many ways, I store its answer, and an exponential search becomes polynomial. A test: write the recursion, look whether the arguments repeat, and put @cache above it."],
  ["t", "How do you turn this recursion into a loop: visiting all nodes of a tree in preorder?", "I take a list as a stack and put the root on it. As long as it is not empty, I pop a node, visit it, and push its children, in reverse order, so that the left one comes off first. The list plays the role of the frames: it holds what is still to be done. The depth is then limited only by memory. For postorder it is harder, because the node comes after its children; I push a pair (node, already expanded) or produce the reversed order and turn it round."],
  ["c", "Phone keys", "Write `words(digits)`: all letter combinations for a phone number, in the order of the keys (2 = abc, 3 = def, 4 = ghi, 5 = jkl, 6 = mno, 7 = pqrs, 8 = tuv, 9 = wxyz). For an empty string return `[]`. Write the recursion yourself.", `def words(digits):
    keys = {"2": "abc", "3": "def", "4": "ghi", "5": "jkl", "6": "mno", "7": "pqrs", "8": "tuv", "9": "wxyz"}
    return [c for d in digits for c in keys[d]]`, `assert words("23") == ["ad", "ae", "af", "bd", "be", "bf", "cd", "ce", "cf"]
assert words("") == [], "no digits, no words"
assert words("9") == ["w", "x", "y", "z"]
assert len(words("7979")) == 256`, `def words(digits):
    keys = {"2": "abc", "3": "def", "4": "ghi", "5": "jkl", "6": "mno", "7": "pqrs", "8": "tuv", "9": "wxyz"}
    results, path = [], []

    def go(i):
        if i == len(digits):
            results.append("".join(path))
            return
        for ch in keys[digits[i]]:
            path.append(ch)
            go(i + 1)
            path.pop()

    if digits:
        go(0)
    return results`],
  ["c", "Balanced brackets", "Write `brackets(n)`: all correct texts of n pairs of `()`, sorted. Prune instead of testing at the end: for n = 11 there are 58,786 results but 4 million texts.", `from itertools import product
def brackets(n):
    return ["".join(p) for p in product("()", repeat=2 * n) if p.count("(") == n]`, `assert brackets(1) == ["()"]
assert brackets(3) == ["((()))", "(()())", "(())()", "()(())", "()()()"]
assert brackets(0) == [""]
assert [len(brackets(n)) for n in range(1, 7)] == [1, 2, 5, 14, 42, 132]
import time
start = time.perf_counter()
assert len(brackets(11)) == 58786
assert time.perf_counter() - start < 5, "too slow: prune"`, `def brackets(n):
    results = []

    def go(text, opened, closed):
        if len(text) == 2 * n:
            results.append(text)
            return
        if opened < n:
            go(text + "(", opened + 1, closed)
        if closed < opened:
            go(text + ")", opened, closed + 1)

    go("", 0, 0)
    return results`],
  ["c", "Sum without repetition", "Write `sums(items, goal)`: all combinations of the positive numbers in `items` with the sum `goal`; each element is used at most once, and no combination appears twice, even if `items` has equal numbers. Each result is a sorted list, and the results are sorted.", `def sums(items, goal):
    found = []
    def go(start, rest, path):
        if rest == 0:
            found.append(path)
        for i in range(start, len(items)):
            go(i + 1, rest - items[i], path + [items[i]])
    go(0, goal, [])
    return found`, `assert sums([10, 1, 2, 7, 6, 1, 5], 8) == [[1, 1, 6], [1, 2, 5], [1, 7], [2, 6]]
assert sums([2, 5, 2, 1, 2], 5) == [[1, 2, 2], [5]]
assert sums([3], 2) == [] and sums([], 1) == []
import time
start = time.perf_counter()
assert sums([1] * 28, 14) == [[1] * 14]
assert sums(list(range(50, 90)), 60) == [[60]]
assert time.perf_counter() - start < 2, "too slow: skip equal ones and stop early"`, `def sums(items, goal):
    items, found = sorted(items), []

    def go(start, rest, path):
        if rest == 0:
            found.append(path[:])
            return
        for i in range(start, len(items)):
            if items[i] > rest:
                break
            if i > start and items[i] == items[i - 1]:
                continue
            path.append(items[i])
            go(i + 1, rest - items[i], path)
            path.pop()

    go(0, goal, [])
    return found`],
],
/* == end recursion-backtracking == */
/* == binary-search-patterns == */
'binary-search-patterns': [
  ["m", "How many questions does binary search need at most for 1,000,000 sorted elements, roughly?", ["1,000","20","100","500,000"], 1, "2²⁰ is a little more than a million."],
  ["m", "Template with `while low < high`. The condition holds at mid. Why `high = mid` and not `mid - 1`?", ["mid itself may be the first yes","Because mid is rounded up","Because high is not included","Otherwise the loop would never end"], 0, "With mid − 1 you could throw the answer away."],
  ["m", "Same template, the condition does not hold at mid. Why `low = mid + 1`?", ["To avoid duplicates","Because the list starts at 1","mid is ruled out, and without + 1 the loop could run for ever","So that low becomes larger than high"], 2, "With low = mid and two elements left nothing would change any more."],
  ["m", "What does the invariant of the template say?", ["low and high are always different","mid is always the middle element of the list","The list between low and high is sorted","Left of low all answers are no, from high on all are yes"], 3, "When both meet, the border between no and yes is found."],
  ["m", "`bisect_left(a, x)` returns", ["the index of x or −1","the first index with `a[i] >= x`","the last index with `a[i] <= x`","True or False"], 1, "It is the place where x belongs, whether it is there or not."],
  ["m", "How do you count how often x occurs in a sorted list, in O(log n)?", ["`a.count(x)`","`bisect_left(a, x) - bisect_right(a, x)`","`len(a) - bisect_left(a, x)`","`bisect_right(a, x) - bisect_left(a, x)`"], 3, "The place behind the end minus the beginning."],
  ["m", "What does `insort(a, x)` cost?", ["O(n), since the elements behind have to move","O(log n)","O(1)","O(n log n)"], 0, "Only the search is O(log n). The insertion into a list is not."],
  ["m", "`bisect_left(orders, 100, key=lambda o: o.total)`. To what is the key applied?", ["To the 100 and to the elements","Only to the 100","Only to the elements of the list","To the result"], 2, "So x is given as an already finished key value. Different from what many expect."],
  ["m", "What happens if the list is not sorted?", ["ValueError","bisect sorts it first","Python warns","An arbitrary, possibly wrong index comes back, without an error"], 3, "Nobody checks the order, since that would cost O(n)."],
  ["m", "Rotated sorted list without duplicates. Which condition leads to the smallest element?", ["`a[i] > a[0]`","`a[i] <= a[-1]`","`a[i] < a[i + 1]`","`a[i] == min(a)`"], 1, "First no, then yes, also if the list is not rotated at all."],
  ["m", "Which wording is typical for a search on the answer?", ["“all pairs with the sum t”","“the longest substring”","“the smallest capacity with which it can be done in d days”","“group the words”"], 2, "A question “is c enough?” that changes once from no to yes."],
  ["m", "Splitting packages among d days: which lower border for the limit makes sense?", ["The heaviest package","0","The sum of all packages","The average, rounded down"], 0, "With less, this package would not fit on any day."],
  ["m", "Why is `int(n ** 0.5)` dangerous for large n?", ["It is too slow","It raises an OverflowError from 10¹⁰ on","It rounds up","Floats have only 53 bits, so the result can be off by one"], 3, "`math.isqrt` calculates exactly with integers."],
  ["m", "Binary search with real numbers. How do you end the loop most safely?", ["`while low != high`","With a fixed number of rounds, for example 100","`while high - low > 1e-18`","`low = mid + 1`"], 1, "Comparing with a tiny number can run for ever if floats are further apart than that."],
  ["m", "There is one single question to an unsorted list. What is best?", ["Sort, then bisect","Build a set","A linear search","A heap"], 2, "O(n) beats O(n log n). Sorting pays off with many questions."],
  ["m", "You do not know the length of the sorted data (an API with pages). How do you search?", ["Double the upper border until it is large enough, then search between","Load everything","Start in the middle of the maximum integer","That is not possible"], 0, "1, 2, 4, 8 … takes log n steps, and so does the search after it."],
  ["m", "The tariff: below 50 free, from 50 on 5 %, from 100 on 10 %. Which call gives the index of the rate?", ["`bisect_left([50, 100], amount)`","`[50, 100].index(amount)`","`bisect_right([0, 50, 100], amount)`","`bisect_right([50, 100], amount)`"], 3, "At exactly 50 it must already be 1, so equal values belong to the left of the result."],
  ["m", "Which combination leads to an endless loop?", ["`low < high`, `high = mid`, `low = mid + 1`","`low <= high`, `high = mid`, `low = mid + 1`","`low <= high`, `high = mid - 1`, `low = mid + 1`","`low <= high`, `high = mid - 1`, `low = mid + 1`, `return mid` on a hit"], 1, "If low equals high and the answer is yes, nothing changes any more."],
  ["m", "Which loss does the recursive version with `search(a[mid + 1:], x)` have?", ["None","It only works with numbers","The slice copies, so O(n), and the index refers to the piece","It finds only the last element"], 2, "Hand on low and high, or write the loop."],
  ["m", "Where does `git bisect` get its order from?", ["The error came in at one commit and is in all later ones","The commits are sorted by name","It tests each commit once","From the size of the changes"], 0, "No, no, no, yes, yes. If the error comes and goes, bisect can give a wrong commit."],
  ["o", `from bisect import bisect_left, bisect_right
a = [1, 3, 3, 3, 8]
print(bisect_left(a, 3), bisect_right(a, 3), bisect_left(a, 4))`, ["1 3 4","1 4 4","2 4 3","1 4 -1"], 1, "The 4 would belong to where the 8 stands now."],
  ["o", `from bisect import bisect
print("FDCBA"[bisect([60, 70, 80, 90], 80)], "FDCBA"[bisect([60, 70, 80, 90], 59)])`, ["C F","B D","C D","B F"], 3, "`bisect` is `bisect_right`: at exactly 80 the better mark is reached."],
  ["o", `low, high, steps = 0, 16, 0
while low < high:
    mid = (low + high) // 2
    steps += 1
    if mid >= 5:
        high = mid
    else:
        low = mid + 1
print(low, steps)`, ["5 4","5 5","4 4","5 16"], 0, "8 yes, 4 no, 6 yes, 5 yes. Four questions for 16 possibilities."],
  ["o", `from bisect import insort
a = [10, 20, 30]
insort(a, 20)
insort(a, 5)
print(a, len(a))`, ["[5, 10, 20, 30] 4","[10, 20, 20, 30, 5] 5","[5, 10, 20, 20, 30] 5","None 5"], 2, "insort changes the list and keeps duplicates."],
  ["o", `from bisect import bisect_left
a = [30, 10, 20]
print(bisect_left(a, 10))`, ["1","0","-1","ValueError: list is not sorted"], 1, "mid = 1: a[1] = 10 >= 10, go left. a[0] = 30 >= 10: 0. Wrong, but without a complaint."],
  ["o", `from math import isqrt
print(isqrt(24), isqrt(25), isqrt(0), int(24 ** 0.5))`, ["4 5 0 4","5 5 0 5","4 5 0 5","4.9 5.0 0 4"], 0, "Always rounded down, and exact for numbers of any size."],
  ["o", `from bisect import bisect_left
words = ["Ant", "bee", "Cat", "dog"]
print(bisect_left(words, "cat", key=str.lower), bisect_left(words, "cat"))`, ["2 2","1 2","3 4","2 3"], 3, "Without a key capital letters come before small ones: \"Cat\" < \"cat\" <= \"dog\"."],
  ["o", `a = [4, 5, 1, 2, 3]
low, high = 0, len(a) - 1
while low < high:
    mid = (low + high) // 2
    if a[mid] <= a[-1]:
        high = mid
    else:
        low = mid + 1
print(low, a[low])`, ["4 3","0 4","2 1","1 5"], 2, "The first element that is not larger than the last one is the smallest."],
  ["o", `from math import ceil
piles, hours = [30, 11, 23, 4, 20], 6
need = lambda k: sum(ceil(p / k) for p in piles)
print(need(22), need(23), next(k for k in range(1, 31) if need(k) <= hours))`, ["6 5 22","7 6 23","8 6 23","7 6 30"], 1, "22: 2+1+2+1+1 = 7. 23: 2+1+1+1+1 = 6. The first yes is 23."],
  ["o", `from bisect import bisect_right
times, prices = [9, 12, 17], [100, 105, 98]
print([prices[bisect_right(times, t) - 1] for t in (9, 11, 12, 20)])`, ["[100, 105, 105, 98]","[98, 100, 105, 98]","[100, 100, 105, 98]","[100, 100, 100, 98]"], 2, "The last entry that is not later than t. For t = 8 it would be index −1, a wrong hit at the end: check that case."],
  ["o", `low, high = 0.0, 2.0
for _ in range(60):
    mid = (low + high) / 2
    if mid * mid > 2:
        high = mid
    else:
        low = mid
print(round(low, 6))`, ["1.414214","1.5","2.0","1.0"], 0, "After 60 halvings low and high are neighbours. The loop ends with certainty."],
  ["o", `def f(a, x):
    low, high = 0, len(a)
    while low < high:
        mid = (low + high) // 2
        if a[mid] >= x:
            high = mid
        else:
            low = mid + 1
    return low
print(f([], 5), f([1, 2], 5), f([7], 5))`, ["0 -1 0","IndexError: list index out of range","None 2 0","0 2 0"], 3, "Empty: 0. Larger than all: the length. Both are places, not hits."],
  ["t", "Explain the template for “the first yes” and why it is correct.", "I look for the first index at which a condition holds, and the answers run no … no, yes … yes. The invariant: left of low only no, from high on only yes. At the start both parts are empty, low = 0 and high = n. I ask at mid. With yes, high = mid, since mid itself may be the first. With no, low = mid + 1. Each time the range gets smaller, because mid is rounded down and so less than high. When low equals high, nothing is unknown, and low is the answer, or n if there is no yes."],
  ["t", "What is the difference between `bisect_left` and `bisect_right`? Give a use for each.", "bisect_left gives the first place with a[i] >= x, so the beginning of equal elements. I use it to test whether x is there and to find the first element from x on. bisect_right gives the first place with a[i] > x, behind the equal ones. I use it for levels, where the limit itself already counts, and minus one for “the last entry that is not later than t”. The difference of both is the number of occurrences, in O(log n) in place of count with O(n)."],
  ["t", "What does “binary search on the answer” mean? Give an example.", "I do not search in the data but among the possible answers. It needs a question “is k enough?” whose answer changes only once from no to yes when k grows. Example: the smallest load limit with which all packages can be shipped in five days. For a given limit I check with a greedy pass how many days are needed, O(n). A larger limit never needs more days. So I search between the heaviest package and the sum of all, and that makes O(n · log sum)."],
  ["t", "How do you search in a rotated sorted list?", "I first find the turning point, the smallest element: the first index with a[i] <= a[-1]. The elements of the front part are all larger than the last one, those behind it are not, so the answers have the right order. Then I know in which of the two sorted parts x must lie: if x <= a[-1], behind the turning point, otherwise before. There I do a normal search. That is two times O(log n). With duplicates the comparison can become undecidable, then the worst case is O(n)."],
  ["t", "Which mistakes happen most often with binary search?", "Mixing two versions: low <= high together with high = mid never ends. low = mid without + 1 hangs with two elements. Not checking after the search whether the index lies in the list and the value is really x. Applying it to unsorted data, which gives a wrong answer silently. Slices in the recursion, which make it O(n). And with duplicates returning any hit instead of the first. I avoid all this by always using the same template and saying the invariant aloud."],
  ["t", "When is a set better than a sorted list with bisect, and when is it the other way round?", "If I only ask “is x there”, the set wins with O(1) on average, and inserting is cheap too. The sorted list wins as soon as order matters: the next larger element, the closest one, all from a to b, how many are smaller than x. It also needs less memory. If the data changes often, insort costs O(n) per insertion. Up to some ten thousand elements that is no problem, beyond that I take sortedcontainers or a database with an index."],
  ["t", "How does the search work if the length is not known?", "I look for an upper border by doubling: ask at 1, 2, 4, 8 and so on, until the condition holds or the data ends. That takes about log n steps, where n is the position of the answer. Then the border lies between the last no and this yes, and I search there with the template. This is called exponential search. It is useful for streams, for pages of an API and for functions such as “from which size on does the test fail”."],
  ["t", "Why can `int(math.sqrt(n))` be wrong, and what do you do instead?", "A float has 53 bits for the digits. From 2⁵³ on not every integer can be represented, so n itself is already rounded, and then the root as well. The result can be one too large, for example for n = k² − 1 with a large k. Then k² > n, though it should not be. math.isqrt calculates with integers and is exact for any size. If I had to write it myself, I would search the first k with k · k > n and subtract one."],
  ["t", "You have a slow test and 500 changes since the last good version. How do you proceed?", "With git bisect: I mark the current version as bad and the old one as good, and git checks out the middle. I run the test, say good or bad, and after about nine rounds the guilty commit stands there. With git bisect run and a script it goes by itself. The condition is that the error is in all versions after it came in. If the test is flaky, a wrong answer sends the search into the wrong half, so I repeat it several times per version. Versions that do not build I skip."],
  ["t", "How does an interviewer recognise that you have understood binary search, and not only learned it?", "I say what I am looking for as a question with yes or no, and that the answers change only once. I name what low and high promise, and derive each branch from it. I choose the borders so that the answer certainly lies between, including the case “no hit”. I test empty, one element, larger than all. I can turn it into variants, first and last position, rotated, on the answer, without writing new code. And I mention bisect with key for real work."],
  ["c", "First and last place", "Write `span(a, x)`: the first and the last index of x in the sorted list `a` as a tuple, or `(-1, -1)`. It must need O(log n) accesses, the tests count them. Do not use `bisect`.", `def span(a, x):
    if x not in a:
        return -1, -1
    first = a.index(x)
    return first, first + a.count(x) - 1`, `class Counted:
    def __init__(self, data): self.data, self.reads = data, 0
    def __len__(self): return len(self.data)
    def __getitem__(self, i):
        assert isinstance(i, int), "no slices"
        self.reads += 1
        return self.data[i]
for data, x, want in [([5, 7, 7, 8, 8, 10], 8, (3, 4)), ([5, 7, 7, 8], 6, (-1, -1)), ([], 1, (-1, -1)), ([3], 3, (0, 0)), ([2, 2, 2], 2, (0, 2)), ([1, 2], 9, (-1, -1)), ([4, 5], 1, (-1, -1))]:
    assert span(Counted(data), x) == want, (data, x)
big = Counted([1] * 40_000 + [2] * 40_000 + [3] * 20_000)
assert span(big, 2) == (40_000, 79_999)
assert big.reads < 60, f"{big.reads} accesses"`, `def span(a, x):
    def first(ok):
        low, high = 0, len(a)
        while low < high:
            mid = (low + high) // 2
            if ok(a[mid]):
                high = mid
            else:
                low = mid + 1
        return low

    start = first(lambda v: v >= x)
    if start == len(a) or a[start] != x:
        return -1, -1
    return start, first(lambda v: v > x) - 1`],
  ["c", "The smallest load limit", "Write `limit(packages, days)`: the smallest daily limit with which all packages can be sent in at most `days` days. The order of the packages is fixed, a package cannot be divided. The weights may be large (up to 10**12).", `def limit(packages, days):
    return max(max(packages), sum(packages) // days)`, `assert limit([1, 2, 3, 4, 5, 6, 7, 8, 9, 10], 5) == 15
assert limit([7, 2, 5, 10, 8], 2) == 18
assert limit([3, 2, 2, 4, 1, 4], 3) == 6
assert limit([5], 3) == 5 and limit([1, 1, 1], 1) == 3
import time
start = time.perf_counter()
assert limit([10**12, 1, 10**12], 2) == 10**12 + 1
assert time.perf_counter() - start < 2, "too slow: halve the range of answers"`, `def limit(packages, days):
    def needed(cap):
        n, load = 1, 0
        for p in packages:
            if load + p > cap:
                n, load = n + 1, 0
            load += p
        return n

    low, high = max(packages), sum(packages)
    while low < high:
        mid = (low + high) // 2
        if needed(mid) <= days:
            high = mid
        else:
            low = mid + 1
    return low`],
  ["c", "Prices over time", "Write `class History` with `set(time, price)` and `at(time)`. `at` returns the price that was valid at this time: the last one with a time not later than it, or None. `set` is called with times in any order; the same time again replaces the price. `at` must be O(log n).", `class History:
    def __init__(self):
        self.prices = {}
    def set(self, time, price):
        self.prices[time] = price
    def at(self, time):
        return self.prices.get(time)`, `h = History()
assert h.at(5) is None
h.set(10, 100); h.set(20, 120); h.set(15, 110)
assert [h.at(t) for t in (9, 10, 14, 15, 19, 20, 99)] == [None, 100, 100, 110, 110, 120, 120]
h.set(15, 111)
assert h.at(17) == 111 and h.at(20) == 120
import time
big = History()
for i in range(20_000):
    big.set(i, i)
start = time.perf_counter()
for i in range(20_000):
    assert big.at(i + 0.5) == i
assert time.perf_counter() - start < 2, "too slow"`, `from bisect import bisect_left, bisect_right

class History:
    def __init__(self):
        self.times, self.prices = [], []

    def set(self, time, price):
        i = bisect_left(self.times, time)
        if i < len(self.times) and self.times[i] == time:
            self.prices[i] = price
        else:
            self.times.insert(i, time)
            self.prices.insert(i, price)

    def at(self, time):
        i = bisect_right(self.times, time)
        return self.prices[i - 1] if i else None`],
],
/* == end binary-search-patterns == */
/* == sorting-algorithms == */
'sorting-algorithms': [
  ["m", "Where does merge sort do its real work?", ["When dividing","When merging, on the way back from the recursion","In the base case","When choosing the pivot"], 1, "Dividing only calculates a middle. With quicksort it is the other way round."],
  ["m", "How much additional memory does the usual merge sort for lists need?", ["O(n)","O(1)","O(log n)","O(n log n)"], 0, "For merging a second list is needed. For linked lists it is not."],
  ["m", "What does a stable sort promise?", ["It always needs the same time","It never raises an error","Equal elements keep their former order","It needs no additional memory"], 2, "So you can sort by several criteria one after the other."],
  ["m", "When does quicksort become O(n²)?", ["With random data","With an odd length","If all elements are different","If the pivot is again and again the smallest or the largest element"], 3, "For example with the first element as the pivot and a sorted list."],
  ["m", "How do you protect quicksort from the bad case?", ["Sort the list before","Choose the pivot at random","Always choose the last element","Raise the recursion limit"], 1, "Then no particular input triggers it any more."],
  ["m", "Which method has a guaranteed O(n log n) and needs only O(1) additional memory?", ["Merge sort","Quicksort","Heapsort","Timsort"], 2, "Its price: it is not stable and jumps about in memory."],
  ["m", "Why is insertion sort used inside of Timsort?", ["It is stable, and all others are not","It needs no comparisons","It is O(n log n) for short lists","For short pieces it has the least overhead"], 3, "O(n²) does not matter with 40 elements. The constant decides."],
  ["m", "How many comparisons does any comparison sort need at least in the worst case, roughly?", ["log₂(n!), about n log n","n","n²","log n"], 0, "There are n! orders, and each comparison gives one bit."],
  ["m", "When is counting sort a good choice?", ["With floats","With arbitrary 64-bit numbers","With whole numbers in a small range","With long strings"], 2, "O(n + k): with a huge k the counters would be larger than the data."],
  ["m", "Python’s `sorted` gets a list that is already in order. What does it cost?", ["O(n log n) as always","O(n), n − 1 comparisons","O(1), it is recognised at once","O(n²)"], 1, "Timsort finds a single run."],
  ["m", "How often is the key function called in `sorted(items, key=f)`?", ["For each comparison twice","n log n times","Only for equal elements","Once per element"], 3, "The keys are calculated before. That is why key is better than cmp_to_key."],
  ["m", "Sort by points falling, with equal points by name rising. Which way is right?", ["`sort(key=name)`, then `sort(key=points, reverse=True)`","`sort(key=points, reverse=True)`, then `sort(key=name)`","`sort(key=(points, name), reverse=True)`","Only possible with cmp_to_key"], 0, "The less important one first. The second sort is stable, also with reverse."],
  ["m", "You need the 10 smallest of 10 million numbers. What is best?", ["`sorted(a)[:10]`","Quicksort of your own","`heapq.nsmallest(10, a)`","`min(a)` ten times"], 2, "O(n log 10), and only ten elements are held in memory."],
  ["m", "What does `heapq.heapify` cost for n elements?", ["O(n log n)","O(n)","O(log n)","O(n²)"], 1, "Most elements stand near the bottom and sink only a little."],
  ["m", "A file is 50 GB, the memory 8 GB. How do you sort it?", ["Quicksort on the file","Heapsort in place","Read it line by line and insert with insort","Sort pieces that fit into memory, write them away, merge them"], 3, "External merge sort. `heapq.merge` reads all pieces at the same time, line by line."],
  ["m", "What is quickselect?", ["Partition, then go on only in the side that contains the k-th element","Quicksort for short lists","A heap with k elements","Binary search in a sorted list"], 0, "O(n) on average, since the remaining part halves each time: n + n/2 + n/4 …"],
  ["m", "What does `items.sort()` return?", ["The sorted list","A copy","None","An iterator"], 2, "It sorts in place. `items = items.sort()` loses the list."],
  ["m", "Quicksort with many equal elements: what prevents the bad case?", ["Stability","A partition into three regions: smaller, equal, larger","A second list","Sorting the equal ones first"], 1, "All equal ones are finished at once and do not go into the recursion."],
  ["m", "Counting inversions with merge sort: an element is taken from the right half. What is added?", ["1","The number of elements left on the right","The index of the element","The number of elements still waiting on the left"], 3, "All of them are larger and stood in front of it."],
  ["m", "Which of these is NOT stable?", ["Merge sort","Insertion sort","Heapsort","Python’s `sorted`"], 2, "It swaps over long distances, so equal ones can overtake each other."],
  ["o", `a = [3, 1, 2]
b = a.sort()
print(a, b)`, ["[3, 1, 2] [1, 2, 3]","[1, 2, 3] [1, 2, 3]","[1, 2, 3] None","[3, 1, 2] None"], 2, "sort works in place and returns None. sorted returns a new list."],
  ["o", `words = ["bb", "a", "cc", "d"]
print(sorted(words, key=len), sorted(words, key=len, reverse=True))`, ["['a', 'd', 'bb', 'cc'] ['bb', 'cc', 'a', 'd']","['a', 'd', 'bb', 'cc'] ['cc', 'bb', 'd', 'a']","['d', 'a', 'cc', 'bb'] ['bb', 'cc', 'a', 'd']","['a', 'bb', 'cc', 'd'] ['d', 'cc', 'bb', 'a']"], 0, "With reverse=True equal ones keep their order too: it is not simply turned round."],
  ["o", `a = [4, 3, 2, 1]
moves = 0
for i in range(1, 4):
    x, j = a[i], i
    while j and a[j - 1] > x:
        a[j] = a[j - 1]
        j -= 1
        moves += 1
    a[j] = x
print(a, moves)`, ["[1, 2, 3, 4] 3","[1, 2, 3, 4] 4","[1, 2, 3, 4] 12","[1, 2, 3, 4] 6"], 3, "1 + 2 + 3: the worst case of insertion sort, n(n − 1)/2."],
  ["o", `def parts(a):
    p = a[0]
    return [x for x in a if x < p], [x for x in a if x == p], [x for x in a if x > p]
print(parts([4, 7, 4, 1, 9]))`, ["([1, 4], [4], [7, 9])","([1], [4, 4], [7, 9])","([1], [4], [4, 7, 9])","([], [4, 4], [1, 7, 9])"], 1, "Three regions: the equal ones are already in their final place."],
  ["o", `data = [("b", 2), ("a", 2), ("c", 1)]
print(sorted(data, key=lambda t: t[1]))`, ["[('c', 1), ('a', 2), ('b', 2)]","[('b', 2), ('a', 2), ('c', 1)]","[('c', 1), ('b', 2), ('a', 2)]","[('a', 2), ('b', 2), ('c', 1)]"], 2, "Stable: b stood before a and stays there. Without a key a would come first."],
  ["o", `from heapq import merge
print(list(merge([1, 5], [2, 3], [4])), list(merge([3, 1], [2])))`, ["[1, 2, 3, 4, 5] [2, 3, 1]","[1, 2, 3, 4, 5] [1, 2, 3]","[1, 5, 2, 3, 4] [3, 1, 2]","[1, 2, 3, 4, 5] ValueError"], 0, "merge trusts that its inputs are sorted. With [3, 1] the result is wrong, without an error."],
  ["o", `import heapq
h = [5, 3, 8, 1]
heapq.heapify(h)
print(h[0], heapq.heappop(h), heapq.heappop(h), len(h))`, ["5 5 3 2","1 1 3 4","1 1 5 2","1 1 3 2"], 3, "h[0] only looks. Both pops take the smallest one each time."],
  ["o", `counts = [0] * 5
for x in [3, 1, 3, 0]:
    counts[x] += 1
print(counts, [v for v, n in enumerate(counts) for _ in range(n)])`, ["[1, 1, 2, 0, 0] [0, 1, 3, 3]","[1, 1, 0, 2, 0] [0, 1, 3, 3]","[1, 1, 0, 2, 0] [0, 1, 3]","[3, 1, 3, 0, 0] [0, 1, 3, 3]"], 1, "The place in the list is the value, the number in it says how often."],
  ["o", `try:
    print(sorted([3, "1", 2]))
except TypeError as e:
    print("TypeError", sorted([3, "1", 2], key=int))`, ["[1, 2, 3]","TypeError [1, 2, 3]","TypeError ['1', 2, 3]","['1', 2, 3]"], 2, "int and str cannot be compared. The key makes them comparable, the elements themselves stay as they are."],
  ["o", `from functools import cmp_to_key
nums = [3, 30, 34, 5, 9]
s = sorted(map(str, nums), key=cmp_to_key(lambda a, b: -1 if a + b > b + a else 1))
print("".join(s))`, ["9534330","9534303","3430953","3303459"], 0, "The largest number: a stands before b if a + b is larger than b + a. Here a comparison of two is really needed."],
  ["o", `def f(a):
    if len(a) < 2:
        return 0
    m = len(a) // 2
    return 1 + max(f(a[:m]), f(a[m:]))
print(f(range(8)), f(range(9)), f(range(1000)))`, ["8 9 1000","3 3 9","4 5 11","3 4 10"], 3, "The number of levels in merge sort: log₂ n, rounded up."],
  ["o", `a = [1, 2, 3]
print(sorted(a, reverse=True) == a[::-1], sorted(a) is a, a.sort() is None)`, ["True True True","True False True","False False True","True False False"], 1, "sorted always makes a new list, even if nothing had to be changed."],
  ["t", "Explain merge sort: idea, cost, advantages and disadvantages.", "Halve the list, sort both halves in the same way, and merge the two sorted halves by comparing their first elements. A list with fewer than two elements is the base case. There are log n levels, and on each level n elements are merged, so O(n log n) in every case. It is stable if I use <= when merging. Its weakness is the second list, O(n) memory. It is ideal for linked lists and for data on disk, since it only reads forward."],
  ["t", "Explain quicksort and its worst case. How do you avoid it?", "I choose a pivot, bring smaller elements to the left and larger ones to the right, and then the pivot stands in its final place. Both sides are sorted in the same way. On average each division halves roughly, O(n log n), in place. If the pivot is always the smallest or largest, one side is empty and it becomes O(n²), for example with the first element in a sorted list. I choose the pivot at random, use three regions for equal elements, and recurse only into the smaller side, so that the depth stays log n."],
  ["t", "Why can no comparison sort be faster than n log n in the worst case?", "A list of n different elements can be in n! orders, and the program must distinguish all of them, or it would do the same for two orders, and one result would be wrong. A comparison has two possible results, so k comparisons distinguish at most 2ᵏ cases. So 2ᵏ >= n! and k >= log₂(n!), which is about n log₂ n. Methods such as counting sort are not affected, because they do not compare but calculate the place from the value itself."],
  ["t", "What is stability, and where do you use it?", "Equal elements keep the order they had before. I use it to sort by several criteria: first by the less important one, then by the more important one. For example by name, and then by points falling; people with equal points remain in order of their names. With one key as a tuple that would only work if both directions were equal or the value can be negated. Users notice it too: in a table one clicks on “date” and then on “customer” and expects the date order within each customer."],
  ["t", "What does Python do when you call `sorted`? What follows for your code?", "It runs Timsort: it looks for runs that are already in order, extends short ones with insertion sort, and merges them, stable. The key is calculated once per element in advance. In the worst case it is O(n log n), for sorted or nearly sorted data about O(n). So sorting again after a few additions is cheap, and joining sorted lists with sorted(a + b) is fine. I choose key functions instead of cmp_to_key, and I avoid sorting if I only need min, max or the k smallest."],
  ["t", "When would you write a sorting algorithm yourself in Python?", "Practically never for production: the built-in one runs in C and is far faster than anything written in Python. Exceptions are not about sorting as such but about its parts: merging sorted files that do not fit into memory, for which there is heapq.merge, counting for tiny ranges of values, or quickselect for a k-th element, for which numpy.partition exists. In interviews I write it to show recursion and invariants, and I say that I would take sorted in real life."],
  ["t", "Compare heapsort with merge sort and quicksort.", "Heapsort builds a heap in O(n) and takes the smallest or largest n times, each O(log n). So it has a guaranteed O(n log n) like merge sort and needs no second list like quicksort. In practice it is slower than both, because it jumps between parents and children far apart in memory, and it is not stable. The heap itself is more useful than the sort: for the k smallest elements, for merging many sorted streams and as a priority queue. Some libraries change from quicksort to heapsort when the depth gets too large."],
  ["t", "How do you find the k-th smallest element, and what does it cost?", "Sorting and indexing costs O(n log n) and is the simplest. With a heap of size k, heapq.nsmallest(k, a)[-1], it is O(n log k), good for small k and for streams. Quickselect partitions around a random pivot and then goes on only in the part that contains position k: n + n/2 + n/4 and so on, O(n) on average, O(n²) in the worst case. It changes the order of the list. In the interview I name all three and write quickselect if asked."],
  ["t", "How would you sort 50 GB of log lines by time on a machine with 8 GB of memory?", "External merge sort. I read pieces of perhaps 2 GB, sort each in memory with a key for the time stamp, and write it to a file. Then I open all 25 files and merge them with heapq.merge, which holds only one line per file, and write the result line by line. That is two passes over the data. If the logs are already nearly in order per server, I only need the merge. On Linux the program sort does the same, and a database or Spark works by this principle too."],
  ["t", "How do you count the inversions of a list in O(n log n), and what are they good for?", "An inversion is a pair in the wrong order: i < j, but a[i] > a[j]. I extend merge sort: while merging, whenever an element is taken from the right half, it is smaller than all that are still waiting in the left half, so I add their number. The results of both halves are added. The number measures how disordered a list is, 0 for sorted, n(n − 1)/2 for reversed. One uses it to compare rankings, for example the taste of two people in films."],
  ["c", "Merge sort, stable", "Write `merge_sort(items, key=lambda x: x)`: returns a new sorted list, stable, without `sorted`, `sort` or `heapq`. The input stays as it is.", `def merge_sort(items, key=lambda x: x):
    if len(items) < 2:
        return items
    mid = len(items) // 2
    left, right = merge_sort(items[:mid], key), merge_sort(items[mid:], key)
    result = []
    while left and right:
        result.append(left.pop(0) if key(left[0]) < key(right[0]) else right.pop(0))
    return result + left + right`, `import random, inspect
data = [5, 2, 9, 1, 5]
assert merge_sort(data) == [1, 2, 5, 5, 9] and data == [5, 2, 9, 1, 5]
assert merge_sort([]) == [] and merge_sort([1]) == [1]
one = [1]
assert merge_sort(one) is not one, "a new list, also for one element"
runners = [("Ann", 2), ("Ben", 1), ("Cem", 2), ("Dora", 1), ("Eva", 2)]
assert merge_sort(runners, key=lambda r: r[1]) == sorted(runners, key=lambda r: r[1]), "not stable"
rnd = random.Random(8)
big = [(rnd.randrange(50), i) for i in range(3000)]
assert merge_sort(big, key=lambda t: t[0]) == sorted(big, key=lambda t: t[0])`, `def merge_sort(items, key=lambda x: x):
    if len(items) < 2:
        return list(items)
    mid = len(items) // 2
    left, right = merge_sort(items[:mid], key), merge_sort(items[mid:], key)
    result, i, j = [], 0, 0
    while i < len(left) and j < len(right):
        if key(left[i]) <= key(right[j]):
            result.append(left[i])
            i += 1
        else:
            result.append(right[j])
            j += 1
    return result + left[i:] + right[j:]`],
  ["c", "The k-th smallest", "Write `kth(items, k)`: the k-th smallest element (k counts from 1), with quickselect and a random pivot. No sorting, no heap. The input must not be changed. O(n) on average, also with many equal elements.", `def kth(items, k):
    items.sort()
    return items[k - 1]`, `import random, time
class NoSort(list):
    def sort(self, *a, **kw): raise AssertionError("no sorting")
data = NoSort([7, 1, 5, 5, 3])
assert [kth(data, k) for k in range(1, 6)] == [1, 3, 5, 5, 7]
assert list(data) == [7, 1, 5, 5, 3], "the input was changed"
rnd = random.Random(9)
for _ in range(100):
    a = [rnd.randrange(10) for _ in range(rnd.randrange(1, 20))]
    k = rnd.randrange(1, len(a) + 1)
    assert kth(NoSort(a), k) == sorted(a)[k - 1], (a, k)
start = time.perf_counter()
assert kth(NoSort([1] * 50_000), 25_000) == 1
assert kth(NoSort(range(50_000)), 100) == 99
assert time.perf_counter() - start < 3, "too slow"`, `import random

def kth(items, k):
    items = list(items)
    while True:
        pivot = random.choice(items)
        small = [x for x in items if x < pivot]
        equal = items.count(pivot)
        if k <= len(small):
            items = small
        elif k <= len(small) + equal:
            return pivot
        else:
            k -= len(small) + equal
            items = [x for x in items if x > pivot]`],
  ["c", "Results list", "Write `ranking(runners)`: `runners` is a list of tuples `(name, club, points)`. Sort by points falling, with equal points by club rising, then by name rising. Return a list of `(place, name)`; runners with equal points share the place, and the next place is skipped (1, 2, 2, 4).", `def ranking(runners):
    ordered = sorted(runners, key=lambda r: r[2], reverse=True)
    return [(i, r[0]) for i, r in enumerate(ordered, 1)]`, `r = [("Zoe", "B", 10), ("Ann", "B", 20), ("Ben", "A", 10), ("Cem", "B", 30), ("Dora", "A", 5)]
assert ranking(r) == [(1, "Cem"), (2, "Ann"), (3, "Ben"), (3, "Zoe"), (5, "Dora")]
assert ranking([]) == []
assert ranking([("B", "X", 1), ("A", "X", 1)]) == [(1, "A"), (1, "B")]
assert r[0] == ("Zoe", "B", 10), "the input was changed"`, `def ranking(runners):
    ordered = sorted(runners, key=lambda r: (-r[2], r[1], r[0]))
    result, place, last = [], 0, None
    for i, (name, _, points) in enumerate(ordered, 1):
        if points != last:
            place, last = i, points
        result.append((place, name))
    return result`],
],
/* == end sorting-algorithms == */
/* == complexity-python == */
'complexity-python': [
  ["m", "A function is O(n²). The input becomes ten times as large. What happens to the time, roughly?", ["It becomes ten times as long","It stays the same","It becomes a hundred times as long","It becomes twenty times as long"], 2, "10² = 100. That is why the small test was quick and the real data is not."],
  ["m", "What is `x in items` for a list with n elements that does not contain x?", ["O(1)","O(log n)","O(n log n)","O(n)"], 3, "It has to compare every element before it can say no."],
  ["m", "Why is `x in some_set` so fast?", ["The set is sorted, so Python can halve it","The hash of x leads directly to its place in a table","The set stores the last answers","Sets are always small"], 1, "One hash, usually one comparison. A set has no order."],
  ["m", "`pop(0)` on a list with a million elements is slow. Why?", ["All other addresses move one place to the left","The first element must be searched","The list is copied into a new object","All hashes have to be computed again"], 0, "A list has no holes. A deque takes elements from the front in O(1)."],
  ["m", "Which operation on a list is O(1)?", ["`insert(0, x)`","`remove(x)`","`items[-1]`","`items.index(x)`"], 2, "Index access is one calculation: start plus position times 8 bytes."],
  ["m", "What does “amortised O(1)” mean for `append`?", ["Each single call takes the same time","The first call is slow, all others are fast","Only the average machine is that fast","A long series of calls costs a constant amount per call, though single ones copy everything"], 3, "The rare move is shared by the many calls between two moves."],
  ["m", "What would happen if a list always got exactly ten additional places when it is full?", ["n appends would cost O(n²) in total","Nothing would change","append would become O(log n)","The list would need more memory than today"], 0, "A move every ten calls, and each one longer than the last. The reserve must grow in proportion."],
  ["m", "`[x for x in a if x in b]`, both lists with n elements. What is the cost, and what helps?", ["O(n), nothing to do","O(n²); turn b into a set before","O(n log n); sort a before","O(2ⁿ); use a generator"], 1, "Two loops, although only one can be seen. With `known = set(b)` it is O(n)."],
  ["m", "Two loops over the same list, one after the other. Which class is that?", ["O(n²)","O(2ⁿ)","O(n)","O(log n)"], 2, "They are added: 2n, and constants are dropped."],
  ["m", "A sort, then one pass over the list. What is the total?", ["O(n² log n)","O(n)","O(n² + n)","O(n log n)"], 3, "n log n + n: the larger term wins."],
  ["m", "Which line copies the whole list in each round of a loop?", ["`result.append(x)`","`result = result + [x]`","`result += [x]`","`result.extend([x])`"], 1, "`+` builds a new list. The other three change the existing one."],
  ["m", "What does `items[1:]` cost for a list with n elements?", ["O(n), it copies n − 1 addresses","O(1), it is a view","O(log n)","O(1), but only for small lists"], 0, "Slices of lists are copies. NumPy arrays and memoryview give views."],
  ["m", "Binary search with `search(items[mid + 1:], x)`: what is wrong with it?", ["It finds the wrong element","It needs a sorted list","Slices cannot be handed over","The slice copies half of the list, so the search is O(n)"], 3, "Hand over low and high instead. Then it is O(log n)."],
  ["m", "n orders, m customers. For each order you look the customer up in a set built before. What does it cost?", ["O(n × m)","O(n²)","O(n + m)","O(log(n + m))"], 2, "m steps to build the set, n questions. Keep two letters for two inputs."],
  ["m", "What is the space complexity of a recursion of depth n that stores nothing itself?", ["O(1)","O(n), because each open call has a frame","O(n²)","O(log n)"], 1, "The stack counts. A loop would be O(1)."],
  ["m", "The task says n ≤ 100,000. Which solution is too slow in Python?", ["O(n)","O(n log n)","Two passes with a dict","O(n²)"], 3, "That would be ten thousand million steps, with some ten million per second."],
  ["m", "What is the best way to build a long text from 100,000 parts?", ["Collect the parts in a list and call `\"\".join(parts)`","`text = text + part` in a loop","`text = f\"{text}{part}\"` in a loop","`reduce(add, parts)`"], 0, "join knows the total length and copies each part once."],
  ["m", "`words.count(w)` is called for every word of a list with n words. What is better?", ["`sorted(words).count(w)`","`words[:].count(w)`","`Counter(words)`, one pass","A generator with `count`"], 2, "count is a hidden loop. n times n steps become n."],
  ["m", "How many comparisons does `sorted` need for a list with n elements that is already in order?", ["n log n","n − 1","n²","None"], 1, "Timsort looks for runs that are already in order and finds one long one."],
  ["m", "Your colleague compares 40 opening hours pairwise, O(n²). What do you say in the review?", ["It must become O(n log n)","It must use a set","It must be written in C","It is fine as long as n stays that small; clear code counts more"], 3, "1,600 steps are nothing. Big O is about growth, and here nothing grows."],
  ["o", `steps = 0
for i in range(5):
    for j in range(i):
        steps += 1
print(steps)`, ["25","5","10","15"], 2, "0 + 1 + 2 + 3 + 4. In general n(n − 1)/2, that is O(n²)."],
  ["o", `n, steps = 1000, 0
while n > 1:
    n //= 2
    steps += 1
print(steps)`, ["9","500","10","1000"], 0, "1000, 500, 250, 125, 62, 31, 15, 7, 3, 1: nine halvings. log₂ 1000 is 9.97."],
  ["o", `a = [1, 2]
b = a
a = a + [3]
b += [4]
print(a, b)`, ["[1, 2, 3, 4] [1, 2, 3, 4]","[1, 2, 3] [1, 2, 4]","[1, 2, 3] [1, 2]","[1, 2, 3, 4] [1, 2, 4]"], 1, "`a + [3]` is a new list, so a and b part. `+=` changes the old one in place."],
  ["o", `class N:
    seen = 0
    def __init__(self, v): self.v = v
    def __eq__(self, o):
        N.seen += 1
        return self.v == o.v
items = [N(i) for i in range(100)]
print(N(30) in items, N.seen)`, ["True 100","True 30","True 1","True 31"], 3, "From the front, one after the other, until position 30: that is the 31st element."],
  ["o", `from collections import deque
d = deque([1, 2, 3], maxlen=3)
d.append(4)
d.appendleft(0)
print(list(d))`, ["[0, 1, 2, 3, 4]","[0, 2, 3]","[0, 3, 4]","[2, 3, 4]"], 1, "With maxlen the other end falls out: first 1, then 4. Both steps are O(1)."],
  ["o", `copied = 0
def total(items):
    global copied
    if not items:
        return 0
    rest = items[1:]
    copied += len(rest)
    return items[0] + total(rest)
print(total([1, 2, 3, 4, 5]), copied)`, ["15 5","15 15","15 10","15 4"], 2, "4 + 3 + 2 + 1 + 0 copies. The recursion with slices is O(n²)."],
  ["o", `words = ["a", "b", "a", "c", "a"]
visited = 0
def count(w):
    global visited
    n = 0
    for x in words:
        visited += 1
        n += x == w
    return n
best = max(set(words), key=count)
print(best, visited)`, ["a 15","a 5","a 25","a 3"], 0, "Three different words, each time five comparisons. Without `set` it would be 25."],
  ["o", `print(sum([[1], [2, 3], [4]], []))`, ["[[1], [2, 3], [4]]","TypeError: can only concatenate list (not \"int\") to list","10","[1, 2, 3, 4]"], 3, "It works, but each + copies everything so far: O(n²) for many lists. Take chain.from_iterable."],
  ["o", `g = (x * x for x in range(1_000_000))
print(9 in g, next(g))`, ["True 9","True 0","True 16","False 0"], 2, "`in` on a generator consumes it up to the hit. 9 is gone, 16 comes next."],
  ["o", `d = dict.fromkeys(["b", "a", "b", "c", "a"])
print(list(d), len(d))`, ["['b', 'a', 'c'] 3","['a', 'b', 'c'] 3","['b', 'a', 'b', 'c', 'a'] 5","['b', 'c', 'a'] 3"], 0, "Duplicates removed in one pass, in the order of the first appearance."],
  ["o", `calls = 0
def slow():
    global calls
    calls += 1
    return 3
print([x for x in range(5) if x < slow()], calls)`, ["[0, 1, 2] 1","[0, 1, 2] 5","[0, 1, 2] 3","[0, 1, 2] 4"], 1, "The condition is evaluated for each element. Work the limit out once before."],
  ["o", `def pairs(n):
    return sum(1 for a in range(n) for b in range(a + 1, n))
print(pairs(10), pairs(20))`, ["45 90","90 180","100 400","45 190"], 3, "n(n − 1)/2. Twice the input, about four times the pairs."],
  ["t", "How do you work out the complexity of a function? Show it with an example.", "First I say what n is. Then I go line by line: how often does the loop run, and what does each call inside cost? Loops inside each other are multiplied, one after the other they are added, and only the largest term stays. Example: for each of n mails I ask `mail in seen`. With a list that is up to n comparisons, so O(n²). With a set it is O(1) on average, so O(n). At the end I name the space too: the set may hold all mails, O(n)."],
  ["t", "What does amortised complexity mean? Explain it with `list.append`.", "A single append can be O(n): if the block is full, the list gets a larger one and all addresses may be copied. But the new block has a reserve of about one eighth, so the next calls only write one address. Because the reserve grows with the list, moves become rarer, and n appends together cost O(n). Per call that is a constant, amortised O(1). It is a statement about a series, not about each call: one of them can still take long."],
  ["t", "Which Python calls contain a loop that beginners overlook?", "Everything that must look at all elements: `x in list`, `list.count`, `index`, `remove`, `min`, `max`, `sum`, `x in d.values()`, and everything that copies: slices, `list(x)`, `a + b`, `sorted`. At the front of a list `insert(0, x)` and `pop(0)` move all others. Alone they are harmless. Inside a loop they make O(n²). I look for them first when code is slow, and replace them by a set, a dict, a Counter, a deque or a value that I keep up to date."],
  ["t", "When is the list better than the set, although `in` is slower?", "With few elements: comparing five elements is about as fast as hashing, and a set needs more memory, for a million elements about 32 MB against 8 MB. A list also keeps order and duplicates, gives access by position and takes elements that are not hashable. And if I ask only once, building the set costs O(n) as well, so there is nothing to win. The set pays off when I ask many times."],
  ["t", "Why is `result = result + [x]` in a loop a problem, and why is `result += [x]` none?", "`+` creates a new list and copies all old addresses, then the name is bound to it. In round k that is k copies, together about n²/2. `+=` calls `__iadd__`, which extends the existing list in place, amortised O(1) per element. The two also differ in meaning: with `+` other names keep the old list, with `+=` they see the change. For strings there is no change in place, so I collect parts and use join."],
  ["t", "Is a dict lookup always O(1)? What can go wrong?", "On average, yes: hash, place in the table, one or two comparisons. In the worst case all keys have the same hash, then the dict must compare them one after the other, O(n). That happens with a bad `__hash__` of my own, for example one that returns a constant. An attacker could once build strings with equal hashes, so Python hashes str with a random seed per process. Also the hash of a long string or tuple is itself O(length), though a str remembers it."],
  ["t", "An interviewer asks whether your O(n log n) solution can be improved. How do you think?", "I ask what has to be looked at in any case. If each element can matter, O(n) is the lower limit. Then I ask what the sort is for. If only for finding equal elements, a set or dict does it in O(n). If for the largest k, a heap does it in O(n log k). If I need a full order by comparisons, O(n log n) is the best possible. And I say what the improvement costs: mostly O(n) space, and sometimes the code gets harder to read."],
  ["t", "What is space complexity, and which parts are often forgotten?", "It is the additional memory as a function of the input, usually without the input itself. A dict with all words is O(n), a running total O(1). Often forgotten: the stack of a recursion, O(depth), slices and `sorted`, which make copies, and the result if it is as large as the input. Generators keep only one element, so a file of 50 GB can be read with O(1) space, as long as nobody calls `list` on it."],
  ["t", "How do you use the limits of a task to choose the approach?", "I put n into the class and compare with some ten million simple steps per second. Up to about 20 I can try all subsets, 2ⁿ. Up to a few thousand, all pairs, n². Up to a million, O(n log n) or O(n), so sorting, two pointers, a dict, a window. Beyond that only log n or a formula, for example binary search for the answer. So the limits point to the pattern before I have understood all details, and they tell me when simple is good enough."],
  ["t", "Your function is O(n) and a colleague’s is O(n log n), but his is faster. How can that be?", "Big O leaves out constants. My function may run a Python loop with several steps per element, while his calls `sorted`, which runs in C. For a million elements log n is only about 20, and C can easily be thirty times as fast as the interpreter. Also small n, memory access and object creation matter. So the class tells me what happens with growth, and the measurement with real data tells me which one is faster today. I need both."],
  ["c", "Common customers", "Write `common(a, b)`: all elements of the list `a` that also occur in `b`, in the order of `a`, each only once. It must be O(len(a) + len(b)): the tests count the comparisons.", `def common(a, b):
    result = []
    for x in a:
        if x in b and x not in result:
            result.append(x)
    return result`, `class K:
    compared = 0
    def __init__(self, v): self.v = v
    def __hash__(self): return hash(self.v)
    def __eq__(self, o):
        K.compared += 1
        return self.v == o.v
assert common([3, 1, 2, 3], [2, 3, 5]) == [3, 2]
assert common([], [1]) == [] and common([1], []) == []
a, b = [K(i) for i in range(500)], [K(i) for i in range(250, 750)]
got = common(a, b)
assert [k.v for k in got] == list(range(250, 500))
assert K.compared < 3000, f"{K.compared} comparisons: there is a loop inside the loop"`, `def common(a, b):
    known, done, result = set(b), set(), []
    for x in a:
        if x in known and x not in done:
            done.add(x)
            result.append(x)
    return result`],
  ["c", "A list that grows by itself", "Write `class Grow` with `append(x)`, `len()`, index access and the attribute `copies`. Store the elements in a block `self.block = [None] * capacity`, starting with capacity 1. If it is full, double the capacity and copy all elements, counting each copy in `copies`. Index access outside the length raises IndexError.", `class Grow:
    def __init__(self):
        self.block, self.n, self.copies = [None], 0, 0
    def __len__(self):
        return self.n
    def __getitem__(self, i):
        return self.block[i]
    def append(self, x):
        self.block = self.block[:self.n] + [x]
        self.copies += self.n
        self.n += 1`, `g = Grow()
for i in range(1000):
    g.append(i)
assert len(g) == 1000 and g[0] == 0 and g[999] == 999
assert g.copies == 1023, f"{g.copies}: 1 + 2 + 4 + … + 512 is expected"
assert len(g.block) == 1024
for bad in (1000, 1023, 5000):
    try:
        g[bad]
    except IndexError:
        pass
    else:
        raise AssertionError(f"g[{bad}] must raise IndexError")`, `class Grow:
    def __init__(self):
        self.block, self.n, self.copies = [None], 0, 0

    def __len__(self):
        return self.n

    def __getitem__(self, i):
        if not 0 <= i < self.n:
            raise IndexError(i)
        return self.block[i]

    def append(self, x):
        if self.n == len(self.block):
            new = [None] * (2 * len(self.block))
            for i in range(self.n):
                new[i] = self.block[i]
                self.copies += 1
            self.block = new
        self.block[self.n] = x
        self.n += 1`],
  ["c", "Which class is it?", "Write `growth(steps, n)`. `steps` is a function that returns the number of steps for an input size. Compare `steps(2 * n)` with `steps(n)` and return `\"O(1)\"` (factor below 1.2), `\"O(n)\"` (1.8 up to 2.3), `\"O(n²)\"` (3.5 up to 4.5), and otherwise `\"?\"`. `steps(n)` can be 0: then return `\"?\"`.", `def growth(steps, n):
    return "O(n)" if steps(2 * n) > steps(n) else "O(1)"`, `assert growth(lambda n: 7, 100) == "O(1)"
assert growth(lambda n: 3 * n + 20, 1000) == "O(n)"
assert growth(lambda n: n * (n - 1) // 2, 1000) == "O(n²)"
assert growth(lambda n: n.bit_length(), 1000) == "O(1)", "log n hardly grows at all"
assert growth(lambda n: n ** 3, 100) == "?"
assert growth(lambda n: n * n.bit_length(), 1000) == "O(n)", "n log n looks nearly linear"
assert growth(lambda n: 0, 100) == "?"`, `def growth(steps, n):
    a, b = steps(n), steps(2 * n)
    if not a:
        return "?"
    factor = b / a
    if factor < 1.2:
        return "O(1)"
    if 1.8 <= factor <= 2.3:
        return "O(n)"
    if 3.5 <= factor <= 4.5:
        return "O(n²)"
    return "?"`],
],
/* == end complexity-python == */
};
