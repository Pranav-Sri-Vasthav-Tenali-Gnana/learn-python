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
};
