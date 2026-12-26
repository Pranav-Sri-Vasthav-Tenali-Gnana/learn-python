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
/* == sklearn-pipelines == */
'sklearn-pipelines': [
  ["m", "What is training/serving skew?", ["The model is larger than the memory","The classes are not balanced","Training takes longer than serving","The data are prepared differently in the service than in training"], 3, "The same model gets other input, and no error message appears."],
  ["m", "What does `fit` do in scikit-learn?", ["It searches the best settings","It learns from data and stores the result in the object","It returns the predictions","It changes the table"], 1, "transform changes, predict answers."],
  ["m", "What does the underscore at the end of `mean_` tell you?", ["It is deprecated","The attribute is private","The value was learned by `fit`","It is a parameter of the constructor"], 2, "Parameters have no underscore: strategy, C, alpha."],
  ["m", "Which call belongs to the test data?", ["`scaler.transform(X_test)`","`scaler.fit(X_test)`","`scaler.fit_transform(X_test)`","`StandardScaler().fit_transform(X_test)`"], 0, "Mean and deviation come from the training data."],
  ["m", "A service calls `fit_transform` on each request with one row and StandardScaler. What does the model see?", ["The original numbers","An exception","Always zeros","Values scaled as in training"], 2, "A single row is its own mean, so the difference is 0."],
  ["m", "What must all steps of a Pipeline except the last one have?", ["`predict`","`fit` and `transform`","`predict_proba`","`score`"], 1, "Each step hands a changed table on. Only the last may be a predictor."],
  ["m", "What does `pipe.predict(X)` call on the steps before the last one?", ["`transform`","`fit`","`fit_transform`","Nothing"], 0, "While predicting nothing is learned."],
  ["m", "What is `ColumnTransformer` for?", ["To transpose the table","To rename columns","To sort columns by importance","To treat different columns in different ways and join the results"], 3, "Numbers are scaled, categories encoded, then they stand side by side."],
  ["m", "What happens by default to columns that no part of a ColumnTransformer mentions?", ["They are passed on unchanged","They are dropped","An error is raised","They are scaled"], 1, "remainder=\"drop\". With remainder=\"passthrough\" they are kept."],
  ["m", "Why is the median often better than the mean for filling gaps?", ["Single extreme values do not shift it","The mean is not allowed in pipelines","It is faster to compute","It is always a whole number"], 0, "A typing error of 5,000 kg moves the mean a lot and the median hardly."],
  ["m", "What does `add_indicator=True` in SimpleImputer do?", ["It prints a warning","It removes rows with gaps","It adds a column that says where a value was missing","It fills with −1"], 2, "That something is missing can be a useful feature."],
  ["m", "Why not encode Berlin = 1, Lyon = 2, Oslo = 3 for a linear model?", ["Numbers are not allowed","It needs more memory than one-hot","Trees cannot read it","It would claim an order and distances that do not exist"], 3, "One-hot gives each city a column and a weight of its own."],
  ["m", "“Rome” appears for the first time in production. Which setting avoids the exception?", ["`OneHotEncoder(handle_unknown=\"ignore\")`","`OneHotEncoder(sparse_output=False)`","`OneHotEncoder(drop=\"first\")`","`SimpleImputer(strategy=\"most_frequent\")`"], 0, "All known city columns become 0."],
  ["m", "Which model does NOT need scaled features?", ["Support vector machine","k nearest neighbours","Random forest","Neural network"], 2, "A tree only compares one column with a limit."],
  ["m", "What does `clf__C` mean in a parameter grid?", ["The class of the step","The parameter `C` of the step called `clf`","A private attribute","Two parameters `clf` and `C`"], 1, "Two underscores lead into the nesting, over several levels too."],
  ["m", "Why does the pipeline go into GridSearchCV instead of prepared data?", ["Because of the memory","So that fewer fits are needed","Because GridSearchCV takes no arrays","So that each fold learns the preparation only from its training part"], 3, "Otherwise the held-back part has influenced mean, median and choice of columns."],
  ["m", "4 values of one parameter, 3 of another, 5 folds, refit as usual. How many fits?", ["61","60","17","12"], 0, "4 · 3 · 5 = 60 and one more on all the training data."],
  ["m", "What does `clone(estimator)` copy?", ["Only the learned values","The parameters, not what was learned","Everything, including the learned values","The training data"], 1, "It creates a new object from get_params()."],
  ["m", "What may the constructor of an estimator of your own do?", ["Check them and raise errors","Load the training data","Store its arguments unchanged under the same names","Turn lists into arrays"], 2, "clone and set_params depend on it. Checks belong into fit."],
  ["m", "Why avoid a lambda in `FunctionTransformer` for production?", ["It would be trained anew","Lambdas are slower","scikit-learn forbids it","The pipeline cannot be stored with pickle"], 3, "Use a named function in a module that the service can import."],
  ["o", `class Mean:
    def fit(self, X): self.mean_ = sum(X) / len(X); return self
    def transform(self, X): return [x - self.mean_ for x in X]

m = Mean().fit([2, 4, 6])
print(m.transform([10]), Mean().fit([10]).transform([10]))`, ["[0.0] [0.0]","[6.0] [0.0]","[10] [0.0]","[6.0] [6.0]"], 1, "With the mean of training, 4, the row is 6 above. With its own mean it is always 0."],
  ["o", `log = []
class Step:
    def __init__(self, n): self.n = n
    def fit(self, X): log.append("fit " + self.n); return self
    def transform(self, X): log.append("transform " + self.n); return X

steps = [Step("a"), Step("b")]
for s in steps: s.fit(1).transform(1)
for s in steps: s.transform(2)
print(len(log), log[1:4])`, ["4 ['transform a', 'fit b', 'transform b']","6 ['fit b', 'transform a', 'transform b']","8 ['transform a', 'fit a', 'fit b']","6 ['transform a', 'fit b', 'transform b']"], 3, "Each step learns and changes before the next one learns. Afterwards only transform is called."],
  ["o", `cities = ["Berlin", "Lyon", "Oslo"]
def one_hot(city): return [int(city == c) for c in cities]
print(one_hot("Oslo"), one_hot("Rome"), sum(one_hot("Lyon")))`, ["[0, 0, 1] [0, 0, 0] 1","[1, 0, 0] [0, 0, 0] 1","[3] [0] 2","[0, 0, 1] [0, 0, 1] 1"], 0, "An unknown city matches no column: all zeros, as with handle_unknown=\"ignore\"."],
  ["o", `from statistics import mean, median
kg = [2, 3, 4, None, 5000]
known = [k for k in kg if k is not None]
print(median(known), mean(known) > 1000, [int(k is None) for k in kg])`, ["3.5 True [1, 1, 1, 0, 1]","3.5 False [0, 0, 0, 1, 0]","3.5 True [0, 0, 0, 1, 0]","4 True [0, 0, 0, 1, 0]"], 2, "The median of four values lies between 3 and 4. The outlier only moves the mean."],
  ["o", `from itertools import product
grid = {"clf__C": [0.1, 1, 10], "scale__with_mean": [True, False]}
candidates = [dict(zip(grid, values)) for values in product(*grid.values())]
print(len(candidates), candidates[1])`, ["6 {'clf__C': 0.1, 'scale__with_mean': False}","5 {'clf__C': 1, 'scale__with_mean': True}","9 {'clf__C': 0.1, 'scale__with_mean': False}","6 {'clf__C': 1, 'scale__with_mean': True}"], 0, "All combinations; the last key changes fastest."],
  ["o", `name = "prepare__num__imputer__strategy"
step, _, rest = name.partition("__")
print(step, rest, rest.count("__"))`, ["prepare strategy 0","prepare num__imputer__strategy 3","prepare num__imputer__strategy 2","prepare__num imputer__strategy 1"], 2, "Each level cuts off its own name and hands the rest on."],
  ["o", `import inspect
class Clip:
    def __init__(self, low=0, high=1): self.low, self.max = low, high
    def get_params(self):
        return {n: getattr(self, n, "missing!") for n in inspect.signature(type(self)).parameters}

print(Clip(high=5).get_params())`, ["{'low': 0, 'high': 5}","{'low': 0, 'high': 'missing!'}","{'low': 0, 'high': 1}","{'low': 0, 'max': 5}"], 1, "The parameters are looked up by the names in the signature. It was stored as max."],
  ["o", `rows = [{"kg": 4, "km": 620}, {"km": 40, "kg": 2}]
wanted = ["km", "kg"]
print([[r[c] for c in wanted] for r in rows])`, ["[[620, 40], [4, 2]]","[[4, 620], [2, 40]]","[[4, 620], [40, 2]]","[[620, 4], [40, 2]]"], 3, "Columns chosen by name are always in the same order, whatever the request looks like."],
  ["o", `def nearest(row, known): return min(known, key=lambda k: sum((a - b) ** 2 for a, b in zip(row, k)))
known = [(100, 1), (110, 9)]
print(nearest((109, 1), known), nearest((109 / 1000, 1), [(k / 1000, w) for k, w in known]))`, ["(110, 9) (0.11, 9)","(100, 1) (0.1, 1)","(110, 9) (0.1, 1)","(100, 1) (0.11, 9)"], 2, "In the first unit 1 + 64 = 65 beats 81. Divided by 1,000 the first column hardly counts, and the weight decides."],
  ["o", `low, high = 1, 8
print([min(max(x, low), high) for x in (-3, 4, 9999)])`, ["[-3, 4, 8]","[4]","[1, 4, 9999]","[1, 4, 8]"], 3, "Clipping: values outside are moved to the limit, none is removed."],
  ["o", `class A:
    def __init__(self, k=1): self.k = k
    def fit(self): self.k_ = self.k * 10; return self

def clone(o): return type(o)(**{n: v for n, v in vars(o).items() if not n.endswith("_")})
b = clone(A(k=3).fit())
print(b.k, hasattr(b, "k_"))`, ["3 False","3 True","30 False","1 False"], 0, "The parameter travels along, the learned value does not."],
  ["o", `from math import log1p
prices = [0, 9, 99, 999]
print([round(log1p(p) / log1p(9), 1) for p in prices])`, ["[1.0, 1.0, 2.0, 3.0]","[0.0, 1.0, 2.0, 3.0]","[0.0, 0.9, 1.9, 2.9]","[0.0, 1.0, 11.0, 111.0]"], 1, "The logarithm turns “ten times more” into “one step more”. log1p(0) is 0."],
  ["t", "What is a scikit-learn pipeline, and which two problems does it solve?", "A pipeline is a list of named steps that behaves like one estimator: transformers first, usually a model at the end. fit runs fit_transform on each step and trains the last one, predict runs only transform and then predict. First, it prevents leakage: in cross-validation all steps are trained anew on the training part of each fold. Second, it prevents skew between training and serving: the preparation is stored together with the model, and the service hands in raw rows. Besides, all parameters can be searched together."],
  ["t", "Explain the difference between fit, transform, fit_transform and predict.", "fit learns from data and stores results in attributes with an underscore at the end, for example mean_. transform applies them and returns a changed table. fit_transform does both on the same data, sometimes faster, and may be used only on training data. predict applies a trained model and returns answers, predict_proba the probabilities per class in the order of classes_. The classical mistake is fit_transform on the test set or on a request: it learns new values, so the same row is represented differently."],
  ["t", "How do you prepare a table with numbers, categories and gaps?", "With a ColumnTransformer that chooses columns by name. Numbers: SimpleImputer with the median and an indicator for missing values, then StandardScaler if the model needs it. Categories: fill with a word such as missing, then OneHotEncoder with handle_unknown set to ignore; with very many categories I group rare ones or use a TargetEncoder. Columns with a long tail get a logarithm, dates are split into weekday, hour and distances in time. Behind it comes the model, and the whole thing is one pipeline that I search and store together."],
  ["t", "How do you deal with categories that appear for the first time in production?", "I expect them. OneHotEncoder with handle_unknown=\"ignore\" sets all known columns to zero, so the prediction rests on the other features. With min_frequency and infrequent_if_exist rare and unknown values share one column, and the model has learned something for it. Trees with native categories treat unknown ones as missing. In addition I count unknown values in monitoring: if their share grows, a new country or a renamed product has appeared and it is time to train again. A test sends an unknown category to the service."],
  ["t", "Why must feature scaling happen inside the cross-validation?", "Because mean and deviation are learned from data. If I scale all rows first, the held-back fold has already contributed to them, and the score is slightly too good. With scaling the effect is small, with a choice of features or target encoding it is huge: on pure noise one easily gets eighty per cent. If the pipeline is handed to cross_val_score or GridSearchCV, each fold clones it and trains all steps only on its training part. That also imitates production, where the new rows did not exist during training."],
  ["t", "What do you have to observe when writing a transformer of your own?", "It inherits from TransformerMixin and BaseEstimator. The constructor only stores its arguments, unchanged and under the same names, because clone and get_params read them by the signature. fit validates the input, learns, writes results into attributes with an underscore, and returns self. transform checks that the object was fitted and changes neither the object nor the input. For names of columns I add get_feature_names_out, then set_output with pandas works. I test it with check_estimator, and I put it into a module that the service can import, because of pickling."],
  ["t", "Which models need scaled features, and why?", "Everything that compares columns with each other or adds them up with weights: nearest neighbours and SVMs through distances, linear models with regularisation because the penalty hits coefficients of different size, neural networks because gradient descent converges badly otherwise, and PCA through variances. Trees, forests and boosting do not need it, since each question compares a single column with a limit, and any monotone change of the column leaves the same order. Scaling them does no harm, but it is an extra step without use."],
  ["t", "GridSearchCV or RandomizedSearchCV: what do you take?", "A grid tries all combinations, which is fine for two or three parameters with few values. The number multiplies with each further parameter and with the folds. Random search draws a fixed number of combinations from distributions, so I decide about the costs beforehand, and since mostly only a few parameters matter, it tries more different values of the important ones. I use logarithmic distributions for C or learning rates. For expensive models there is successive halving or Optuna. In each case the pipeline is inside, and the test set stays outside."],
  ["t", "The service gives other probabilities than the notebook. How do you search?", "I take one row and compare step by step. First the raw values as they reach the pipeline: types, units, None against NaN, order of the columns. Then the output of pipe[:-1].transform in both places; there I usually see it, for example a gap filled with zero. Then versions: scikit-learn, numpy, and whether it is the same model file, by its hash. Finally the class column of predict_proba. For the future I store ten raw rows with expected results beside the model, and the service checks them at the start."],
  ["t", "When is a pipeline not enough?", "When features need data from other places: averages over the last thirty days of a customer come from a database or a stream, not from the row of the request. Then the computation has to be shared by training and serving in another way, by the same SQL, a common package or a feature store with values as they were at a point in time. A pipeline also changes only columns, not the number of rows; for resampling there is the pipeline of imbalanced-learn. And very large data are prepared in a database or Spark, with only the last steps in the pipeline."],
  ["c", "A pipeline by hand", "Write the class `Pipeline(steps)`: `steps` is a list of `(name, object)`. `fit(X, y=None)` calls `fit(X, y)` and `transform(X)` on each step except the last, hands the result on, calls `fit` on the last one and returns the pipeline. `predict(X)` calls only `transform`, then `predict`. `pipe[\"name\"]` returns a step. `set_params(name__param=value)` sets an attribute on the step and returns the pipeline; an unknown step raises `ValueError`.", `class Pipeline:
    def __init__(self, steps): self.steps = steps
    def fit(self, X, y=None):
        self.steps[-1][1].fit(X, y)
        return self
    def predict(self, X):
        return self.steps[-1][1].predict(X)`, `calls = []
class Center:
    def __init__(self): self.factor = 1
    def fit(self, X, y=None): calls.append("fit"); self.m_ = sum(X) / len(X); return self
    def transform(self, X): calls.append("transform"); return [(x - self.m_) * self.factor for x in X]
class Sign:
    def fit(self, X, y=None): self.seen_ = list(X); return self
    def predict(self, X): return [x > 0 for x in X]
p = Pipeline([("center", Center()), ("model", Sign())])
assert p.fit([1, 2, 3]) is p
assert p["model"].seen_ == [-1, 0, 1], "the model must learn from the changed table"
calls.clear()
assert p.predict([10, 0]) == [True, False] and calls == ["transform"], "nothing is learned while predicting"
assert p.set_params(center__factor=-1) is p and p.predict([10, 0]) == [False, True]
try: p.set_params(centre__factor=1)
except ValueError: pass
else: assert False, "unknown step"`, `class Pipeline:
    def __init__(self, steps):
        self.steps = steps

    def __getitem__(self, name):
        return dict(self.steps)[name]

    def fit(self, X, y=None):
        for _, step in self.steps[:-1]:
            X = step.fit(X, y).transform(X)
        self.steps[-1][1].fit(X, y)
        return self

    def predict(self, X):
        for _, step in self.steps[:-1]:
            X = step.transform(X)
        return self.steps[-1][1].predict(X)

    def set_params(self, **params):
        for key, value in params.items():
            name, _, attribute = key.partition("__")
            if name not in dict(self.steps):
                raise ValueError(f"unknown step {name!r}")
            setattr(self[name], attribute, value)
        return self`],
  ["c", "One-hot with rare and unknown values", "Write the class `OneHot(min_frequency=1)`. `fit(values)` learns the categories that occur at least `min_frequency` times, sorted, in `categories_`; rarer ones go into a common column. It returns self. `transform(values)` returns a list of rows with 0 and 1: one column per category and, only if there were rare values in training, one last column for “rare or unknown”. Without this column an unknown value gives only zeros. `names()` returns the names of the columns, the common one is called `\"other\"`.", `class OneHot:
    def __init__(self, min_frequency=1): self.min_frequency = min_frequency
    def fit(self, values):
        self.categories_ = sorted(set(values))
        return self
    def transform(self, values):
        return [[int(v == c) for c in self.categories_] for v in values]
    def names(self): return self.categories_`, `a = OneHot().fit(["Oslo", "Berlin", "Oslo"])
assert a.categories_ == ["Berlin", "Oslo"] and a.names() == ["Berlin", "Oslo"]
assert a.transform(["Oslo", "Rome"]) == [[0, 1], [0, 0]]
b = OneHot(min_frequency=2).fit(["Oslo", "Berlin", "Oslo", "Lyon", "Lyon", "Bari"])
assert b.categories_ == ["Lyon", "Oslo"] and b.names() == ["Lyon", "Oslo", "other"]
assert b.transform(["Oslo", "Berlin", "Rome"]) == [[0, 1, 0], [0, 0, 1], [0, 0, 1]]
assert OneHot(min_frequency=2).fit(["x", "x"]).transform(["y"]) == [[0]], "no rare values in training: no extra column"
assert b.names() == ["Lyon", "Oslo", "other"], "names must not grow with each call"`, `from collections import Counter

class OneHot:
    def __init__(self, min_frequency=1):
        self.min_frequency = min_frequency

    def fit(self, values):
        counts = Counter(values)
        self.categories_ = sorted(c for c, n in counts.items() if n >= self.min_frequency)
        self.has_other_ = len(self.categories_) < len(counts)
        return self

    def names(self):
        return self.categories_ + ["other"] * self.has_other_

    def transform(self, values):
        rows = []
        for v in values:
            row = [int(v == c) for c in self.categories_]
            if self.has_other_:
                row.append(int(not any(row)))
            rows.append(row)
        return rows`],
  ["c", "Grid search", "Write `grid_search(make_model, grid, rows, answers, k)`. `grid` is a dict of name → list of values; `make_model(**params)` returns a new object with `fit(X, y)` and `score(X, y)`. For each combination (the last key changes fastest) do k-fold validation: row `i` belongs to fold `i % k`. Train a **new** model per fold on the other folds and take the score on the held-back fold. Return `(best params, best mean score, model)`, where the model is new and trained on all rows. With ties the first combination wins.", `def grid_search(make_model, grid, rows, answers, k):
    params = {name: values[0] for name, values in grid.items()}
    model = make_model(**params)
    model.fit(rows, answers)
    return params, model.score(rows, answers), model`, `made = []
class M:
    def __init__(self, a, b): self.a, self.b, self.n = a, b, 0; made.append(self)
    def fit(self, X, y): self.n += 1; self.X = list(X)
    def score(self, X, y):
        assert not set(X) & set(self.X), "scored on rows it was trained on"
        return self.a * 10 - self.b + len(self.X) * 0
best, score, model = grid_search(M, {"a": [1, 3], "b": [5, 2, 2.0]}, list(range(9)), [0] * 9, 3)
assert best == {"a": 3, "b": 2} and score == 28
assert len(made) == 2 * 3 * 3 + 1 and all(m.n == 1 for m in made), "a new model for each fold, one more at the end"
assert model is made[-1] and sorted(model.X) == list(range(9)) and (model.a, model.b) == (3, 2)
assert sorted(made[0].X) == [1, 2, 4, 5, 7, 8], "fold 0 holds back rows 0, 3, 6"`, `from itertools import product

def grid_search(make_model, grid, rows, answers, k):
    best = None
    for values in product(*grid.values()):
        params = dict(zip(grid, values))
        scores = []
        for fold in range(k):
            train = [i for i in range(len(rows)) if i % k != fold]
            held = [i for i in range(len(rows)) if i % k == fold]
            model = make_model(**params)
            model.fit([rows[i] for i in train], [answers[i] for i in train])
            scores.append(model.score([rows[i] for i in held], [answers[i] for i in held]))
        mean = sum(scores) / k
        if best is None or mean > best[1]:
            best = params, mean
    model = make_model(**best[0])
    model.fit(rows, answers)
    return best[0], best[1], model`],
],
/* == end sklearn-pipelines == */
/* == model-evaluation == */
'model-evaluation': [
  ["m", "A parcel was late, and the model did not warn. What is this called?", ["True positive","True negative","False positive","False negative"], 3, "The model said “negative”, and that was false."],
  ["m", "What does precision answer?", ["How many answers were right altogether?","How many of the warnings were right?","How many of the late parcels were found?","How far away was the forecast?"], 1, "TP / (TP + FP): the denominator is all the warnings."],
  ["m", "What does recall answer?", ["How many warnings were right?","How sure is the model?","How many of the real cases were found?","How often is the model silent?"], 2, "TP / (TP + FN): the denominator is all the real cases."],
  ["m", "You lower the limit from 0.5 to 0.2. What happens to recall?", ["It rises or stays the same","It falls","It does not depend on the limit","It becomes 1.0 for certain"], 0, "More warnings can only find more cases. Precision usually falls."],
  ["m", "Precision 1.0 and recall 0.1. What is F1 roughly?", ["0.55","0.18","0.10","1.10"], 1, "2 · 1.0 · 0.1 / 1.1. The harmonic mean stays near the smaller value."],
  ["m", "A warning costs 2 euros, a missed case 20. From which honest probability on do you warn?", ["0.1","0.2","0.5","0.9"], 0, "p · 20 > 2, so p > 0.1."],
  ["m", "On which data do you choose the limit?", ["On the test set","On the training scores of the same model","On validation data or by cross-validation","Always 0.5"], 2, "The test set stays for the final number, and training scores are too optimistic."],
  ["m", "ROC AUC is 0.9. What does that say?", ["90 % of the answers are right","The probabilities are off by 10 %","90 % of the positives are found","In 90 % of the pairs the positive case has the higher score"], 3, "It is a statement about the order, over all limits."],
  ["m", "What ROC AUC does a guessing model have?", ["The share of the class","0.5","1.0","0"], 1, "For average precision, guessing gives the share of the class instead."],
  ["m", "What does a ROC AUC of 0.2 usually mean?", ["The model is slightly worse than guessing","The class is rare","The test set is too small","The classes or the column of `predict_proba` are swapped"], 3, "Turned round it would be 0.8: the model has learned something."],
  ["m", "Why is average precision better than ROC AUC for very rare classes?", ["It is faster to calculate","It needs no probabilities","It shows the effect of the many false alarms on the warnings","It ignores false alarms"], 2, "5 % false alarms among a million harmless cases are 50,000."],
  ["m", "What does “calibrated” mean?", ["Of the cases with a predicted 70 %, about 70 % happen","Both classes are equally frequent","The model has a ROC AUC above 0.7","The limit is 0.7"], 0, "It is about the honesty of the numbers, not the order."],
  ["m", "Which metric notices that all probabilities are twice as high as they should be?", ["Brier score","Average precision","ROC AUC","None"], 0, "The order is unchanged, so ROC AUC and average precision stay the same."],
  ["m", "What does `class_weight=\"balanced\"` do to the probabilities of a rare class?", ["They stay the same","They become 0 or 1","They become too high","They become calibrated"], 2, "The model learns as if both classes were equally frequent."],
  ["m", "What does `StratifiedKFold` do?", ["It balances the classes","It keeps customers together","It sorts by time","It keeps the share of the classes the same in all folds"], 3, "Important for rare classes: otherwise a fold may have hardly any cases."],
  ["m", "What does cross-validation judge?", ["The training time","The recipe: preparation, algorithm and settings","The one model that is deployed","The quality of the test set"], 1, "The fold models are thrown away. The final one is trained on everything."],
  ["m", "A: 0.80, B: 0.81, single folds range from 0.65 to 0.95. What do you conclude?", ["B is better","Nothing yet: look at the differences on the same folds","A is better, because it is simpler to spread","The folds are wrong"], 1, "One point is much smaller than the spread."],
  ["m", "How does a bootstrap interval for a metric come about?", ["Halve the test set again and again","Move the limit in small steps","Draw rows with replacement many times and calculate the metric each time","Train a thousand models with other seeds"], 2, "The middle 95 % of the results are the interval."],
  ["m", "Errors of 1, 1, 1 and 9 hours. Which statement is right?", ["The MAE is larger","Both are 3","The RMSE ignores the outlier","The RMSE is larger than the MAE, because the large error weighs more"], 3, "MAE 3.0, RMSE about 4.6."],
  ["m", "What does R² = 0 mean?", ["As good as always saying the mean","Perfect","Always wrong","The target is constant"], 0, "It may also be negative: worse than the mean."],
  ["o", `tp, fp, fn = 30, 10, 20
p, r = tp / (tp + fp), tp / (tp + fn)
print(p, r, round(2 * p * r / (p + r), 2))`, ["0.75 0.6 0.45","0.5 0.6 0.55","0.75 0.6 0.67","0.6 0.75 0.67"], 2, "40 warnings, 30 right. 50 cases, 30 found."],
  ["o", `late  = [1, 1, 0, 0, 1]
score = [.9, .4, .6, .2, .7]
warned = [s >= .5 for s in score]
print(sum(w and y for w, y in zip(warned, late)), sum(w and not y for w, y in zip(warned, late)), sum(not w and y for w, y in zip(warned, late)))`, ["2 1 0","2 1 1","2 0 1","3 1 1"], 1, "TP: 0.9 and 0.7. FP: 0.6. FN: 0.4."],
  ["o", `from itertools import product
pos, neg = [.9, .4], [.6, .2]
print(sum(a > b for a, b in product(pos, neg)) / 4)`, ["0.75","0.25","1.0","0.5"], 0, "Only the pair 0.4 against 0.6 is in the wrong order."],
  ["o", `from itertools import product
def auc(pos, neg): return sum((a > b) + .5 * (a == b) for a, b in product(pos, neg)) / (len(pos) * len(neg))
pos, neg = [.8, .6], [.6, .1]
print(auc(pos, neg), auc([p / 2 for p in pos], [n / 2 for n in neg]), auc([1, 1], [1, 0]))`, ["0.875 0.875 0.875","1.0 1.0 1.0","0.875 0.4375 0.75","0.875 0.875 0.75"], 3, "Halving changes nothing. With yes/no instead of scores, information is lost."],
  ["o", `def right(rate, recall, alarm): return recall * rate / (recall * rate + alarm * (1 - rate))
print(right(.5, .8, .2), right(.01, .8, .2) < .05)`, ["0.8 False","0.8 True","0.4 True","0.2 True"], 1, "With 1 % cases: 0.008 right against 0.198 false, about 4 %."],
  ["o", `def cost(limit, rows): return sum(1 if s >= limit else 10 * y for s, y in rows)
rows = [(.9, 1), (.3, 1), (.2, 0), (.1, 0), (.05, 0)]
print([cost(t, rows) for t in (.5, .25, .15, 0)])`, ["[20, 11, 3, 5]","[1, 2, 3, 5]","[11, 2, 3, 5]","[11, 2, 2, 5]"], 2, "At 0.5 one is missed (1 + 10). At 0.25 both are found with two warnings."],
  ["o", `said = [.9, .9, .9, .9]
true = [1, 1, 0, 1]
brier = lambda p: sum((a - b) ** 2 for a, b in zip(p, true)) / 4
print(sum(true) / 4, brier(said) > brier([.75] * 4))`, ["0.9 False","0.9 True","0.75 False","0.75 True"], 3, "0.2100 against 0.1875: the honest probability has the better score."],
  ["o", `def folds(n, k): return [[i for i in range(n) if i % k == f] for f in range(k)]
F = folds(7, 3)
print(F, sorted(sum(F, [])) == list(range(7)))`, ["[[0, 3, 6], [1, 4], [2, 5]] True","[[0, 3], [1, 4], [2, 5]] False","[[0, 1, 2], [3, 4], [5, 6]] True","[[0, 3, 6], [1, 4], [2, 5]] False"], 0, "Each row is held back exactly once."],
  ["o", `a = [.80, .70, .90, .75]
b = [.82, .71, .91, .77]
print(round(sum(b) / 4 - sum(a) / 4, 3), sum(y > x for x, y in zip(a, b)), round(max(a) - min(a), 2))`, ["0.015 4 0.02","0.015 4 0.2","0.06 4 0.2","0.015 2 0.2"], 1, "The folds spread by 0.2, but B is better in each one. That is why you compare fold by fold."],
  ["o", `from math import sqrt
errors = [3, -3, 0, 4, -4]
print(sum(errors) / 5, sum(map(abs, errors)) / 5, round(sqrt(sum(e * e for e in errors) / 5), 2))`, ["2.8 2.8 3.16","0.0 0.0 3.16","0.0 2.8 3.16","0.0 2.8 10.0"], 2, "The plain mean only shows a bias. MAE and RMSE show the size of the errors."],
  ["o", `y = [10, 20, 30]
mean = sum(y) / 3
def r2(p): return 1 - sum((a - b) ** 2 for a, b in zip(y, p)) / sum((a - mean) ** 2 for a in y)
print(r2([20, 20, 20]), r2(y), r2([30, 20, 10]))`, ["0.0 1.0 -3.0","0.5 1.0 0.0","0.0 1.0 -1.0","1.0 0.0 -3.0"], 0, "800 / 200 = 4 for the reversed forecast, so 1 − 4."],
  ["o", `rows = [("Berlin", 1, 1), ("Berlin", 1, 1), ("Berlin", 1, 0), ("island", 1, 0), ("island", 0, 0)]
found = {}
for city, late, warned in rows:
    if late: found.setdefault(city, []).append(warned)
print({c: round(sum(w) / len(w), 2) for c, w in found.items()})`, ["{'Berlin': 0.5, 'island': 0.0}","{'Berlin': 1.0, 'island': 0.0}","{'Berlin': 0.67, 'island': 0.5}","{'Berlin': 0.67, 'island': 0.0}"], 3, "Recall per group. The overall value, 0.5, would hide that the islands get nothing."],
  ["t", "Explain precision and recall with an example, and say when you prefer which.", "Precision is the share of warnings that were right, recall the share of real cases that were found. With 40 warnings, 30 of them right, and 50 real cases, precision is 0.75 and recall 0.6. I prefer recall when a missed case is dear and a false alarm is cheap, for example in screening with a second test. I prefer precision when each alarm does harm, for example if an account is locked or an important mail is put into spam. By moving the limit I exchange one for the other, and I choose it by the costs of both mistakes."],
  ["t", "Why is accuracy often a bad metric?", "It counts both kinds of mistakes alike and depends on how frequent the classes are. With one per cent fraud a model that never warns has 99 per cent accuracy and no use. Accuracy also hides which mistakes occur, although they have different prices. So I look at the confusion matrix first, then at precision and recall at the chosen limit, or directly at the expected costs. Accuracy is acceptable when the classes are about equally frequent and both mistakes cost the same, and even then I compare it with the baseline."],
  ["t", "What does ROC AUC mean, and where are its limits?", "It is the probability that a random positive case gets a higher score than a random negative one, or the area below the curve of recall against the false positive rate over all limits. 0.5 is guessing. It judges only the order, so it says nothing about calibration and nothing about the quality at my limit. With very rare classes it flatters, because the false positive rate is divided by the huge number of negatives: five per cent can mean thousands of false alarms. Then I use the precision-recall curve and average precision, whose baseline is the share of the class."],
  ["t", "How do you choose the threshold of a classifier?", "By the costs of the mistakes. If the probabilities are calibrated, I act when p times the cost of a missed case is greater than the cost of an action. If they are not, I try out all limits on validation data or by cross-validation and take the one with the lowest cost, for which scikit-learn has TunedThresholdClassifierCV. Sometimes there is a limit of capacity, for example only two hundred checks a day: then I take the two hundred highest scores. The limit is a setting that is stored with the model, versioned and checked again after each training."],
  ["t", "What is calibration, and when do you need it?", "A model is calibrated if, of all cases with a predicted probability of seventy per cent, about seventy per cent happen. I need it whenever the number itself is used: for expected costs, for limits from costs, for combining several models or for showing a risk to people. I check it with a reliability diagram and the Brier score. Naive Bayes and boosted trees are often too extreme, forests too cautious, and balancing distorts strongly. CalibratedClassifierCV learns a correction on held-back data, sigmoid with little data, isotonic with much. The order hardly changes."],
  ["t", "Your data have one per cent positives. How do you proceed?", "First I choose the right numbers: precision, recall and costs at a limit, average precision instead of accuracy. The split is stratified, so that each fold has positives, or by time. Then I train on the data as they are and move the limit by the costs; that alone often solves the problem. Weights or undersampling I use if the algorithm learns nothing otherwise or the data are too large, only in the training part, and I calibrate afterwards. More real positive examples and better features help more than artificial ones."],
  ["t", "How do you decide whether model B is really better than model A?", "I evaluate both on the same folds or the same test rows and look at the differences pair by pair, not at two means. If B is better in almost all repetitions, I believe it; if it is a bit more than half, it is chance. On a large test set I use a paired bootstrap for an interval of the difference. Then I ask whether the gain is worth its price: response time, memory, dependencies, explainability. If they are equal within the spread, the simpler one wins. The last word has an A/B test with a real business metric."],
  ["t", "Explain cross-validation and its variants.", "The data are cut into k parts; k times one trains on k minus one parts and measures on the remaining one. So every row is used for measuring once, and I get a mean and a spread. Stratified folds keep the share of the classes, group folds keep all rows of a customer together, TimeSeriesSplit trains only on the past. Repeating with other shuffles reduces the chance. The whole pipeline must be inside. If I also search settings, the best score is too optimistic, and I need nested cross-validation or a separate test set for the report."],
  ["t", "MAE, RMSE or R²: which one do you report?", "For people I report the MAE, because it is in the unit of the target: wrong by three hours on average. RMSE punishes large errors more; I use it if one error of ten hours is worse than ten errors of one hour. R squared compares with always predicting the mean, so it contains a baseline and allows comparing problems, but nobody can feel what 0.6 means, and it can be negative. Besides, I look at the distribution of the errors and at bias, and often a range with quantiles is more useful than one number."],
  ["t", "How do you present the quality of a model to people who are not experts?", "With counts from an ordinary day: of three thousand parcels ninety are late; with this limit we send two hundred and ten messages, sixty-five of them rightly, and miss twenty-five. Beside it I put the costs, the same row for doing nothing and for today's rule, and two other limits, so that they can choose. I say on which weeks it was measured and how much the numbers fluctuate. And I show groups for which it works badly. Curves and AUC go into the appendix, because nobody can make a decision with them."],
  ["c", "Counts and rates", "Write `report(truth, scores, limit)`. A row is warned if `score >= limit`. Return a dict with `tp`, `fp`, `fn`, `tn`, `precision`, `recall`, `f1`. If a denominator is 0 the value is 0.0. Rates are not rounded.", `def report(truth, scores, limit):
    right = sum((s > limit) == bool(y) for y, s in zip(truth, scores))
    return {"tp": right, "fp": 0, "fn": 0, "tn": 0, "precision": 0, "recall": 0, "f1": 0}`, `y, s = [1, 1, 0, 0, 1], [.9, .4, .5, .2, .7]
r = report(y, s, .5)
assert (r["tp"], r["fp"], r["fn"], r["tn"]) == (2, 1, 1, 1), "0.5 itself is a warning"
assert abs(r["precision"] - 2 / 3) < 1e-9 and abs(r["recall"] - 2 / 3) < 1e-9 and abs(r["f1"] - 2 / 3) < 1e-9
r = report(y, s, 1.1)
assert r["precision"] == r["recall"] == r["f1"] == 0.0 and r["fn"] == 3 and r["tn"] == 2
r = report([0, 0], [.1, .9], .5)
assert r["recall"] == 0.0 and r["fp"] == 1
r = report(y, s, 0)
assert r["recall"] == 1.0 and r["precision"] == .6`, `def report(truth, scores, limit):
    pairs = [(bool(y), s >= limit) for y, s in zip(truth, scores)]
    tp = pairs.count((True, True))
    fp = pairs.count((False, True))
    fn = pairs.count((True, False))
    tn = pairs.count((False, False))
    precision = tp / (tp + fp) if tp + fp else 0.0
    recall = tp / (tp + fn) if tp + fn else 0.0
    f1 = 2 * precision * recall / (precision + recall) if precision + recall else 0.0
    return dict(tp=tp, fp=fp, fn=fn, tn=tn, precision=precision, recall=recall, f1=f1)`],
  ["c", "ROC AUC, fast", "Write `auc(truth, scores)`: the share of pairs (positive, negative) in which the positive one has the higher score; equal scores count one half. It has to work for 100,000 rows in well under a second, so do not go through all pairs: sort and use ranks. If a class is missing raise `ValueError`.", `def auc(truth, scores):
    pos = [s for y, s in zip(truth, scores) if y]
    neg = [s for y, s in zip(truth, scores) if not y]
    return sum(a > b for a in pos[:50] for b in neg[:50]) / (len(pos) * len(neg))`, `assert auc([1, 0], [.9, .1]) == 1.0 and auc([1, 0], [.1, .9]) == 0.0
assert auc([1, 0, 1, 0], [.5, .5, .5, .5]) == .5, "ties count one half"
assert abs(auc([1, 1, 0, 0], [.8, .6, .6, .1]) - .875) < 1e-12
import random, time
rng = random.Random(1)
y = [rng.random() < .3 for _ in range(300)]; s = [round(rng.random() + .3 * a, 1) for a in y]
slow = sum((a > b) + .5 * (a == b) for a, p in zip(s, y) if p for b, q in zip(s, y) if not q) / (sum(y) * (300 - sum(y)))
assert abs(auc(y, s) - slow) < 1e-9
n = 100_000; y = [i % 3 == 0 for i in range(n)]; s = [rng.random() for _ in range(n)]
t = time.perf_counter(); a = auc(y, s); assert time.perf_counter() - t < 5, "too slow: all pairs?"
assert abs(a - .5) < .02
try: auc([1, 1], [.2, .3])
except ValueError: pass
else: assert False, "one class only"`, `def auc(truth, scores):
    n_pos = sum(1 for y in truth if y)
    n_neg = len(truth) - n_pos
    if not n_pos or not n_neg:
        raise ValueError("both classes are needed")
    order = sorted(range(len(scores)), key=lambda i: scores[i])
    rank_sum, i = 0.0, 0
    while i < len(order):
        j = i
        while j < len(order) and scores[order[j]] == scores[order[i]]:
            j += 1
        rank = (i + 1 + j) / 2                       # the mean rank of equal scores
        rank_sum += rank * sum(1 for k in order[i:j] if truth[k])
        i = j
    return (rank_sum - n_pos * (n_pos + 1) / 2) / (n_pos * n_neg)`],
  ["c", "The best limit", "Write `best_limit(truth, scores, warn_cost, miss_cost)`. Candidates are all different scores and `float(\"inf\")` (never warn). A row is warned if `score >= limit`; a warning costs `warn_cost`, a missed positive `miss_cost`. Return `(limit, total cost)` with the lowest total cost; with equal costs take the highest limit (the fewest warnings).", `def best_limit(truth, scores, warn_cost, miss_cost):
    return 0.5, sum(warn_cost if s >= 0.5 else miss_cost * y for y, s in zip(truth, scores))`, `y, s = [1, 1, 0, 0, 0], [.9, .3, .2, .1, .05]
assert best_limit(y, s, 1, 10) == (.3, 2)
assert best_limit(y, s, 1, 1) == (float("inf"), 2), "warning never pays more than it costs: fewest warnings"
assert best_limit(y, s, 5, 6) == (.3, 10)
assert best_limit([0, 0], [.4, .6], 1, 10) == (float("inf"), 0)
assert best_limit([1, 0, 1], [.2, .8, .2], 1, 100) == (.2, 3)
assert best_limit([1, 1, 1], [.5, .5, .5], 0, 1) == (.5, 0)`, `def best_limit(truth, scores, warn_cost, miss_cost):
    def cost(limit):
        return sum(warn_cost if s >= limit else miss_cost * y for y, s in zip(truth, scores))

    limits = sorted(set(scores) | {float("inf")}, reverse=True)
    best = min(limits, key=cost)                     # min keeps the first, that is the highest limit
    return best, cost(best)`],
],
/* == end model-evaluation == */
/* == trees-boosting == */
'trees-boosting': [
  ["m", "How does a decision tree choose its next question?", ["It asks the column with the largest values","It takes the columns in their order","It tries columns and limits and takes the one that makes the purest groups","It takes a random column"], 2, "Greedy: the best question now, without looking ahead."],
  ["m", "What is the Gini impurity of a group in which half are late?", ["1","0","0.25","0.5"], 3, "2 · 0.5 · 0.5. A pure group has 0."],
  ["m", "What does a leaf of a classification tree predict?", ["The shares of the classes among its training rows","Always 0 or 1","A weighted sum of the features","The answer of the nearest row"], 0, "7 of 10 late means 70 %. Only pure leaves say 0 or 1."],
  ["m", "You change a column from kilometres to metres. What happens to a tree?", ["It becomes deeper","The predictions stay the same","It must be scaled first","The column becomes more important"], 1, "Only the order of the values counts; the limit is multiplied too."],
  ["m", "Training range up to 760 km. What does a tree say for 9,000 km?", ["A much higher value by continuing the trend","NaN","It raises an error","The same as for the largest values it knows"], 3, "Trees do not extrapolate."],
  ["m", "What does `DecisionTreeClassifier()` do without settings?", ["It grows until the leaves are pure","It prunes itself","It uses early stopping","It stops at depth 3"], 0, "So it usually learns the training data by heart."],
  ["m", "What is the main weakness of a single tree?", ["It cannot find combinations","It needs scaled data","It is unstable: small changes in the data give a completely different tree","It is slow to predict"], 2, "Averaging many of them turns this weakness into a strength."],
  ["m", "What makes the trees of a random forest different from each other?", ["Different learning rates","Random samples of rows and random columns at each question","Different targets","Different algorithms"], 1, "Without differences the average would bring nothing."],
  ["m", "You double the number of trees in a random forest. What happens to the quality?", ["It stays about the same or gets slightly better","The trees become smaller","It halves","It overfits"], 0, "More trees only cost time and memory. For boosting it is different."],
  ["m", "What is the out-of-bag score?", ["The share of rows without a leaf","The score on the test set","An estimate from the trees that have not seen the row","The score of the best tree"], 2, "About 37 % of the rows are missing from each bootstrap sample."],
  ["m", "On what is the second tree of gradient boosting for regression trained?", ["On another half of the rows only","On the predictions of the first tree","On the original target","On the errors that are left after the first one"], 3, "Each tree learns what the sum so far gets wrong."],
  ["m", "What is the learning rate in boosting?", ["The speed of the CPU","The part of each tree’s answer that is added","The share of rows used","The depth of the trees"], 1, "Smaller steps need more trees and often give a slightly better result."],
  ["m", "The validation error of boosting has been rising for some rounds. What does that mean?", ["The new trees learn noise, so stop","The learning rate is too small","The validation part is too large","More trees are needed"], 0, "Early stopping takes the best round."],
  ["m", "What does “Hist” in HistGradientBoosting stand for?", ["The history of training is stored","It uses historical data only","Values are sorted into bins, so few limits have to be tried","It draws histograms"], 2, "At most 255 bins per column."],
  ["m", "Which model would you try first on a table with 50,000 rows and mixed columns, after baseline and linear model?", ["A large language model","k-means","A convolutional network","Gradient boosting with early stopping"], 3, "For tables boosted trees are the strongest standard method."],
  ["m", "Why is `feature_importances_` of a forest misleading?", ["It is negative","It prefers columns with many different values and is calculated on training data","It needs scaled columns","It shows only the first tree"], 1, "A random number gets a considerable share."],
  ["m", "How does permutation importance work?", ["Count the questions about the column","Sort the columns by name","Train without the column each time","Shuffle one column and measure how much worse the model gets"], 3, "Best on test data. Nothing is trained anew."],
  ["m", "Two columns are nearly the same. What does permutation importance show?", ["The first one gets everything","An error","Both seem less important than they are together","Both get the full importance"], 2, "If one is shuffled, the model uses the other one."],
  ["m", "What do SHAP values tell you?", ["How calibrated the model is","How much each column contributed to this single prediction compared with the average","Which rows are wrong","What would happen if you changed the column in reality"], 1, "They explain the model, not the world."],
  ["m", "Forest or boosting: which sentence is right?", ["The forest mainly reduces variance, boosting mainly reduces bias","Forests add up small trees with a learning rate","Forests need early stopping","Boosting trains its trees independently"], 0, "Averages of independent trees against sums of dependent ones."],
  ["o", `def gini(a): p = sum(a) / len(a); return 2 * p * (1 - p)
print(gini([0, 0, 0]), gini([1, 0]), gini([1, 1, 1, 0]))`, ["1.0 0.5 0.25","0.0 0.5 0.75","0.0 1.0 0.375","0.0 0.5 0.375"], 3, "2 · 0.75 · 0.25 = 0.375."],
  ["o", `def gini(a): p = sum(a) / len(a); return 2 * p * (1 - p)
left, right = [0, 0], [1, 1, 0, 1]
print(round((len(left) * gini(left) + len(right) * gini(right)) / 6, 3), round(gini(left + right), 3))`, ["0.25 0.5","0.188 0.5","0.5 0.25","0.375 0.5"], 0, "(2 · 0 + 4 · 0.375) / 6. The question lowers the impurity by half."],
  ["o", `tree = ("km", 500, 0.1, ("hour", 14, 0.2, 0.8))
def predict(t, row):
    while isinstance(t, tuple):
        t = t[2] if row[t[0]] <= t[1] else t[3]
    return t

print(predict(tree, {"km": 600, "hour": 9}), predict(tree, {"km": 500, "hour": 23}), predict(tree, {"km": 9000, "hour": 15}))`, ["0.8 0.1 0.8","0.2 0.1 0.8","0.2 0.8 0.8","0.2 0.1 7.2"], 1, "500 <= 500 goes left. 9,000 km gives the same as 501 km."],
  ["o", `import random
rng = random.Random(1)
n = 10_000
sample = {rng.randrange(n) for _ in range(n)}
print(round(1 - len(sample) / n, 1))`, ["0.5","0.6","0.4","0.0"], 2, "Drawing with replacement misses about 1/e = 37 % of the rows."],
  ["o", `votes = [0.9, 0.4, 0.8, 0.7, 0.2]
hard = sum(v >= .5 for v in votes) / 5
print(round(sum(votes) / 5, 2), hard)`, ["0.6 0.6","3.0 3","0.7 0.6","0.6 1.0"], 0, "scikit-learn averages the probabilities. Here counting votes happens to give the same."],
  ["o", `y, p, rate = [10, 20], [15.0, 15.0], 0.5
for _ in range(3):
    residuals = [a - b for a, b in zip(y, p)]
    p = [b + rate * r for b, r in zip(p, residuals)]
print(p)`, ["[15.0, 15.0]","[10.625, 19.375]","[12.5, 17.5]","[10.0, 20.0]"], 1, "Each round halves the remaining error: 5, 2.5, 1.25, 0.625."],
  ["o", `valid = [9.0, 7.0, 6.0, 6.1, 5.9, 6.2, 6.3, 6.4, 5.0]
best, waited = 0, 0
for i, v in enumerate(valid):
    if v < valid[best]: best, waited = i, 0
    elif i: waited += 1
    if waited == 3: break
print(best, i)`, ["2 5","4 8","4 7","8 8"], 2, "Three rounds without progress after round 4: stop at 7. The 5.0 at the end is never seen."],
  ["o", `def bins(values, n):
    s = sorted(values)
    return [s[len(s) * i // n] for i in range(1, n)]
limits = bins(range(1000), 4)
print(limits, sum(777 >= l for l in limits))`, ["[250, 500, 750] 2","[333, 666, 999] 2","[0, 250, 500, 750] 4","[250, 500, 750] 3"], 3, "Instead of 999 limits only three have to be tried. 777 falls into the last bin."],
  ["o", `rows = [(1, 5), (2, 6), (3, 7)]
y = [10, 20, 30]
model = lambda r: 10 * r[0]
def error(rows): return sum(abs(model(r) - t) for r, t in zip(rows, y)) / 3
a = [(v, r[1]) for v, r in zip([3, 1, 2], rows)]
b = [(r[0], v) for v, r in zip([7, 5, 6], rows)]
print(round(error(a), 1), error(b))`, ["6.7 0.0","13.3 13.3","0.0 13.3","13.3 0.0"], 3, "Shuffling the first column hurts: 20 + 10 + 10. The second one is not used by the model."],
  ["o", `base, parts = 17, {"rain": 12, "km": 20, "tuesday": -3}
print(base + sum(parts.values()), max(parts, key=lambda k: abs(parts[k])))`, ["46 tuesday","29 rain","46 km","52 km"], 2, "SHAP values add up from the average to the prediction."],
  ["o", `km = [3, 1, 2]
order = sorted(range(3), key=lambda i: km[i])
metres = sorted(range(3), key=lambda i: km[i] * 1000)
minus = sorted(range(3), key=lambda i: -km[i])
print(order == metres, order == minus, order)`, ["True False [1, 2, 0]","False False [1, 2, 0]","True True [1, 2, 0]","True False [0, 2, 1]"], 0, "A tree only sees the order, so the unit does not matter."],
  ["o", `errors = [4, -4, 2, -2]
same = [4, 4, 4, 4]
print(abs(sum(errors) / 4), sum(same) / 4)`, ["3.0 4.0","0.0 4.0","12 16","0.0 1.0"], 1, "Different errors cancel out in the average, equal ones do not. That is why trees must differ."],
  ["t", "How does a decision tree learn?", "It begins with all rows and tries questions of the form column less than or equal to a limit. For each question it calculates how pure the two groups would be, by Gini or entropy for classes and by the squared error for numbers, weighted by the size of the groups. It takes the best question and repeats this in both groups until a limit is reached: depth, rows per leaf or purity. The leaf predicts the shares or the mean of its rows. It is greedy, so not necessarily the best tree, but quick, and it finds combinations of columns by itself."],
  ["t", "Why does a random forest work better than a single tree?", "A deep tree fits its data very closely and therefore depends on accidents: low bias, high variance. The forest trains many of them on bootstrap samples and allows only a random part of the columns at each question, so that their errors are not all the same. In the average these errors cancel out, while what all of them have seen remains. The less the trees are correlated, the greater the gain. More trees do not lead to overfitting. The price is size, a slower prediction and that nobody can read the model any more."],
  ["t", "Explain gradient boosting to a developer.", "You begin with a constant, for example the mean. Then you calculate for each row what is missing, the residual, train a small tree on it and add a fraction of its answer. With the new prediction you calculate residuals again, and so on for some hundred rounds. In general the residual is the negative gradient of a loss function, so the method also works for classes, ranking or quantiles. The learning rate makes the steps small. Since each tree chases the remaining errors, at some point it learns noise, and early stopping on a validation part ends the training."],
  ["t", "Random forest or gradient boosting: how do you decide?", "Forests train independent large trees in parallel and average them; they reduce variance, hardly need tuning, and more trees never harm. Boosting adds small trees one after the other and reduces bias; it is mostly somewhat better and gives smaller and faster models, but it needs a learning rate, a size of trees and early stopping, and it reacts more to wrong labels. I often take a forest as a quick second baseline and boosting as the candidate for production. If both are equal, size, response time and the team’s experience decide."],
  ["t", "Which hyperparameters of gradient boosting do you tune, and how?", "I fix a learning rate of about 0.05 and let early stopping find the number of trees. Then I search the size of the trees, by leaves or depth, and the minimum number of rows per leaf, afterwards regularisation and random shares of rows and columns. I use random search or Optuna with about thirty to a hundred attempts and logarithmic ranges, with the whole pipeline inside the cross-validation. At the end I halve the rate and double the rounds. I expect a few per cent; if nothing moves, better features are the next step."],
  ["t", "What is wrong with the importance that a forest reports, and what do you use instead?", "It adds up how much each column lowered the impurity in training. So it is calculated on data the trees have learned by heart, and it prefers columns with many different values, because these offer many limits. A random number can get a high rank. I use permutation importance on test data: shuffle a column and measure how much worse the metric becomes. Related columns I shuffle together, otherwise they hide each other. For single predictions I use SHAP values. None of them proves a cause."],
  ["t", "When are trees the wrong tool?", "For pictures, sound and text, where neighbouring values mean something together, neural networks are far better. For extrapolation trees fail, because beyond the known range they repeat the last value; for growing time series I predict differences or use another model. If the relation is really linear and there are few rows, a linear model is better and easier to explain. If a decision has to be justified step by step, a small tree or a line may be required. And very high-dimensional sparse data, such as word counts, are often handled better by linear models."],
  ["t", "How do you explain a single decision of a boosted model to a customer?", "With SHAP values: they divide the difference between this prediction and the average among the columns, and they add up exactly. From the two or three largest I make a sentence in plain words, for example that the long distance and the storm raise the risk. I only name features that a person understands, and I group related ones. I say that this describes the calculation of the model and not a proven cause. For rejections, for instance of a credit, the law may demand reasons, so I keep features and version of the model for each decision."],
  ["t", "How do tree models handle missing values and categories?", "HistGradientBoosting, XGBoost and LightGBM learn for each question to which side missing values go, so filling is unnecessary; since a few versions scikit-learn’s trees and forests can do it too. Categories can be numbered for trees, since they only cut, but the order is artificial and needs more questions. Native support is better: it groups categories by their effect in one question. One-hot with thousands of values makes trees weak, because each column splits off only a few rows. Unknown categories in production are usually treated as missing, and I count them."],
  ["t", "What do bias and variance mean, and how do forests and boosting relate to them?", "Bias is the systematic error of a model that is too simple: a line through a curve is wrong, however many data there are. Variance is the dependence on the accidental training sample: a full tree looks different with each sample. Forests take trees with low bias and high variance and lower the variance by averaging. Boosting takes small trees with high bias and lowers it step by step by adding; with too many steps the variance grows, and then it overfits. So for forests one lets trees grow, and for boosting one keeps them small."],
  ["c", "Best split", "Write `best_split(rows, answers)`: `rows` is a list of equally long tuples of numbers, `answers` of 0 and 1. For each column try each value that occurs, except the largest, as the limit (`row[column] <= limit` goes left). Return `(column, limit)` with the lowest weighted Gini impurity `2p(1-p)`. With ties the smallest column, then the smallest limit wins. If no split lowers the impurity (by more than 1e-12) return `None`.", `def best_split(rows, answers):
    column = 0
    values = sorted(r[column] for r in rows)
    return column, values[len(values) // 2]`, `assert best_split([(1,), (2,), (3,), (4,)], [0, 0, 1, 1]) == (0, 2)
assert best_split([(5, 1), (5, 2), (5, 9)], [0, 0, 1]) == (1, 2), "a constant column cannot be split"
assert best_split([(1, 1), (2, 2)], [0, 1]) == (0, 1), "tie: the smaller column"
assert best_split([(1,), (2,)], [1, 1]) is None, "already pure"
assert best_split([(3,), (3,)], [0, 1]) is None
rows = [(40, 0), (90, 1), (150, 0), (180, 1), (260, 1), (300, 0), (420, 1), (480, 0), (560, 0), (610, 1), (700, 0), (760, 1)]
assert best_split(rows, [0, 0, 0, 0, 1, 0, 1, 0, 1, 1, 1, 1]) in ((0, 180), (0, 480))`, `def best_split(rows, answers):
    def weighted(group):
        if not group:
            return 0.0
        p = sum(group) / len(group)
        return len(group) * 2 * p * (1 - p)

    best, found = weighted(answers), None
    for column in range(len(rows[0])):
        for limit in sorted({r[column] for r in rows})[:-1]:
            left = [a for r, a in zip(rows, answers) if r[column] <= limit]
            right = [a for r, a in zip(rows, answers) if r[column] > limit]
            impurity = weighted(left) + weighted(right)
            if impurity < best - 1e-12:
                best, found = impurity, (column, limit)
    return found`],
  ["c", "Boosting with early stopping", "Write `boost(fit, X, y, X_valid, y_valid, rate, rounds, patience)`. Start with the mean of `y` for all. In each round call `fit(X, residuals)`, which returns a function row → number, and add `rate` times its answer to the predictions for training and validation. After each round calculate the mean squared error on the validation rows. Stop when `patience` rounds in a row brought no new minimum. Return `(predict, best_rounds)`, where `predict(row)` uses only the trees up to the best round (0 rounds: only the mean, if no round was better than the mean).", `def boost(fit, X, y, X_valid, y_valid, rate, rounds, patience):
    tree = fit(X, y)
    return tree, 1`, `calls = []
def fit(X, r):
    calls.append(list(r)); m = {x: v for x, v in zip(X, r)}
    return lambda x: m.get(x, 0.0)
p, n = boost(fit, [1, 2], [0.0, 10.0], [1, 2], [0.0, 10.0], .5, 4, 2)
assert calls[0] == [-5.0, 5.0], "the first tree learns the errors of the mean, not y"
assert calls[1] == [-2.5, 2.5] and n == 4
assert abs(p(2) - 9.6875) < 1e-9 and p(99) == 5.0
calls.clear()
p, n = boost(fit, [1, 2], [0.0, 10.0], [1, 2], [2.5, 7.5], .5, 50, 3)
assert n == 1 and len(calls) == 4, "three rounds without progress, then stop"
assert p(1) == 2.5, "only the trees up to the best round"
p, n = boost(fit, [1, 2], [0.0, 10.0], [1, 2], [5.0, 5.0], .5, 50, 2)
assert n == 0 and p(1) == 5.0`, `def boost(fit, X, y, X_valid, y_valid, rate, rounds, patience):
    base = sum(y) / len(y)
    current, valid = [base] * len(X), [base] * len(X_valid)

    def error():
        return sum((a - b) ** 2 for a, b in zip(y_valid, valid)) / len(y_valid)

    trees, best, best_rounds = [], error(), 0
    for _ in range(rounds):
        tree = fit(X, [a - b for a, b in zip(y, current)])
        trees.append(tree)
        current = [p + rate * tree(x) for p, x in zip(current, X)]
        valid = [p + rate * tree(x) for p, x in zip(valid, X_valid)]
        now = error()
        if now < best:
            best, best_rounds = now, len(trees)
        elif len(trees) - best_rounds >= patience:
            break
    kept = trees[:best_rounds]
    return (lambda row: base + rate * sum(t(row) for t in kept)), best_rounds`],
  ["c", "Permutation importance", "Write `importance(predict, rows, answers, score, rng, repeats=5)`. `predict(rows)` returns a list of answers, `score(answers, predictions)` a number (more is better). Return a list with one number per column: the normal score minus the mean score when this column is shuffled (`repeats` times, with `rng.shuffle` on a copy of the column). The input must not be changed.", `def importance(predict, rows, answers, score, rng, repeats=5):
    for column in range(len(rows[0])):
        values = [r[column] for r in rows]
        rng.shuffle(values)
        rows = [r[:column] + (v,) + r[column + 1:] for r, v in zip(rows, values)]
    return [score(answers, predict(rows))] * len(rows[0])`, `import random
rng = random.Random(3)
rows = [(rng.random(), rng.random(), i) for i in range(400)]
y = [a > .5 for a, _, _ in rows]
before = list(rows)
predict = lambda R: [a > .5 for a, _, _ in R]
accuracy = lambda t, p: sum(a == b for a, b in zip(t, p)) / len(t)
r = importance(predict, rows, y, accuracy, random.Random(1))
assert len(r) == 3 and .35 < r[0] < .65, "without the first column the model guesses"
assert r[1] == 0 and r[2] == 0, "columns that the model does not use"
assert rows == before
n = []
class R(random.Random):
    def shuffle(self, x): n.append(sorted(x)); super().shuffle(x)
importance(predict, rows, y, accuracy, R(1), repeats=2)
assert len(n) == 6 and n[0] == n[1] == sorted(a for a, _, _ in rows), "each repetition shuffles the original column"`, `def importance(predict, rows, answers, score, rng, repeats=5):
    normal = score(answers, predict(rows))
    result = []
    for column in range(len(rows[0])):
        total = 0.0
        for _ in range(repeats):
            values = [r[column] for r in rows]
            rng.shuffle(values)
            changed = [(*r[:column], v, *r[column + 1:]) for r, v in zip(rows, values)]
            total += score(answers, predict(changed))
        result.append(normal - total / repeats)
    return result`],
],
/* == end trees-boosting == */
/* == pytorch-basics == */
'pytorch-basics': [
  ["m", "Which three properties do you check first when tensors do not fit together?", ["shape, dtype, device","epoch, batch, step","mean, variance, maximum","name, size, colour"], 0, "Nearly every error message is about one of them."],
  ["m", "What is the shape of `x @ W` for x (64, 20) and W (20, 5)?", ["(5, 64)","(64, 20, 5)","(64, 5)","(20, 20)"], 2, "The inner 20 disappears."],
  ["m", "Output (100, 1), targets (100,). What does `output - target` give?", ["A tensor (100, 1)","A tensor (100,)","An error","A tensor (100, 100)"], 3, "Broadcasting stretches both. The loss is then wrong without any message."],
  ["m", "Why does a network need activation functions between linear layers?", ["They save memory","Without them all layers together are only one linear layer","They make the weights positive","They replace the bias"], 1, "The product of two matrices is again a matrix."],
  ["m", "What does ReLU calculate?", ["x²","|x|","max(0, x)","1 / (1 + e^-x)"], 2, "Negative values become 0, positive ones stay."],
  ["m", "What does `loss.backward()` do?", ["It fills `.grad` of the weights by the chain rule","It deletes the gradients","It goes back to the last epoch","It changes the weights"], 0, "Changing the weights is the job of optimizer.step()."],
  ["m", "Why do you call `optimizer.zero_grad()` in every round?", ["Because the weights must start at 0","To free the GPU","To reset the learning rate","Because backward() adds to existing gradients"], 3, "Adding up is needed for weights used several times, and useful for gradient accumulation."],
  ["m", "What is an epoch?", ["One hour of training","One pass through all training batches","One batch","One step of the optimizer"], 1, "1,600 rows in batches of 32 are 50 steps per epoch."],
  ["m", "The loss jumps about and becomes `nan`. What do you try first?", ["A smaller learning rate, and check that the inputs are scaled","More layers","More epochs","A larger learning rate"], 0, "The steps are too large."],
  ["m", "What does `model.eval()` do?", ["It turns off the gradients","It calculates the accuracy","It stores the model","It switches layers such as dropout and batch norm to prediction mode"], 3, "The graph is switched off by torch.inference_mode() or no_grad()."],
  ["m", "What does `torch.inference_mode()` save?", ["The data transfer to the GPU","The weights","The recording of the graph, thus memory and time","The dropout"], 2, "It does not replace eval(): you need both."],
  ["m", "What does `nn.CrossEntropyLoss` expect as input?", ["The predicted class","Raw logits","Logarithms of the probabilities","Probabilities after softmax"], 1, "It applies log-softmax itself."],
  ["m", "Which test shows quickly whether a training loop is right?", ["Compare with another framework","Train for one epoch on everything","Train on one small batch: the loss must go to almost 0","Count the parameters"], 2, "If it cannot even learn 32 rows by heart, there is a mistake in the code."],
  ["m", "Layers stand in an ordinary Python list `self.layers = [nn.Linear(…), …]`. What happens?", ["Nothing, it works","Their weights are missing in `model.parameters()` and are never trained","They are trained twice","An error in the constructor"], 1, "Use nn.ModuleList or nn.Sequential."],
  ["m", "What should be saved for later predictions?", ["`model.state_dict()`","The whole object with pickle","The training data","The gradients"], 0, "Names and numbers do not depend on the path of the class."],
  ["m", "Why is `torch.load(..., weights_only=True)` important for foreign files?", ["The file would be deleted","The weights would be rounded","It is faster","A pickle could otherwise run any code"], 3, "It has been the default since PyTorch 2.6. Safetensors avoids pickle altogether."],
  ["m", "What is transfer learning?", ["Training on several computers","Copying weights from the GPU to the CPU","Using a network trained on other data and adapting only its end","Translating a model into ONNX"], 2, "So a few hundred examples are enough."],
  ["m", "You time a GPU operation with `time.perf_counter()` and get 0.1 ms. Why is that suspicious?", ["perf_counter does not work on GPUs","GPUs cannot be that fast","The first call is always the fastest","The GPU works asynchronously; without synchronising you measure only the start"], 3, "Call torch.cuda.synchronize() before reading the clock."],
  ["m", "What does gradient accumulation do?", ["It increases the learning rate step by step","It adds the gradients of several small batches before one step","It trains several models","It stores the gradients on the disk"], 1, "So you get the effect of a large batch with little memory."],
  ["m", "10,000 rows in a table with 15 columns. What do you try before a neural network?", ["Gradient boosting","Transfer learning from pictures","A transformer","A larger GPU"], 0, "For tables of this size it is quicker and usually as good or better."],
  ["o", `def shape(a, b):
    out = []
    a, b = (1,) * (len(b) - len(a)) + a, (1,) * (len(a) - len(b)) + b
    for m, n in zip(a, b):
        if m != n and 1 not in (m, n): return "error"
        out.append(max(m, n))
    return tuple(out)

print(shape((3, 1), (3,)), shape((32, 10), (10,)), shape((32, 10), (32,)))`, ["(3, 1) (32, 10) (32, 10)","(3, 3) (32, 10) (32, 10)","(3, 3) (32, 10) error","(3,) (32, 10) error"], 2, "Compared from the right: 10 and 32 do not match, and none of them is 1."],
  ["o", `w, lr = 5.0, 0.1
for _ in range(3):
    grad = 2 * w          # derivative of w²
    w -= lr * grad
print(round(w, 2))`, ["2.56","2.0","5.0","4.4"], 0, "Each step multiplies w by 0.8: 5 · 0.8³."],
  ["o", `w = 1.0
for lr in (0.4, 1.1):
    w = 1.0
    for _ in range(4): w -= lr * 2 * w
    print(abs(w) < 0.01, end=" ")`, ["False False","False True","True True","True False"], 3, "With 1.1 each step overshoots: w is multiplied by −1.2 and grows."],
  ["o", `grad = 0.0
def backward(g):
    global grad
    grad += g

backward(2.0); backward(3.0); print(grad, end=" ")
grad = 0.0; backward(3.0); print(grad)`, ["5.0 5.0","5.0 3.0","3.0 3.0","2.0 3.0"], 1, "Without setting to zero the old gradient is still in it."],
  ["o", `relu = lambda x: max(0, x)
print([relu(2 * x - 4) for x in (0, 2, 5)], relu(-1) + relu(1))`, ["[0, 0, 6] 2","[4, 0, 6] 2","[0, 0, 6] 1","[-4, 0, 6] 0"], 2, "Negative results become 0."],
  ["o", `def layer(w, b): return lambda x: w * x + b
two = lambda x: layer(3, 1)(layer(2, 5)(x))
one = layer(6, 16)
print([two(x) == one(x) for x in (-1, 0, 7)])`, ["[False, False, False]","[False, True, False]","[True, True, False]","[True, True, True]"], 3, "3 · (2x + 5) + 1 = 6x + 16. Two linear layers are one."],
  ["o", `import math
def sigmoid(z): return 1 / (1 + math.exp(-z))
z = 4.0
print(round(sigmoid(z), 2), round(sigmoid(sigmoid(z)), 2), sigmoid(sigmoid(-50)) >= .5)`, ["0.98 0.73 True","0.98 0.73 False","0.73 0.98 True","0.98 0.98 False"], 0, "Applied twice, no answer can fall below 0.5 any more. This is what the mistake “sigmoid before the loss” does."],
  ["o", `f = lambda w: w ** 3
w, e = 2.0, 1e-4
numeric = (f(w + e) - f(w - e)) / (2 * e)
print(round(numeric, 3), 3 * w ** 2)`, ["0.0 12.0","12.0 12.0","12.0 6.0","8.0 12.0"], 1, "The gradient check: a small step to both sides against the formula."],
  ["o", `rows, batch = 1000, 64
steps = -(-rows // batch)
last = rows - (steps - 1) * batch
print(steps, last, steps * 5)`, ["15 40 75","16 40 80","15 64 75","16 64 80"], 1, "15 full batches and one with 40 rows. Five epochs are 80 steps."],
  ["o", `def parameters(*sizes): return sum(a * b + b for a, b in zip(sizes, sizes[1:]))
print(parameters(2, 16, 1), parameters(10, 64, 1))`, ["19 75","65 704","48 704","65 769"], 3, "Weights plus one bias per neuron: 2·16 + 16 + 16·1 + 1."],
  ["o", `valid = [.60, .45, .40, .42, .41, .43, .39]
best, waited = float("inf"), 0
for epoch, v in enumerate(valid):
    if v < best: best, kept, waited = v, epoch, 0
    else: waited += 1
    if waited == 3: break
print(epoch, kept, best)`, ["6 6 0.39","3 2 0.4","5 2 0.4","5 5 0.43"], 2, "After three epochs without progress it stops, and the state of epoch 2 is kept."],
  ["o", `g = {"w": 0.0}
loss_grads = [0.2, 0.4]
for part in loss_grads: g["w"] += part / len(loss_grads)
whole = sum(loss_grads) / 2
print(abs(g["w"] - whole) < 1e-12, round(g["w"], 1))`, ["True 0.3","True 0.6","False 0.3","False 0.6"], 0, "Two half batches, each divided by 2, give the gradient of the whole batch."],
  ["t", "Explain how autograd works.", "During the forward calculation PyTorch records for each tensor from which others and by which operation it came. That is a graph without cycles. For each operation the local derivative is known: a sum hands the incoming gradient on, a product multiplies it by the other factor. backward starts at the loss with one and walks through the graph in reverse order, multiplying and, where a value was used several times, adding. At the end the leaves, that is the weights, have their gradient in .grad. The cost is about that of one or two forward passes, however many weights there are."],
  ["t", "Write the training loop in words and explain each line.", "For each epoch and each batch: zero_grad deletes the gradients of the last round, because backward adds up. The forward pass calculates logits and the loss, and it records the graph. backward fills the gradient of each weight by the chain rule. The optimizer’s step changes the weights by a small amount against the gradient. After the epoch I switch to eval and inference mode, measure on the validation data, store the state if it is the best so far, and stop when it has not improved for some epochs. Then I switch back to train."],
  ["t", "A network does not learn. How do you search for the reason?", "First I let it learn a single batch by heart; if the loss does not go to zero, there is a bug. Then I look at shapes, especially whether output and target are equal, at a softmax before a loss that expects logits, at missing zero_grad, at layers that are not registered, and at whether rows and labels still belong together. The start loss should fit: for two classes about 0.69. Then the learning rate, a few powers of ten up and down, and the scaling of the inputs. Only when a small batch works do I think about more data or another architecture."],
  ["t", "What is the difference between model.eval() and torch.inference_mode()?", "They have nothing to do with each other, and for predictions one needs both. eval changes the behaviour of some layers: dropout no longer switches off neurons, batch norm uses the stored averages instead of those of the present batch. Without it the same input gives different answers. inference_mode switches off the recording of the graph, which saves memory and time, but does not change the results. After validating one has to go back with model.train(), otherwise the training continues without dropout."],
  ["t", "How do you store and load PyTorch models safely?", "I save the state_dict, so only names and tensors, not the object, because pickle stores the path of the class and breaks when code moves. For loading I create the model from my code, load with weights_only=True and map_location, fill it by load_state_dict and call eval. For continuing training I also store optimizer, scheduler and epoch. Foreign files are dangerous because a pickle may run code; I prefer safetensors and check the source and the hash. Beside the file belong the version of the code, the preparation and the metrics."],
  ["t", "What does broadcasting do, and where does it hurt?", "Shapes are compared from the right; axes of length one are stretched, missing ones added in front. So one row of means can be subtracted from a whole batch without a loop and without copying. It hurts when it happens by accident: an output of shape n by one and a target of shape n give an n by n matrix, whose mean is a plausible but wrong loss. The network then learns the average of all targets. I compare the shapes with an assert before the loss, use squeeze with an explicit axis, and take the finished loss functions, which warn or refuse."],
  ["t", "How do you choose the learning rate and the batch size?", "The learning rate is the most important setting. With AdamW I start at one thousandth and try a third and three times that, or a quick test in which the rate rises and I look where the loss falls fastest. If the loss jumps or becomes nan, it is too large; if hardly anything happens, too small. A warm-up and a slow decrease at the end usually help. I take the batch as large as memory allows without harming the result; if I change it a lot, the learning rate must be adapted too. With too little memory I accumulate gradients."],
  ["t", "When do you train a network yourself, and when do you use a finished one?", "For pictures, sound and text I nearly always begin with a finished network, because general features such as edges or words have been learned from huge amounts of data. With a few hundred examples I use its embeddings and train a simple classifier on them. If this is not enough, I fine-tune the last layers with a small learning rate, or use LoRA for large models. Training from zero makes sense only with very many data of an unusual kind. For tables I use boosting. And I check the licence and the prescribed preprocessing."],
  ["t", "Why does training need so much more memory than prediction, and how do you save it?", "For backward the intermediate results of every layer have to be kept, plus a gradient for each weight and, with Adam, two more numbers per weight. For prediction one only needs the weights and the present layer, provided no graph is recorded. I save memory by a smaller batch with gradient accumulation, by mixed precision with bfloat16, by checkpointing, which recalculates intermediate results instead of storing them, and by freezing layers. A frequent mistake is collecting loss tensors instead of loss.item(), which keeps all graphs alive."],
  ["t", "What do you have to observe when using a GPU in Python?", "Model and data must be on the same device; the copying costs time, so batches have to be worth it. The calls are asynchronous: for measuring I synchronise, and item() or printing forces waiting, so not in every step. The card must not wait for data, therefore several workers and pinned memory in the DataLoader. Mixed precision and torch.compile speed things up. In a service several processes share one card only with care, and each loads the model again. For small models or single rows the CPU is often quicker and cheaper."],
  ["c", "Autograd in miniature", "Write the class `Value(data)` with `data`, `grad` (0.0 at the start), the operators `+` and `*` (also with plain numbers on either side), `relu()` and `backward()`. `backward()` sets the gradient of the result to 1 and adds the derivative to `grad` of every value it depends on. A value that is used several times gets the sum. Each value may be visited only after everything that depends on it.", `class Value:
    def __init__(self, data, parents=()):
        self.data, self.grad, self.parents = data, 0.0, parents
    def __add__(self, other):
        return Value(self.data + other.data, (self, other))
    def __mul__(self, other):
        return Value(self.data * other.data, (self, other))
    def relu(self): return Value(max(0, self.data), (self,))
    def backward(self):
        for p in self.parents: p.grad = 1.0`, `w, x = Value(3.0), Value(2.0)
loss = w * x + w * w
loss.backward()
assert loss.data == 15 and w.grad == 8 and x.grad == 3
a = Value(2.0); b = a + a; c = b * b; d = c + b; d.backward()
assert a.grad == 18, "d = 4a² + 2a, so 8a + 2: visit b only after c and d"
p, q = Value(-1.0), Value(4.0)
(p.relu() * 5 + 3 * q.relu() + 1).backward()
assert p.grad == 0 and q.grad == 3
s = sum([Value(1.0), Value(2.0)], Value(0.0)); assert s.data == 3`, `class Value:
    def __init__(self, data, parents=(), back=lambda g: ()):
        self.data, self.grad, self.parents, self.back = data, 0.0, parents, back

    def __add__(self, other):
        other = other if isinstance(other, Value) else Value(other)
        return Value(self.data + other.data, (self, other), lambda g: (g, g))

    def __mul__(self, other):
        other = other if isinstance(other, Value) else Value(other)
        return Value(self.data * other.data, (self, other), lambda g: (g * other.data, g * self.data))

    __radd__, __rmul__ = __add__, __mul__

    def relu(self):
        return Value(max(0, self.data), (self,), lambda g: (g if self.data > 0 else 0.0,))

    def backward(self):
        order, seen = [], set()

        def visit(v):
            if id(v) not in seen:
                seen.add(id(v))
                for p in v.parents:
                    visit(p)
                order.append(v)

        visit(self)
        self.grad = 1.0
        for v in reversed(order):
            for parent, g in zip(v.parents, v.back(v.grad)):
                parent.grad += g`],
  ["c", "Batches", "Write the generator `batches(X, y, size, rng, drop_last=False)`. It shuffles the row numbers with `rng.shuffle` (once per call) and yields pairs `(rows, answers)` of lists with up to `size` elements. Rows and answers must stay together, the input must not be changed, and with `drop_last=True` an incomplete last batch is left out. If `X` and `y` differ in length raise `ValueError` as soon as the first batch is requested.", `def batches(X, y, size, rng, drop_last=False):
    rng.shuffle(X)
    for i in range(0, len(X), size):
        yield X[i:i + size], y[i:i + size]`, `import random
X, y = [[i] for i in range(10)], [i * 10 for i in range(10)]
got = list(batches(X, y, 4, random.Random(1)))
assert [len(a) for a, _ in got] == [4, 4, 2]
assert all(r[0] * 10 == t for a, b in got for r, t in zip(a, b)), "rows and answers were mixed up"
assert sorted(r[0] for a, _ in got for r in a) == list(range(10))
assert X == [[i] for i in range(10)] and y[3] == 30, "do not shuffle the input itself"
assert [r[0] for a, _ in got for r in a] != list(range(10)), "shuffled"
rng = random.Random(1)
assert list(batches(X, y, 4, rng)) != list(batches(X, y, 4, rng)), "a new order in each epoch"
assert [len(a) for a, _ in batches(X, y, 4, rng, drop_last=True)] == [4, 4]
assert len(list(batches(X, y, 5, rng, drop_last=True))) == 2
try: next(batches(X, y[:-1], 4, rng))
except ValueError: pass
else: assert False`, `def batches(X, y, size, rng, drop_last=False):
    if len(X) != len(y):
        raise ValueError("X and y have different lengths")
    order = list(range(len(X)))
    rng.shuffle(order)
    for i in range(0, len(order), size):
        part = order[i:i + size]
        if drop_last and len(part) < size:
            return
        yield [X[k] for k in part], [y[k] for k in part]`],
  ["c", "Linear regression by gradient descent", "Write `train(X, y, lr, epochs)` in plain Python. `X` is a list of rows with k numbers. Model: `sum(w_j * x_j) + b`, start with zeros. In each epoch calculate the gradient of the mean squared error over all rows (factor 2 included) and take one step. Return `(weights, b, history)`, where `history` contains the loss before each step.", `def train(X, y, lr, epochs):
    w, b, history = [0.0] * len(X[0]), 0.0, []
    for _ in range(epochs):
        for row, t in zip(X, y):
            b += lr * (t - b)
        history.append(0.0)
    return w, b, history`, `w, b, h = train([[1.0], [2.0]], [2.0, 4.0], 0.1, 1)
assert h == [10.0], "mean of 4 and 16"
assert abs(w[0] - 1.0) < 1e-12 and abs(b - 0.6) < 1e-12, "gradient −10 for w, −6 for b"
import random
rng = random.Random(0)
X = [[rng.uniform(-1, 1), rng.uniform(-1, 1)] for _ in range(60)]
y = [3 * p - 2 * q + 0.5 for p, q in X]
w, b, h = train(X, y, 0.3, 400)
assert abs(w[0] - 3) < .01 and abs(w[1] + 2) < .01 and abs(b - .5) < .01
assert len(h) == 400 and all(a >= c for a, c in zip(h, h[1:])) and h[-1] < 1e-6`, `def train(X, y, lr, epochs):
    n, k = len(X), len(X[0])
    w, b, history = [0.0] * k, 0.0, []
    for _ in range(epochs):
        errors = [sum(a * v for a, v in zip(w, row)) + b - t for row, t in zip(X, y)]
        history.append(sum(e * e for e in errors) / n)
        grad_w = [2 * sum(e * row[j] for e, row in zip(errors, X)) / n for j in range(k)]
        grad_b = 2 * sum(errors) / n
        w = [a - lr * g for a, g in zip(w, grad_w)]
        b -= lr * grad_b
    return w, b, history`],
],
/* == end pytorch-basics == */
};
