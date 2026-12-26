export default {
/* == ml-workflow == */
'ml-workflow': [
  ["m", "What is the difference between machine learning and normal programming?", ["The rule is found from examples with answers instead of being written by hand","The program needs no data","The result is always exact","It works only with neural networks"], 0, "You supply examples, an algorithm supplies the rule."],
  ["m", "What should be settled before anybody chooses an algorithm?", ["The random seed","Which decision depends on the prediction, and what a mistake costs","How many layers the network has","Which cloud the training runs in"], 1, "If nobody acts differently because of the answer, the best model is useless."],
  ["m", "You predict how many hours a parcel needs. What kind of problem is it?", ["Classification","Clustering","Regression","Sorting"], 2, "The target is a number. With classes it would be classification."],
  ["m", "What do `X` and `y` stand for by custom?", ["The model and its result","Training data and test data","Rows and columns","The table of features and the target"], 3, "X has n rows and k columns, y has n answers in the same order."],
  ["m", "What is the cut-off time of a training row?", ["The time at which training stops","The oldest row in the table","The moment in which the prediction would have been made","The time limit of the query"], 2, "All features have to be as they were at that moment."],
  ["m", "Training 0.99, test 0.70. What is this?", ["Underfitting","A too small learning rate","A good model","Overfitting"], 3, "The model has remembered accidents of the training data."],
  ["m", "Training 0.62, test 0.61, baseline 0.60. What helps most?", ["Better features, because the present ones hardly contain the answer","A larger test set","Shuffling the rows again","Stronger regularisation"], 0, "Both are poor and close together: underfitting. A simpler model would make it worse."],
  ["m", "What is the validation set for?", ["For the final number in the report","To choose between models and settings","To check the data types","To learn the parameters"], 1, "The test set stays untouched until the choice is made."],
  ["m", "Fifty models were compared on the test set, and the best one is reported. What is wrong?", ["Fifty models need fifty test sets","The number is too low","Nothing, that is what it is for","The number is too good, because the test set took part in the choice"], 3, "The winner is partly the best and partly the luckiest."],
  ["m", "When is a random split misleading?", ["When the rows have an order in time or belong to groups such as customers","When there are more than 10,000 rows","Never, chance is always fair","When the target is a number"], 0, "The split must imitate the situation in which the model is used."],
  ["m", "What does `GroupKFold` guarantee?", ["Each fold contains every group","The classes are balanced","No group appears in training and test at the same time","All groups have the same size"], 2, "For balanced classes and groups together there is StratifiedGroupKFold."],
  ["m", "Why the `gap` in `TimeSeriesSplit(gap=7)`?", ["To shuffle the rows","The answers of the last days before the test would not be known yet in production","Because weekends do not count","To make the training faster"], 1, "If it takes a week to know whether something was late, that week is missing."],
  ["m", "Which column is leakage when predicting late parcels in the evening of dispatch?", ["`weekday`","`refund_paid`","`parcels_in_depot_at_20h`","`distance_km`"], 1, "The refund happens after the late delivery and so betrays the answer."],
  ["m", "You scale all rows with their common mean and split afterwards. What happened?", ["A small leak: training has learned something from the test rows","Nothing, scaling has nothing to do with the target","The model overfits less","The test set becomes larger"], 0, "Learn everything, even a mean, from the training part only."],
  ["m", "Your score jumps from 0.75 to 0.99 because of one new column. What is the first thought?", ["The seed was lucky","Publish at once","Leakage: is this value known at the moment of the prediction?","The test set is too large"], 2, "Too good to be true usually is."],
  ["m", "What does `DummyClassifier(strategy=\"most_frequent\")` do?", ["It trains a small tree","It fills missing values","It chooses the most frequent feature","It always answers with the most frequent class"], 3, "A baseline: everything else has to be better than that."],
  ["m", "5 % of the machines fail. What accuracy does “never fails” reach?", ["50 %","95 %","0 %","5 %"], 1, "That is why accuracy says little about rare classes."],
  ["m", "A needless warning costs 1 euro, a missed case 10 euros. What do you optimise?", ["The training score","Accuracy","The sum of the costs","The number of warnings"], 2, "Accuracy treats both errors alike."],
  ["m", "The first complete version works. What helps most now?", ["Look at wrong predictions one by one and find what they have in common","Search 500 settings at once","Use a larger model","Raise the number of folds"], 0, "Errors show which data or features are missing."],
  ["m", "A warned parcel gets priority and then arrives on time. What does this do to the next training?", ["Nothing","The parcels are counted twice","The model gets better by itself","The data say that such parcels are harmless, although only the treatment helped"], 3, "Feedback loop. A small random group without treatment shows the truth."],
  ["o", `late = [0, 0, 1, 0, 0, 0, 1, 0, 0, 0]
always_on_time = [0] * 10
print(sum(a == b for a, b in zip(late, always_on_time)) / 10, sum(late) / 10)`, ["0.2 0.8","1.0 0.2","0.8 0.2","0.0 0.2"], 2, "The constant is right for all eight that came on time."],
  ["o", `rows = [("Mon", 1), ("Tue", 0), ("Wed", 1), ("Thu", 0), ("Fri", 1)]
cut = int(len(rows) * 0.6)
train, test = rows[:cut], rows[cut:]
print([d for d, _ in train], [d for d, _ in test])`, ["['Mon', 'Wed', 'Fri'] ['Tue', 'Thu']","['Mon', 'Tue', 'Wed'] ['Thu', 'Fri']","['Mon', 'Tue'] ['Wed', 'Thu', 'Fri']","['Mon', 'Tue', 'Wed', 'Thu'] ['Fri']"], 1, "A split by time: the first 60 % for learning, the rest for testing."],
  ["o", `train, test = [2, 4, 6], [100]
right = sum(train) / len(train)
wrong = sum(train + test) / len(train + test)
print(right, wrong)`, ["4.0 26.5","4.0 4.0","28.0 4.0","4.0 28.0"], 3, "With the test value in it the mean moves from 4 to 28: training has seen the test."],
  ["o", `memory = {(620, "rain"): "late", (40, "dry"): "ok"}
def predict(row): return memory.get(row, "?")
seen = [predict(r) for r in memory]
print(seen, predict((621, "rain")))`, ["['late', 'ok'] ?","['late', 'ok'] ok","['?', '?'] late","['late', 'ok'] late"], 0, "Perfect on what it has seen, useless one kilometre further."],
  ["o", `def cost(pairs):
    return sum(1 if warned else 10 * late for late, warned in pairs)

print(cost([(1, 1), (0, 1), (1, 0), (0, 0)]), cost([(1, 0), (1, 0), (0, 0), (0, 0)]))`, ["12 0","12 20","2 2","11 20"], 1, "Two warnings cost 2, one missed parcel 10. Without warnings two missed ones cost 20."],
  ["o", `shops = ["A", "A", "B", "B", "C", "C"]
def mixed(i): return i % 2 == 0
def grouped(i): return shops[i] != "C"
for keep in (mixed, grouped):
    train = {shops[i] for i in range(6) if keep(i)}
    test = {shops[i] for i in range(6) if not keep(i)}
    print(len(train & test), end=" ")`, ["3 0","0 3","0 0","3 3"], 0, "Every second row: all the shops are on both sides. By group: none is."],
  ["o", `events = [("booked", 5), ("weighed", 9), ("shipped", 20), ("complaint", 90)]
cutoff = 20
print([name for name, hour in events if hour <= cutoff])`, ["['booked', 'weighed', 'shipped', 'complaint']","['complaint']","['booked', 'weighed']","['booked', 'weighed', 'shipped']"], 3, "Only what was known at the cut-off may become a feature."],
  ["o", `valid = {"a": 0.70, "b": 0.74, "c": 0.73}
test = {"a": 0.71, "b": 0.71, "c": 0.75}
best = max(valid, key=valid.get)
print(best, test[best])`, ["a 0.71","c 0.75","b 0.71","b 0.74"], 2, "Chosen on validation, reported on test, even if another one happens to be better there."],
  ["o", `def splits(n, k, gap):
    size = n // (k + 1)
    return [(i * size - gap, i * size) for i in range(1, k + 1)]

print(splits(100, 3, 7))`, ["[(26, 33), (59, 66), (93, 100)]","[(25, 25), (50, 50), (75, 75)]","[(18, 32), (43, 57), (68, 82)]","[(18, 25), (43, 50), (68, 75)]"], 3, "Training ends 7 days before the test begins, and it grows from round to round."],
  ["o", `truth = [10, 12, 30]
guess = [12, 12, 20]
errors = [abs(t - g) for t, g in zip(truth, guess)]
print(sum(errors) / 3, sum(e * e for e in errors) / 3 > sum(errors) / 3)`, ["2.67 True","4.0 False","4.0 True","12.0 True"], 2, "The mean absolute error is in hours. Squared, the large error of 10 dominates."],
  ["o", `from statistics import median
delays = [1, 2, 2, 3, 200]
print(median(delays), sum(delays) / len(delays))`, ["2 2.0","2 41.6","3 41.6","2.0 41.6"], 1, "For a baseline with outliers the median is a better constant than the mean."],
  ["o", `import random
a = random.Random(7).sample(range(100), 5)
b = random.Random(7).sample(range(100), 5)
c = random.Random(8).sample(range(100), 5)
print(a == b, a == c)`, ["True False","True True","False True","False False"], 0, "With a fixed seed the split can be repeated. Otherwise a change of the score may be chance."],
  ["t", "Your colleague reports 99 % accuracy. Which questions do you ask?", "First: how frequent is the rare class? With 1 % fraud a constant reaches 99 % as well, so I want the baseline and a metric for the rare class. Second: is there a feature that becomes known only after the event, such as a refund? Third: was something calculated over all rows before the split, for example scaling or a choice of columns? Fourth: are the same customers or later days in training? Fifth: how many models were compared on this test set? Only when all that is in order do I look at the algorithm."],
  ["t", "What is leakage? Give examples and ways to prevent it.", "Leakage means that information gets into training that is not available at the moment of the prediction. One kind is a column from the future: a complaint, a refund, a closed status. The other kind is preparation over all rows, such as mean, choice of features or the average of the target per city before the split. The result is a splendid test score and a poor production. I prevent it by a cut-off time in the query, by a pipeline that learns everything from the training folds, by a split along time and groups, and by distrust of each sudden jump."],
  ["t", "Why do you need three parts of the data and not two?", "The model learns its parameters on the training part. Then I compare many models and settings, and each comparison uses the data on which I compare. If this were the test set, the chosen model would be partly the best and partly the luckiest, and its number would be too good. So I choose on the validation part or by cross-validation, and the test set gives one honest number at the end. If I go on improving after having seen it, it has become a second validation set, and I need fresh data."],
  ["t", "How do you split data for a model that predicts the demand of tomorrow?", "By time, never at random. I train on the past and test on the period after it, best in several rounds with a growing training window, as TimeSeriesSplit does. If the true value is known only after some days, I leave a gap of that length. Features such as averages over the last week are calculated only from data before the cut-off of each row. A random split would let the model learn from days after the tested one and would report a number that cannot be reached in production."],
  ["t", "What is a baseline, and which ones do you use?", "A baseline is the simplest answer against which each model has to prove itself. For classes it is the most frequent class, for numbers the median, for time series the value of yesterday or of the same day last week. Most important is the rule that people already use. It shows whether the effort is worthwhile, puts numbers in proportion, 83 % is little if a constant reaches 82 %, and finds errors: a model below the baseline means a mistake in data or code. If a rule is almost as good, I take the rule."],
  ["t", "How do you choose the metric for a model?", "I start from the decision and what each kind of mistake costs. If a missed case costs ten times as much as a needless warning, I calculate the costs per case and choose model and threshold by them. If costs are unknown, I use precision and recall, or the mean absolute error for numbers, because it is in the unit of the target. I agree on one number for choosing and on some limits that must not get worse, such as response time or results for small groups. Whether it really helps is shown by an A/B test."],
  ["t", "When would you advise against machine learning?", "When the rule can be written down, for example in a contract or a law; when there are only a few examples; when no decision depends on the answer; or when each mistake is dangerous and nobody checks it. A model causes costs for ever: data, monitoring, new training, explanations to customers. If an if statement or a query gets most of the benefit, I begin with that. It is also the baseline that a later model has to beat, so nothing is lost."],
  ["t", "Explain overfitting and underfitting and what you do against them.", "With overfitting the model has learned accidents of the training data: very good there, clearly worse on new data. More data, a simpler model, regularisation, early stopping or fewer features help. With underfitting it is poor on both: the model is too simple, or the features do not contain the answer. Then more rows of the same kind do not help, but better features or a more flexible model do. I see which one it is by comparing the training score, the validation score and the baseline."],
  ["t", "How do you begin an ML project as a backend developer?", "I clarify the decision, the moment, the target and the cost of a mistake. Then I build a table with one row per case and features as they were at that moment, and I split by time or group. After that comes the whole way in its simplest form: baseline, simple model, metric, a small endpoint. Then I read about fifty wrong predictions and improve what they show, usually data and features before algorithms. Each attempt is recorded with data version, code, settings and result, and seeds are fixed."],
  ["t", "What is a feedback loop in machine learning, and what do you do about it?", "The prediction changes the world from which the next training data come. If parcels with high risk get priority, they arrive on time, and the next model learns that such parcels are safe. If only suggested products are shown, only these can be clicked. The data then describe our own behaviour. Remedies are a small random group that is not treated, recording what was done and why, and evaluating by an experiment instead of by old data only. The random group costs a little and is the only honest source of truth."],
  ["c", "Split by time", "Write `split_by_time(rows, valid, test, gap=0)`. Each row is a dict with `day` (an int). The last `test` days go into the test part, the `valid` days before them into validation, and everything earlier into training, but the last `gap` days of the training part are left out. The last day is the largest `day` in the rows. The rows may come in any order; each part is returned sorted by day. Return `(train, valid_rows, test_rows)`. If the training part is empty raise `ValueError`.", `def split_by_time(rows, valid, test, gap=0):
    n = len(rows)
    return rows[:n - valid - test], rows[n - valid - test:n - test], rows[n - test:]`, `rows = [{"day": d, "n": n} for d in (5, 1, 9, 3, 7, 2, 8, 4, 6, 10) for n in range(2)]
a, b, c = split_by_time(rows, valid=2, test=3)
days = lambda part: [r["day"] for r in part]
assert days(a) == [1, 1, 2, 2, 3, 3, 4, 4, 5, 5], "training: everything before the validation days"
assert days(b) == [6, 6, 7, 7] and days(c) == [8, 8, 9, 9, 10, 10]
a, b, c = split_by_time(rows, valid=2, test=3, gap=2)
assert days(a) == [1, 1, 2, 2, 3, 3], "the gap is cut from the end of training"
assert days(b) == [6, 6, 7, 7]
try: split_by_time(rows, valid=5, test=5)
except ValueError: pass
else: assert False, "no training data left"
assert days(rows)[:2] == [5, 5], "do not change the input"`, `def split_by_time(rows, valid, test, gap=0):
    rows = sorted(rows, key=lambda r: r["day"])
    last = rows[-1]["day"]
    first_test = last - test + 1
    first_valid = first_test - valid
    train = [r for r in rows if r["day"] < first_valid - gap]
    if not train:
        raise ValueError("no training data left")
    return (train, [r for r in rows if first_valid <= r["day"] < first_test],
            [r for r in rows if r["day"] >= first_test])`],
  ["c", "Features without the future", "Write `features(events, parcel, cutoff)`. `events` is a list of tuples `(parcel, time, kind, value)`. Return a dict made only from events of this parcel with `time <= cutoff`: `\"kg\"` is the value of the latest `weighed` event (None if there is none), `\"stops\"` the number of `scan` events, `\"hours_since_scan\"` is `cutoff` minus the time of the latest `scan` (None if there is none). Later events must not change the result.", `def features(events, parcel, cutoff):
    mine = [e for e in events if e[0] == parcel]
    return {"kg": mine[-1][3], "stops": len(mine), "hours_since_scan": 0}`, `E = [(81, 1, "weighed", 4.0), (81, 3, "scan", "Berlin"), (82, 4, "scan", "Oslo"), (81, 9, "scan", "Lyon"),
     (81, 6, "weighed", 4.2), (81, 20, "scan", "Rome"), (81, 30, "complaint", "late!"), (81, 25, "weighed", 9.9)]
assert features(E, 81, 10) == {"kg": 4.2, "stops": 2, "hours_since_scan": 1}
assert features(E, 81, 9) == {"kg": 4.2, "stops": 2, "hours_since_scan": 0}, "the cut-off itself still counts"
assert features(E, 81, 2) == {"kg": 4.0, "stops": 0, "hours_since_scan": None}
assert features(E, 82, 10) == {"kg": None, "stops": 1, "hours_since_scan": 6}
assert features(E, 81, 10) == features([e for e in E if e[1] <= 10], 81, 10), "the future must not matter"
assert features([], 1, 5) == {"kg": None, "stops": 0, "hours_since_scan": None}`, `def features(events, parcel, cutoff):
    mine = sorted((e[1], e[2], e[3]) for e in events if e[0] == parcel and e[1] <= cutoff and e[2] in ("weighed", "scan"))
    weights = [v for _, kind, v in mine if kind == "weighed"]
    scans = [t for t, kind, _ in mine if kind == "scan"]
    return {"kg": weights[-1] if weights else None, "stops": len(scans),
            "hours_since_scan": cutoff - scans[-1] if scans else None}`],
  ["c", "The cheapest rule", "Write `choose(rules, valid, test, warn_cost, miss_cost)`. `rules` is a dict of name → function(row) → bool. Rows are dicts with a key `late`. The cost of a rule on some rows is the mean over the rows: `warn_cost` for each warning, `miss_cost` for each late row without a warning, else 0. Add the baselines `\"never\"` and `\"always\"` yourself. Choose the cheapest one on `valid` (ties: the first in the order never, always, then the dict) and return `(name, cost on test)`, rounded to 2 digits. `test` must be used only for the chosen rule.", `def choose(rules, valid, test, warn_cost, miss_cost):
    best = max(rules, key=lambda n: sum(rules[n](r) == r["late"] for r in test))
    return best, 0.0`, `rows = lambda *pairs: [{"km": km, "late": late} for km, late in pairs]
valid = rows((600, True), (700, True), (100, False), (50, False), (550, False))
test = rows((600, True), (10, True), (20, False), (30, False))
seen = []
def far(r): seen.append(("far", r["km"])); return r["km"] > 500
def near(r): seen.append(("near", r["km"])); return r["km"] < 500
assert choose({"near": near, "far": far}, valid, test, 1, 10) == ("far", 2.75)
assert not any(name == "near" and km in (10, 20, 30) for name, km in seen), "the loser was evaluated on test"
assert choose({"far": far}, valid, test, 1, 1) == ("never", 0.5), "warnings as dear as misses: 2/5 against 3/5"
assert choose({}, valid, test, 1, 10) == ("always", 1.0)
assert choose({}, rows((1, False)), test, 0, 5) == ("never", 2.5), "a tie goes to the first"`, `def choose(rules, valid, test, warn_cost, miss_cost):
    rules = {"never": lambda r: False, "always": lambda r: True, **rules}

    def cost(rule, rows):
        return sum(warn_cost if rule(r) else miss_cost * r["late"] for r in rows) / len(rows)

    best = min(rules, key=lambda name: cost(rules[name], valid))
    return best, round(cost(rules[best], test), 2)`],
],
/* == end ml-workflow == */
};
