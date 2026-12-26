import { lesson } from '../mk.js';

export default {
/* == ml-workflow == */
'ml-workflow': lesson({
  min: 38,
  learn: ["Turn a wish into a prediction problem with a decision behind it","Set up a table with one row per case, a target and a cut-off time","Split by time or by group so that the test resembles production","Recognise leakage before it reaches production","Beat a baseline first, and choose a metric that follows the costs","Know which work comes after the first good number"],
  met: ["Input", "Operation", "Result"],
  boxes: [["goal","The decision","user","call the customer?"],["data","The table","db","one row per parcel"],["split","The split","cut","past and future"],["model","The model","brain","or a simple rule"],["score","The number","chart","euros, not only accuracy"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "Late again", h: "Can we know today which parcel will be late?", 
      p: ["A parcel service has 40 people on the phone, and most callers ask the same thing: where is my parcel? Somebody in the meeting says: “Let us use machine learning.” You are the backend developer, so it lands on your desk. The database holds two years of deliveries: distance, weight, weekday, weather, and whether the parcel came late. The idea is to **warn** customers before they call. Nobody can write down the exact rule for being late, but there are ten thousand examples of it.",
          "That is the situation for which machine learning was made. In normal programming you write the rule, and the computer applies it. Here you give examples with answers, and an algorithm looks for a rule that fits them. The rule is then used for parcels it has never seen. This sounds like a question of algorithms, but the algorithm is the smallest part. Most projects fail earlier: at the wrong question, at a table that knows the future, or at a number that nobody checked. This lesson is about those parts."],
      c: ["key","Machine learning finds a rule from examples with answers. The work around it decides whether the rule is worth anything."], on: ["goal"], o: {"mem":{"l":"Late again","c":["10,000 delivered parcels with “late: yes or no”","an algorithm looks for a rule","a guess for a parcel that is still on its way"],"hl":[2]}},
      f: [["goal","mem","good","an algorithm looks for a rule"]], note: "rule = learn(examples)   ·   guess = rule(new_parcel)", m: ["10,000 delivered parcels with “late: yes or no”","an algorithm looks for a rule","a guess for a parcel that is still on its way"] },
    { tag: "THEORY", n: "The question", h: "What exactly is predicted, and what for?", 
      p: ["“Predict late parcels” is not yet a problem you can solve. Ask four questions. **What is decided?** We send a message or we do not. **When?** In the evening, when the parcel leaves the depot. **What is the target?** `late` is true if it arrives after the promised day. **What does a mistake cost?** A needless message costs little, a surprised customer costs a phone call. If nobody would act differently because of the answer, stop here: the best model would change nothing.",
          "The type of target gives the type of problem. A yes or no, or one of several classes, is **classification**. A number, such as hours until arrival, is **regression**. If there are no answers in the data and you only look for groups, it is **clustering**, and then there is no simple way to say whether the result is right. For most backend tasks it is classification or regression on a table. And sometimes the right answer is “no model”: if one SQL query with two conditions catches most cases, use that."],
      c: ["key","First the decision, then the moment, the target and the cost of a mistake. Only then the algorithm."], on: ["goal"], o: {"mem":{"l":"The question","c":["“predict late parcels”","decision, moment, target, costs","“at 20:00: will this parcel miss the promised day?”"],"hl":[2]}},
      f: [["goal","mem","good","decision, moment, target, costs"]], note: "target: late = delivered_at::date > promised_date", m: ["“predict late parcels”","decision, moment, target, costs","“at 20:00: will this parcel miss the promised day?”"] },
    { tag: "CONCEPT", n: "The table", h: "What does the training data look like?", 
      p: ["A model of this kind wants a table. One **row** per case: one parcel. The **features** are the columns it may look at: distance, weight, weekday, rain. The **target** is the column with the answer. By custom the features are called `X`, a table with n rows and k columns, and the target is `y`, a list with n answers. Rows and answers have to stay in the same order. Everything else, such as customer numbers and notes, is left out or turned into something that can be counted.",
          "Building this table is most of the work, and it is work you know: joins, dates, missing values. For each row there is one important moment, the **cut-off time**. It is the moment in which the prediction would have been made. Every feature must be calculated as it was *at that moment*: the number of parcels in the depot on that evening, not today. So write the query with `WHERE event_time <= cutoff`. A database that overwrites its rows has forgotten the past, and that is one more reason to keep events."],
      c: ["key","One row per case, features as they were at the cut-off time, and one target column."], on: ["data"], o: {"mem":{"l":"The table","c":["parcel 81, leaves the depot on 3 May at 20:00","only facts known on 3 May at 20:00","km 620, kg 4, Tuesday, rain → late: yes"],"hl":[2]}},
      f: [["data","mem","good","only facts known on 3 May at 20:00"]], note: "X.shape == (10_000, 4)   ·   y.shape == (10_000,)", m: ["parcel 81, leaves the depot on 3 May at 20:00","only facts known on 3 May at 20:00","km 620, kg 4, Tuesday, rain → late: yes"],
      table: [["column","example","role"],["parcel_id","81","key, not a feature"],["km, kg, weekday, rain","620, 4, Tue, yes","features X"],["late","yes","target y"]] },
    { tag: "PROBLEM", n: "By heart", h: "Why is a perfect score no proof?", 
      p: ["Take a model that simply remembers all parcels. Ask it about parcel 81, and it looks up the answer: right. It has 100 % on the examples, and it knows nothing at all about parcel 10,001. This is **overfitting**: the model has learned the accidents of the examples and not the pattern behind them. Every flexible model can do that, a large tree or a neural network as well. So the score on the training data says only how well the model can remember.",
          "Therefore you hide part of the data. The model learns from the **training set** and is judged by the **test set**, whose answers it has never seen. The difference between the two scores tells you what is going on. Training 0.99 and test 0.70: overfitting, so take a simpler model or more data. Both 0.70: **underfitting**, the model is too simple or the features do not contain the answer. Then more rows of the same kind help little, and a better column helps a lot."],
      c: ["warn","A score on the training data proves only a good memory. What counts is data the model has not seen."], bad: ["score"], o: {"mem":{"l":"By heart","c":["a model that remembers every row","100 % on training, 50 % on new parcels","overfitting"],"hl":[2]}},
      f: [["score","mem","bad","100 % on training, 50 % on new parcels"]], note: "model.score(X_train, y_train)  →  0.99     model.score(X_test, y_test)  →  0.70", m: ["a model that remembers every row","100 % on training, 50 % on new parcels","overfitting"] },
    { tag: "CONCEPT", n: "Three parts", h: "Why are two parts not enough?", 
      p: ["You will not train one model but fifty: other features, other settings, other algorithms. If you compare all fifty on the test set and keep the best, the test set has taken part in the choice. The winner is partly the best model and partly the luckiest one, so its number is too good. It is like taking the same exam fifty times and reporting the best mark. This happens quietly, one small experiment after the other, and nobody means to cheat.",
          "So there are three parts. On **training** the model learns. On **validation** you choose between models and settings, as often as you like. The **test** set stays in the drawer until the end and is used once, for the number in the report. Common sizes are 70, 15 and 15 per cent. With little data you use **cross-validation** instead of a fixed validation part: five rounds, and in each one another fifth is held back. The lesson about evaluation shows it. The test set stays outside even then."],
      c: ["key","Train to learn, validation to choose, test to report. The test set is used once."], on: ["split"], o: {"mem":{"l":"Three parts","c":["50 models, the best one on the test set is chosen","the luckiest one wins","the reported number is too good"],"hl":[2]}},
      f: [["split","mem","good","the luckiest one wins"]], note: "train 70 %  ·  valid 15 %  ·  test 15 %", m: ["50 models, the best one on the test set is chosen","the luckiest one wins","the reported number is too good"] },
    { tag: "PROBLEM", n: "The random split", h: "When does shuffling deceive you?", 
      p: ["The usual function, `train_test_split`, shuffles the rows. For parcels that is wrong twice. First, **time**: with shuffling the model learns from Wednesday and is tested on Tuesday. On Tuesday it already knows that a storm closed the motorway in this week. In production it never knows the future. So cut by time: learn from the first months and test on the last weeks. If the target becomes known only after some days, leave a gap of that length in between.",
          "Second, **groups**. If one shop sends a thousand parcels, its rows resemble each other. Shuffled, the same shop stands on both sides, and the model only recognises the shop. In our program a model reaches more than 95 % like this, and with shops it does not know it is as good as a coin toss. If you want to serve new shops, keep each shop entirely on one side: `GroupKFold` or `GroupShuffleSplit`. The rule behind both: the split must imitate the situation in which the model will be used."],
      c: ["warn","Split the way production looks: the past for learning, the future for testing, and no customer on both sides."], bad: ["split"], o: {"mem":{"l":"The random split","c":["rows shuffled: above 95 %","whole shops held back","about 50 %, a coin toss"],"hl":[2]}},
      f: [["split","mem","bad","whole shops held back"]], note: "TimeSeriesSplit(n_splits=3, gap=7)   ·   GroupKFold(5).split(X, y, groups=shop)", m: ["rows shuffled: above 95 %","whole shops held back","about 50 %, a coin toss"] },
    { tag: "PROBLEM", n: "Leakage", h: "Why is the model so good all of a sudden?", 
      p: ["You add all the columns of the table and the score jumps from 0.8 to 1.0. Joy lasts until production, where the model is worse than before. One of the columns was `complaint`: did the customer complain? That is written down **after** the late delivery. In the training data it betrays the answer, and at the moment of the prediction it is always empty. This is **leakage**: information gets into training that is not there when it counts. Other examples are a refund, a status “closed”, or a number that was assigned later.",
          "The second kind is quieter. You calculate something over **all** rows before splitting: the mean for scaling, the best twenty columns, the average delay per city. Now the training data contain a trace of the test answers. Our program does it with pure noise, 5,000 random columns and random answers. Chosen before the split, the best twenty reach more than 80 %. Chosen correctly, inside each round, they reach about 50 %, which is the truth. The cure is a pipeline that learns everything from the training part only."],
      c: ["warn","Too good to be true is usually leakage. Ask of each column: did I know this value at that moment?"], bad: ["data"], o: {"mem":{"l":"Leakage","c":["random numbers, 20 columns chosen before the split","over 80 % right","chosen after the split: about 50 %"],"hl":[2]}},
      f: [["data","mem","bad","over 80 % right"]], note: "“complaint” is written down after the delivery → out", m: ["random numbers, 20 columns chosen before the split","over 80 % right","chosen after the split: about 50 %"] },
    { tag: "CONCEPT", n: "The baseline", h: "How good is doing nothing?", 
      p: ["Before the first model you need something to compare it with. A **baseline** is the simplest answer that works. For classes: always say the most frequent one. For numbers: always say the median, or the value of last week. And there is a third baseline, the rule that people use today, for example “more than 500 km: call”. In scikit-learn the first ones are called `DummyClassifier` and `DummyRegressor`. They take one minute, and they save you from bad surprises.",
          "In our data 18 % of the parcels are late. Whoever always says “on time” is right in 82 % of the cases. So a model with 83 % is not good, it is hardly better than a constant. With a baseline you also find errors: if your clever model is worse than the constant, there is a mistake in the data or in the code. And if the simple rule is almost as good as the model, take the rule. It needs no training, no monitoring and no explanation, and it runs in SQL."],
      c: ["key","Without a baseline no number means anything. 82 % can be the result of doing nothing."], on: ["model"], o: {"mem":{"l":"The baseline","c":["18 % of the parcels are late","always answer “on time”","82 % accuracy without any model"],"hl":[2]}},
      f: [["model","mem","good","always answer “on time”"]], note: "DummyClassifier(strategy=\"most_frequent\")", m: ["18 % of the parcels are late","always answer “on time”","82 % accuracy without any model"] },
    { tag: "THEORY", n: "The metric", h: "Which number leads to the right decision?", 
      p: ["Accuracy counts all errors alike. For us they are not alike: a needless warning costs 1 euro, a customer who is surprised costs 10. So count euros. In our program “never warn” has the best accuracy of all, 0.82, and the highest cost, 1.78 euros per parcel. The rule with distance and rain has only 0.66 accuracy, but costs 0.71 euros. Whoever chooses by accuracy chooses the most expensive way. The metric is not a detail for experts, it is the place where the business gets into the model.",
          "Agree on **one** number for choosing before you begin, and on a few that must not get worse: response time, the share of customers who are warned, the results for small towns. For numbers you mostly take the mean absolute error, which is in the unit of the target: “wrong by 3.2 hours on average”. The squared error punishes large mistakes more. And remember that this is measured on old data. Whether customers really call less often is shown only by a trial with two groups of customers."],
      c: ["key","Choose the metric by what a mistake costs. The model with the best accuracy can be the most expensive."], on: ["score"], o: {"mem":{"l":"The metric","c":["accuracy 0.82, cost 1.78 €","accuracy 0.66, cost 0.71 €","the second one is better"],"hl":[2]}},
      f: [["score","mem","good","accuracy 0.66, cost 0.71 €"]], note: "cost = 1 € per warning + 10 € per late parcel without a warning", m: ["accuracy 0.82, cost 1.78 €","accuracy 0.66, cost 0.71 €","the second one is better"] },
    { tag: "CONCEPT", n: "The loop", h: "In which order do you work?", 
      p: ["Begin with the whole way, not with the best model: read the data, split, baseline, simplest model, metric, and a small service that returns an answer. Everything is poor, but everything is there. After that each improvement can be measured. Next look at the **errors**. Take fifty parcels for which the model was wrong and read them, one by one. Perhaps half of them go to islands. Then you know what is missing: a column “ferry”. No setting of an algorithm would have found that.",
          "Typical is this order of usefulness: better data first, then better features, then another algorithm, and the settings at the end. Write each attempt down: which data, which code, which settings, which result. A table is enough in the beginning; MLflow or Weights & Biases do it more comfortably. Fix the random numbers with `random_state`, or else you do not know whether 0.71 against 0.70 is progress or chance. And plan the end: two weeks without progress over the baseline is a result as well."],
      c: ["key","Whole way first, then read the errors. Data beats features, features beat algorithms, algorithms beat settings."], on: ["model"], o: {"mem":{"l":"The loop","c":["50 wrong predictions, read one by one","half of them go to islands","a new column “ferry”"],"hl":[2]}},
      f: [["model","mem","good","half of them go to islands"]], note: "git commit + data version + random_state + metric = one line in the log", m: ["50 wrong predictions, read one by one","half of them go to islands","a new column “ferry”"] },
    { tag: "TRADE-OFF", n: "Is ML right here?", h: "When do you leave it out?", 
      p: ["A model is code that nobody wrote and nobody can read line by line. It needs data all the time, it gets worse without a deployment when the world changes, and its mistakes are hard to explain to a customer. So it has to earn its place. Good signs: there are many examples with answers, the rule is too complicated to write down, mistakes are bearable, and the decision is made often. A wrong product suggestion hurts nobody, and it is made a million times a day.",
          "Bad signs: only two hundred examples; a rule that is written in the law anyway; every mistake is dangerous and nobody checks it; or the answer influences the data. The last one is sneaky. If you warn customers and give priority to risky parcels, they arrive on time, and the next model learns that such parcels are harmless. Keep a small random group without any treatment to see the truth. For personal data the usual rules hold too, and a feature such as the postcode can stand for things you must not use."],
      c: ["key","Many examples, bearable mistakes, a frequent decision: yes. A rule that can be written down: write it down."], on: ["goal"], o: {"mem":{"l":"Is ML right here?","c":["200 examples, a clear rule in the contract","an if statement","no model"],"hl":[2]}},
      f: [["goal","mem","good","an if statement"]], note: "if parcel.km > 500 or (rain and parcel.km > 200): warn()", m: ["200 examples, a clear rule in the contract","an if statement","no model"] },
    { tag: "CASE", n: "The first week", h: "How does it go in our case?", 
      p: ["Monday: the question is fixed. At 20:00 it is decided whether a message goes out. Tuesday: a query builds the table, 10,000 parcels of 100 days, each feature as it was at 20:00. The column `complaint` is thrown out. Wednesday: the split by days, 70 for learning, 15 for choosing, 15 for the end. The baseline “never warn” costs 1.78 euros per parcel. Thursday: four simple rules are compared on the validation days. The best one, distance or rain with distance, costs 0.71.",
          "Friday: the test set comes out of the drawer, once. The rule costs 0.74 euros there, and never warning would cost 1.73. That the number is a little worse than on the validation days is normal, for the rule was chosen on those. With 100,000 parcels a month the difference is about 99,000 euros, so it goes into production as an `if`. Now there is a baseline that is worth something. A real model has to be better than 0.74, and the next lessons build one: first the pipeline that prepares the columns."],
      c: ["key","A rule chosen on validation and confirmed on test is a complete first version. Models have to beat it."], on: ["split"], o: {"mem":{"l":"The first week","c":["0.71 € on validation","the same rule on the untouched test days","0.74 €, and 1.73 € without any warning"],"hl":[2]}},
      f: [["split","mem","good","the same rule on the untouched test days"]], note: "100_000 parcels × (1.73 − 0.74) € = 99_000 € a month", m: ["0.71 € on validation","the same rule on the untouched test days","0.74 €, and 1.73 € without any warning"] },
    { tag: "RECAP", n: "The rules", h: "What do you take along?", 
      p: ["First the decision, the moment, the target and the cost of a mistake. Then a table with one row per case, in which each feature is as it was at the cut-off time. Split so that the test resembles production: by time, and with each customer on one side only. Everything that is learned, even a mean, is learned from the training part. A baseline comes before each model, and the metric follows the costs. Choose on validation, and report on test, once.",
          "In an interview the question is often: “Your model has 99 % accuracy. What do you check?” Now you have the list. How frequent is the rare class, and what does the baseline reach? Is there a column that knows the future? Was something calculated before the split? Are the same customers on both sides? How often was the test set used? Whoever asks these five questions before talking about algorithms has understood the subject. The answer “we would take a neural network” can wait."],
      c: ["key","Decision, table, split, baseline, metric: in this order. The algorithm comes afterwards."], on: ["score"], o: {"mem":{"l":"The rules","c":["“99 % accuracy!”","rare class, leakage, split, baseline, number of attempts","five questions before you believe it"],"hl":[2]}},
      f: [["score","mem","good","rare class, leakage, split, baseline, number of attempts"]], note: "question → table → split → baseline → model → errors → again", m: ["“99 % accuracy!”","rare class, leakage, split, baseline, number of attempts","five questions before you believe it"],
      table: [["danger","sign","remedy"],["overfitting","training far better than test","simpler model, more data"],["leakage","too good to be true","cut-off time, pipeline"],["wrong split","good on test, bad in production","by time, by group"],["wrong metric","high accuracy, no use","count the costs"]] },
  ],
  code: { title: 'PYTHON', name: "baseline.py", src: `import random

def parcels(n, seed):
    """Days 0 to 99. Late parcels depend on distance, weekday and rain, plus luck."""
    rng, rows = random.Random(seed), []
    for i in range(n):
        km, day, rain = rng.uniform(5, 800), i * 100 // n, rng.random() < 0.3
        risk = 0.02 + 0.25 * (km > 500) + 0.20 * rain * (km > 200) + 0.10 * (day % 7 == 0)
        rows.append({"day": day, "km": km, "rain": rain, "late": rng.random() < risk})
    return rows

data = parcels(10_000, seed=1)
train = [p for p in data if p["day"] < 70]                       # the past
valid = [p for p in data if 70 <= p["day"] < 85]                 # for choosing
test = [p for p in data if p["day"] >= 85]                       # touched once, at the end
print("rows:", len(train), len(valid), len(test), " late:", f"{sum(p['late'] for p in train) / len(train):.0%}")

def cost(rows, warn):
    """A warning costs 1 euro (a call), a late parcel without a warning 10 euros."""
    return sum(1 if warn(p) else 10 * p["late"] for p in rows) / len(rows)

def accuracy(rows, warn): return sum(warn(p) == p["late"] for p in rows) / len(rows)

def rule(limit): return lambda p: p["km"] > limit

candidates = {"never warn": lambda p: False, "always warn": lambda p: True,
              "over 300 km": rule(300), "over 500 km": rule(500),
              "over 500, or rain over 200": lambda p: p["km"] > 500 or (p["rain"] and p["km"] > 200)}
for name, warn in candidates.items():
    print(f"{name:27} accuracy {accuracy(valid, warn):.2f}   cost per parcel {cost(valid, warn):.2f}")

best = min(candidates, key=lambda n: cost(valid, candidates[n]))
print("chosen on valid:", best)
print(f"reported on test: {cost(test, candidates[best]):.2f}, never warn: {cost(test, candidates['never warn']):.2f}")`, out: `rows: 7000 1500 1500  late: 18%
never warn                  accuracy 0.82   cost per parcel 1.78
always warn                 accuracy 0.18   cost per parcel 1.00
over 300 km                 accuracy 0.52   cost per parcel 0.82
over 500 km                 accuracy 0.73   cost per parcel 0.81
over 500, or rain over 200  accuracy 0.66   cost per parcel 0.71
chosen on valid: over 500, or rain over 200
reported on test: 0.74, never warn: 1.73
` },
  codes: [{ title: 'PYTHON', name: "leakage.py", lib: "scikit-learn 1.6", src: `import numpy as np
from sklearn.feature_selection import SelectKBest, f_classif
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import cross_val_score
from sklearn.pipeline import make_pipeline

rng = np.random.default_rng(0)
X, y = rng.normal(size=(100, 5000)), rng.integers(0, 2, 100)     # pure noise: nothing can be learned

chosen = SelectKBest(f_classif, k=20).fit_transform(X, y)         # has seen the answers of ALL rows
wrong = cross_val_score(LogisticRegression(), chosen, y, cv=5).mean()

inside = make_pipeline(SelectKBest(f_classif, k=20), LogisticRegression())
right = cross_val_score(inside, X, y, cv=5).mean()                # chooses again in each fold, on train only
print("noise, columns chosen before the split: above 0.8?", bool(wrong > 0.8))
print("noise, chosen inside the pipeline:      about 0.5?", bool(abs(right - 0.5) < 0.15))

# A column that knows the future
n = 4000
km = rng.uniform(5, 800, n)
late = rng.random(n) < 0.05 + 0.4 * (km > 500)
complaint = late & (rng.random(n) < 0.9)                          # written down AFTER the delivery

def auc(*columns):
    return cross_val_score(LogisticRegression(), np.column_stack(columns), late, cv=5, scoring="roc_auc").mean()

print(f"AUC with km only:             {auc(km / 800):.1f}")
print(f"AUC with the complaint column: {auc(km / 800, complaint):.1f}  <- too good to be true")`, out: `noise, columns chosen before the split: above 0.8? True
noise, chosen inside the pipeline:      about 0.5? True
AUC with km only:             0.8
AUC with the complaint column: 1.0  <- too good to be true
` }, { title: 'PYTHON', name: "groups.py", lib: "scikit-learn 1.6", src: `import numpy as np
from sklearn.model_selection import GroupKFold, KFold, TimeSeriesSplit, cross_val_score
from sklearn.neighbors import KNeighborsClassifier

rng = np.random.default_rng(3)
shops, per_shop = 200, 10
habits = rng.normal(size=(shops, 5))                               # each shop has a fingerprint …
is_late = rng.integers(0, 2, shops)                               # … that says nothing about being late
shop = np.repeat(np.arange(shops), per_shop)
X = habits[shop] + rng.normal(scale=0.1, size=(shops * per_shop, 5))
y = is_late[shop]

model = KNeighborsClassifier(n_neighbors=3)
mixed = cross_val_score(model, X, y, cv=KFold(5, shuffle=True, random_state=0)).mean()
apart = cross_val_score(model, X, y, cv=GroupKFold(5), groups=shop).mean()
print("rows mixed at random:", "above 0.95" if mixed > 0.95 else "?")
print("new shops only:      ", "about a coin toss" if abs(apart - 0.5) < 0.12 else "?")

train, test = next(iter(GroupKFold(5).split(X, y, groups=shop)))
print("shops in both parts:", len(set(shop[train]) & set(shop[test])))
for train, test in TimeSeriesSplit(n_splits=3, gap=7).split(np.arange(100)):
    print(f"train on days {train[0]:2}-{train[-1]:2}, test on days {test[0]:2}-{test[-1]:2}")`, out: `rows mixed at random: above 0.95
new shops only:       about a coin toss
shops in both parts: 0
train on days  0-17, test on days 25-49
train on days  0-42, test on days 50-74
train on days  0-67, test on days 75-99
` }],
  quiz: [["2 % of the payments are fraud. A model has 98 % accuracy. What do you conclude?",["It is excellent","Nothing yet: “never fraud” reaches 98 % too","It overfits"],1,"Compare with the baseline first, and then use a metric that looks at the rare class."],["Where do you calculate the mean for scaling?",["On all the rows, before the split","On the test rows","On the training rows only, and use it for the others"],2,"Otherwise the training knows something about the test data: leakage."],["The model is to be used for shops that are new. How do you split?",["Each shop entirely on one side","Shuffle all the parcels","Alternate the rows"],0,"With the same shop on both sides the model only recognises the shop."]],
  cheat: ["First: decision, moment (cut-off time), target, cost of a mistake.","`X` = features (n rows, k columns), `y` = target. Features as they were at the cut-off time.","Train to learn, validation to choose, test once for the report.","Time: learn from the past, `TimeSeriesSplit(gap=…)`. Groups: `GroupKFold`.","Leakage: a column from the future, or something calculated before the split.","Baseline: `DummyClassifier`, last week’s value, or the rule people use today.","Metric: what a mistake costs. Accuracy deceives when one class is rare.","Progress: whole way first, read the errors, better data before better algorithms."],
}),
/* == end ml-workflow == */
/* == sklearn-pipelines == */
'sklearn-pipelines': lesson({
  min: 38,
  learn: ["Read every scikit-learn object by its methods fit, transform and predict","Put preparation and model into one object that is trained and stored together","Treat number columns and text columns differently with ColumnTransformer","Cope with missing values and with categories never seen before","Search settings through the whole pipeline without leakage","Write a transformer of your own that survives clone and grid search"],
  met: ["Input", "Operation", "Result"],
  boxes: [["raw","Raw rows","db","km, kg, city"],["num","Numbers","chart","fill, scale"],["cat","Categories","grid","one column each"],["clf","The model","brain","sees only numbers"],["out","The answer","check","0.31 = 31 % late"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "Two programs", h: "Why does the service answer differently from the notebook?", 
      p: ["The rule from the last lesson costs 0.74 euros per parcel. Now a model is to beat it. A colleague has trained one in a notebook: fill missing weights with the median, scale the numbers, turn the cities into columns, then fit. You receive a file with the model and write the service around it. It answers, but the answers are worse than in the notebook. After two days you find it: in the notebook the weights were filled with the median, 3.5, and in your service with 0. Nobody made a mistake in the model.",
          "The preparation of the data belongs to the model as much as the weights do. As soon as it exists twice, once in the notebook and once in the service, the two drift apart. This is called **training/serving skew**. scikit-learn has a simple answer: a **pipeline**, one object that contains all the steps. It is trained as a whole, stored as a whole, and takes raw rows. The service then has a single line, `model.predict_proba(rows)`, and there is nothing left that could be forgotten."],
      c: ["key","Preparation is part of the model. One object for both, or the two copies will differ."], on: ["raw"], o: {"mem":{"l":"Two programs","c":["notebook fills kg with 3.5, service with 0","the same model, other input","other answers, no error message"],"hl":[2]}},
      f: [["raw","mem","good","the same model, other input"]], note: "model = make_pipeline(prepare, LogisticRegression())", m: ["notebook fills kg with 3.5, service with 0","the same model, other input","other answers, no error message"] },
    { tag: "CONCEPT", n: "Three verbs", h: "What do all scikit-learn objects have in common?", 
      p: ["The library has more than a hundred algorithms and only a few verbs. **`fit(X, y)`** learns something from data and stores it in the object. **`predict(X)`** uses what was learned and returns answers. **`transform(X)`** uses what was learned and returns a changed table. Objects with `predict` are called predictors, objects with `transform` transformers. Both are *estimators*. That is why you can exchange a logistic regression for a random forest by changing one line, and everything around it stays the same.",
          "A convention helps when reading: what you hand to the constructor is a **parameter**, such as `strategy=\"median\"`. What `fit` learns gets a name with an underscore at the end: `mean_`, `coef_`, `classes_`. If `transform` is called before `fit`, you get a `NotFittedError`. And `fit` always begins anew: a second call forgets the first. Classifiers also have `predict_proba`, one column per class, in the order of `classes_`. For a decision with costs you need this probability, not only the yes or no."],
      c: ["key","`fit` learns, `transform` changes, `predict` answers. Names with `_` at the end were learned from data."], on: ["clf"], o: {"mem":{"l":"Three verbs","c":["StandardScaler()","fit([[1], [3]])","mean_ = [2.0], scale_ = [1.0]"],"hl":[2]}},
      f: [["clf","mem","good","fit([[1], [3]])"]], note: "scaler.fit(X_train)  →  scaler.mean_, scaler.scale_", m: ["StandardScaler()","fit([[1], [3]])","mean_ = [2.0], scale_ = [1.0]"] },
    { tag: "PROBLEM", n: "fit_transform", h: "Where does the test data sneak in?", 
      p: ["Scaling means: subtract the mean and divide by the standard deviation, so that kilometres and kilograms get the same weight. Mean and deviation are learned, so there is a right and a wrong place for it. `fit_transform(X_train)` is right: learn from the training rows and change them. For the test rows it must be `transform(X_test)`, with the numbers from training. Whoever writes `fit_transform(X_test)` calculates a **new** mean, and the same parcel gets other numbers depending on which rows happen to stand beside it.",
          "In production this becomes absurd. A request contains one parcel. Its own mean is the parcel itself, so `fit_transform` returns zeros for every parcel in the world, and the model always gives the same answer. No error appears. In the same way the median, the list of cities and the choice of columns are learned: from training, and from nowhere else. A pipeline knows this rule. `fit` calls `fit_transform` on each step, `predict` only `transform`. You cannot mix them up any more."],
      c: ["warn","`fit_transform` only on training data. On anything else only `transform`."], bad: ["num"], o: {"mem":{"l":"fit_transform","c":["one parcel, 620 km","fit_transform on this single row","0.0, whatever the distance was"],"hl":[2]}},
      f: [["num","mem","bad","fit_transform on this single row"]], note: "pipe.fit → fit_transform, fit_transform, fit     pipe.predict → transform, transform, predict", m: ["one parcel, 620 km","fit_transform on this single row","0.0, whatever the distance was"] },
    { tag: "SOLUTION", n: "The pipeline", h: "What does the object do inside?", 
      p: ["A pipeline is a list of named steps. All but the last must be transformers, the last one may be anything. Our program `mini_pipeline.py` shows the whole idea in plain Python, about ten lines. `fit` goes through the list: each step learns, changes the table and hands it on, and the last one learns from the result. `predict` goes the same way, but every step only changes. In the example the distance is in metres and the weight in kilograms. Without scaling the metres drown the weight, and both answers are wrong. With the pipeline both are right.",
          "In scikit-learn you write `Pipeline([(\"scale\", StandardScaler()), (\"clf\", LogisticRegression())])`, or `make_pipeline(...)`, which makes up the names from the classes. A step is reached by its name, `pipe[\"clf\"].coef_`, and `pipe[:-1]` is a pipeline of the preparation alone, useful for looking at what the model really sees. For the outside the pipeline is an estimator like any other. So it can be part of another pipeline, be searched by `GridSearchCV` or be written to a file."],
      c: ["key","A pipeline is a loop over steps: learn and change while fitting, only change while predicting."], on: ["clf"], o: {"mem":{"l":"The pipeline","c":["481,500 m and 3 kg","without scaling the metres decide: “late”","scaled, the weight counts too: “fine”"],"hl":[2]}},
      f: [["clf","mem","good","without scaling the metres decide: “late”"]], note: "Pipeline([(\"scale\", StandardScaler()), (\"clf\", LogisticRegression())])", m: ["481,500 m and 3 kg","without scaling the metres decide: “late”","scaled, the weight counts too: “fine”"] },
    { tag: "CONCEPT", n: "Different columns", h: "How do you treat kg and city differently?", 
      p: ["A mean of cities does not exist, and scaling them makes no sense. So number columns and text columns need different ways. A **`ColumnTransformer`** splits the table: a list of triples with name, transformer and columns. The numbers get a small pipeline of filling and scaling, the cities get an encoder. In the end the results are put side by side again, and the model sees one table of numbers. The parts may be computed at the same time with `n_jobs`, because they do not depend on each other.",
          "Columns are chosen by name. So the order in the request does not matter, and a missing column gives a clear error: `columns are missing: {'km'}`. Columns that you do not mention are **dropped**, because `remainder=\"drop\"` is the default. That is a protection, since a new column in the database does not slip into the model, but also a trap, when you wonder why your new feature has no effect. `get_feature_names_out()` shows what comes out at the end. Look at it once after every change."],
      c: ["key","ColumnTransformer: each group of columns goes its own way, chosen by name. What is not named is dropped."], on: ["cat"], o: {"mem":{"l":"Different columns","c":["km, kg, city, note","num: km, kg · cat: city","6 number columns, “note” is gone"],"hl":[2]}},
      f: [["cat","mem","good","num: km, kg · cat: city"]], note: "ColumnTransformer([(\"num\", numbers, [\"km\", \"kg\"]), (\"cat\", encoder, [\"city\"])])", m: ["km, kg, city, note","num: km, kg · cat: city","6 number columns, “note” is gone"] },
    { tag: "CONCEPT", n: "Missing values", h: "What do you put where nothing is?", 
      p: ["Most models cannot calculate with `NaN`. Three ways out. Throw the rows away: in production that is not possible, because the customer wants an answer. Fill: `SimpleImputer(strategy=\"median\")` puts in the median of the training rows; the median is better than the mean, since one parcel of 5,000 kilograms does not shift it. For categories the word “missing” is a good category of its own: `strategy=\"constant\", fill_value=\"missing\"`. Or take a model that can cope with gaps itself, such as `HistGradientBoostingClassifier`.",
          "Often the gap says something. If the weight is missing, perhaps the parcel was never on the scales, and then it is late more often. `add_indicator=True` adds a column with 1 for “was missing”. So the information stays, although the gap is filled. Note one trap: the indicator column appears only if there were gaps **in training**. And ask why values are missing at all. If a sensor has been broken since Monday, no imputer helps, but a check of the input that reports 40 % missing values does."],
      c: ["key","Fill with a value from training, and remember in an extra column that something was missing."], on: ["num"], o: {"mem":{"l":"Missing values","c":["kg = NaN","median of the training rows, plus indicator","kg = 3.5, was_missing = 1"],"hl":[2]}},
      f: [["num","mem","good","median of the training rows, plus indicator"]], note: "SimpleImputer(strategy=\"median\", add_indicator=True)", m: ["kg = NaN","median of the training rows, plus indicator","kg = 3.5, was_missing = 1"] },
    { tag: "PROBLEM", n: "An unknown city", h: "What happens when Rome appears?", 
      p: ["A model needs numbers, so what is a city? Berlin = 1, Lyon = 2, Oslo = 3 would claim that Oslo is three times Berlin, and that Lyon lies in between. For linear models this is nonsense. **One-hot encoding** makes one column per city, with a single 1 in each row. The list of cities is learned in `fit`. Then production sends “Rome”, which was never in training, and `OneHotEncoder` raises a `ValueError`. The night shift gets a call because of one parcel.",
          "With `handle_unknown=\"ignore\"` all the city columns are 0 for Rome, and the model answers with what it knows from the other columns. `handle_unknown=\"infrequent_if_exist\"` together with `min_frequency=20` puts rare and unknown cities into one common column. That also helps when there are 10,000 cities, because 10,000 columns with almost only zeros teach little. For many categories `TargetEncoder` is another way: it replaces a city by its average delay, and calculates it with inner folds so that no row sees its own answer."],
      c: ["warn","New categories will come. Decide beforehand what the encoder does with them."], bad: ["cat"], o: {"mem":{"l":"An unknown city","c":["city = “Rome”, never seen","handle_unknown=\"ignore\"","Berlin 0, Lyon 0, Oslo 0: still an answer"],"hl":[2]}},
      f: [["cat","mem","bad","handle_unknown=\"ignore\""]], note: "OneHotEncoder(handle_unknown=\"ignore\")", m: ["city = “Rome”, never seen","handle_unknown=\"ignore\"","Berlin 0, Lyon 0, Oslo 0: still an answer"],
      table: [["city","Berlin","Lyon","Oslo"],["Oslo","0","0","1"],["Rome (new)","0","0","0"]] },
    { tag: "CONCEPT", n: "Which model wants what?", h: "Must everything be scaled?", 
      p: ["No. It depends on how the model calculates. Models with **distances or weights**, that is nearest neighbours, support vector machines, neural networks and linear models with regularisation, compare the columns with each other. For them the scale matters, so standardise. **Trees** only ask “is km greater than 500?”. Whether the column is in metres or kilometres does not change the question, so forests and boosting need no scaling. They are also content with numbered categories, `OrdinalEncoder`, or handle them directly.",
          "Values with a long tail, such as prices or waiting times, are helped by a logarithm: `FunctionTransformer(np.log1p)`. A date is not a feature, but weekday, hour and “days since the last order” are. An hour is round: 23 and 0 are neighbours, and a pair of sine and cosine shows this to a linear model. For text there is `TfidfVectorizer`, one column per word. All of these are transformers, so they stand in the same pipeline and are changed with it. And each of them has to earn its place on the validation score."],
      c: ["key","Scale for distances and weights, not for trees. Logarithm for long tails, parts instead of dates."], on: ["num"], o: {"mem":{"l":"Which model wants what?","c":["km in metres instead of kilometres","nearest neighbour: other answers","tree: the same answers"],"hl":[2]}},
      f: [["num","mem","good","nearest neighbour: other answers"]], note: "make_column_transformer((FunctionTransformer(np.log1p), [\"price\"]), …)", m: ["km in metres instead of kilometres","nearest neighbour: other answers","tree: the same answers"] },
    { tag: "SOLUTION", n: "Searching settings", h: "How do you search without cheating?", 
      p: ["Each step has parameters that nobody can calculate: how strong is the regularisation `C`, median or mean? You try. **`GridSearchCV`** takes the whole pipeline and a dict of lists, and it tries each combination with cross-validation. The names tell the way through the nesting, with two underscores: `clf__C` is the parameter `C` of the step `clf`. Three values of `C` times two strategies times five folds are 30 fits, and one more at the end with the best settings on all the training rows: 31.",
          "The point is that the **whole pipeline** is trained anew in each fold. So median, mean and the list of cities come only from the training part of this fold, and the held-back part is really unseen. If you scale first and search afterwards, you have leakage in every fold. With many parameters a grid explodes. `RandomizedSearchCV(n_iter=50)` draws 50 combinations and is usually just as good, since most parameters hardly matter. The result, `best_estimator_`, is a finished pipeline that you can store."],
      c: ["key","Search with the pipeline inside, never after the preparation. Two underscores lead into the step."], on: ["clf"], o: {"mem":{"l":"Searching settings","c":["C: 3 values, strategy: 2 values, 5 folds","3 · 2 · 5 fits, then one on everything","31 fits"],"hl":[2]}},
      f: [["clf","mem","good","3 · 2 · 5 fits, then one on everything"]], note: "{\"clf__C\": [0.001, 0.1, 10], \"prepare__num__simpleimputer__strategy\": [\"median\", \"mean\"]}", m: ["C: 3 values, strategy: 2 values, 5 folds","3 · 2 · 5 fits, then one on everything","31 fits"] },
    { tag: "CONCEPT", n: "A step of your own", h: "How do you write a transformer?", 
      p: ["Somebody typed 5,000 instead of 5 for the weight. You want to cut such values at a limit that is learned from training. For something without learning a function is enough: `FunctionTransformer(f)`. With learning you write a class with `fit` and `transform` and inherit from `TransformerMixin` and `BaseEstimator`, in this order. The first gives you `fit_transform`, the second `get_params`, `set_params` and a readable `repr`. That is all scikit-learn needs, for it asks for methods and not for a base class.",
          "Three rules make it work with everything else. The **constructor only stores** its arguments, under exactly the same names, and calculates nothing. `fit` checks the input, learns, stores the results with an underscore at the end and returns `self`. `transform` changes nothing in the object. The helpers `validate_data` and `check_is_fitted` do the checks: number and names of the columns, no surprises. `validate_data` stands in `sklearn.utils.validation` since version 1.6; before that it was a method called `_validate_data`."],
      c: ["key","`__init__` only stores, `fit` learns into names with `_` and returns self, `transform` only changes."], on: ["num"], o: {"mem":{"l":"A step of your own","c":["weights 1 to 9 and 5000","Clip(high=0.8).fit","high_ = 8.2; 9999 becomes 8.2"],"hl":[2]}},
      f: [["num","mem","good","Clip(high=0.8).fit"]], note: "class Clip(TransformerMixin, BaseEstimator): …", m: ["weights 1 to 9 and 5000","Clip(high=0.8).fit","high_ = 8.2; 9999 becomes 8.2"] },
    { tag: "PROBLEM", n: "clone", h: "Why does the search ignore my parameter?", 
      p: ["`GridSearchCV` trains 30 pipelines, so it needs 30 fresh copies. It makes them with **`clone`**: read the parameters with `get_params()`, which looks at the names in the signature of `__init__`, and create a new object of the same class with them. What was learned is left behind on purpose. If your constructor writes `self.limits = (low, high)` instead of `self.low = low`, `get_params` finds nothing and raises an `AttributeError`. If it changes a value, for example `self.names = list(names)`, `clone` complains.",
          "Checks of the values therefore belong into `fit`, not into the constructor: `set_params` sets a value without calling the constructor, so a check there would be bypassed. A second trap is a lambda in `FunctionTransformer`: the pipeline runs, but it cannot be written to a file with pickle. Use a named function in a module that the service can import too. Whether your class keeps all the rules is tested by `check_estimator(Clip())` with several dozen checks. Run it in your test suite."],
      c: ["warn","`clone` reads the arguments by their names. So store them unchanged under these names, and check them in `fit`."], bad: ["clf"], o: {"mem":{"l":"clone","c":["self.limits = (low, high) in the constructor","clone() → get_params()","AttributeError: no attribute 'low'"],"hl":[2]}},
      f: [["clf","mem","bad","clone() → get_params()"]], note: "sklearn.utils.estimator_checks.check_estimator(Clip())", m: ["self.limits = (low, high) in the constructor","clone() → get_params()","AttributeError: no attribute 'low'"] },
    { tag: "CASE", n: "In the service", h: "What is left for the backend?", 
      p: ["You store one object: `joblib.dump(best, \"late.joblib\")`. The service loads it at the start and gets a request: `{\"city\": \"Rome\", \"km\": 700, \"kg\": null}`. The order is different, the weight is missing, the city is new. A Pydantic model checks the types, a DataFrame with one row goes into the pipeline, and out comes a probability. No line of the service knows a median or a list of cities. When the model is trained again next month with more cities, only the file changes.",
          "Two things are worth a test. First: ten raw rows with the answers from the notebook lie beside the model, and the service must return the same ones, up to a small tolerance. This finds every skew at once. Second: the ugly rows, everything missing, an unknown city, a weight of 0. And one limit of this format should be known. The file is a pickle, so it needs the same version of scikit-learn, and loading a foreign file can run foreign code. How to do that better is the subject of the last lesson of this module."],
      c: ["key","The service hands raw rows to one object. Ten rows with known answers prove that nothing was lost on the way."], on: ["out"], o: {"mem":{"l":"In the service","c":["{\"city\": \"Rome\", \"km\": 700, \"kg\": null}","one DataFrame row → pipeline","a probability, no exception"],"hl":[2]}},
      f: [["out","mem","good","one DataFrame row → pipeline"]], note: "model.predict_proba(pd.DataFrame([request.model_dump()]))[0, 1]", m: ["{\"city\": \"Rome\", \"km\": 700, \"kg\": null}","one DataFrame row → pipeline","a probability, no exception"] },
    { tag: "RECAP", n: "The rules", h: "What do you take along?", 
      p: ["Everything that is learned from data belongs into one pipeline: filling, scaling, the list of categories, the choice of columns and the model. `fit` is called with training data only, and everybody else calls `transform` or `predict`. A `ColumnTransformer` sends columns different ways by name. Missing values get a value and an indicator, unknown categories a rule. Search settings with the pipeline inside the cross-validation. Your own steps store their arguments unchanged and learn in `fit`.",
          "The parcel model now has six columns, copes with Rome and with missing weights, and it is one file. Is it also better than the rule with 0.74 euros? A single number does not answer that. How often is it right when it warns, how many late parcels does it find, and can we believe it when it says “31 %”? That is the subject of the next lesson. In an interview remember the sentence that covers half of this one: a pipeline prevents leakage in training and skew in production, for the same reason."],
      c: ["key","One object from the raw row to the answer. It prevents leakage in training and skew in production."], on: ["out"], o: {"mem":{"l":"The rules","c":["raw row","fill, scale, encode, calculate","one probability"],"hl":[2]}},
      f: [["out","mem","good","fill, scale, encode, calculate"]], note: "Pipeline(prepare = ColumnTransformer(num, cat), clf = LogisticRegression)", m: ["raw row","fill, scale, encode, calculate","one probability"],
      table: [["question","answer"],["missing value","SimpleImputer(add_indicator=True)"],["new category","handle_unknown=\"ignore\""],["scaling","for distances and weights, not for trees"],["parameter of a step","step__name"]] },
  ],
  code: { title: 'PYTHON', name: "mini_pipeline.py", src: `from statistics import fmean, pstdev

class Scaler:
    def fit(self, X, y=None):
        columns = list(zip(*X))
        self.mean_ = [fmean(c) for c in columns]
        self.scale_ = [pstdev(c) or 1.0 for c in columns]        # a constant column: divide by 1
        return self
    def transform(self, X):
        return [[(v - m) / s for v, m, s in zip(row, self.mean_, self.scale_)] for row in X]

class Nearest:
    """Predicts the label of the closest known row."""
    def fit(self, X, y):
        self.X_, self.y_ = X, y
        return self
    def predict(self, X):
        def distance(a, b): return sum((p - q) ** 2 for p, q in zip(a, b))
        return [self.y_[min(range(len(self.X_)), key=lambda i: distance(row, self.X_[i]))] for row in X]

class Pipeline:
    def __init__(self, steps): self.steps = steps
    def fit(self, X, y):
        for name, step in self.steps[:-1]:
            X = step.fit(X, y).transform(X)                       # learn from train, then change train
        self.steps[-1][1].fit(X, y)
        return self
    def predict(self, X):
        for name, step in self.steps[:-1]:
            X = step.transform(X)                                 # only change: nothing is learned here
        return self.steps[-1][1].predict(X)

#     metres of the route, weight in kg
X = [[120_000, 1], [121_000, 30], [480_000, 2], [482_000, 28]]
y = ["fine", "late", "fine", "late"]                              # heavy parcels are late
new = [[481_500, 3], [120_100, 29]]
print("without scaling:", Nearest().fit(X, y).predict(new))
pipe = Pipeline([("scale", Scaler()), ("model", Nearest())]).fit(X, y)
print("with the pipeline:", pipe.predict(new))
print("means learned from train:", [round(m, 2) for m in pipe.steps[0][1].mean_])
print("one row alone works too:", pipe.predict([[300_000, 27]]))`, out: `without scaling: ['late', 'fine']
with the pipeline: ['fine', 'late']
means learned from train: [300750.0, 15.25]
one row alone works too: ['late']
` },
  codes: [{ title: 'PYTHON', name: "columns.py", lib: "scikit-learn 1.6", src: `import numpy as np, pandas as pd
from sklearn.compose import ColumnTransformer
from sklearn.impute import SimpleImputer
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import GridSearchCV, train_test_split
from sklearn.pipeline import Pipeline, make_pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler

rng = np.random.default_rng(5)
n = 3000
df = pd.DataFrame({"km": rng.uniform(5, 800, n), "kg": rng.exponential(5, n),
                   "city": rng.choice(["Berlin", "Lyon", "Oslo"], n), "note": "x"})
risk = 0.05 + 0.3 * (df.km > 400) + 0.3 * (df.city == "Oslo")
late = (rng.random(n) < risk).astype(int)
df.loc[rng.random(n) < 0.1, "kg"] = np.nan                       # some weights are missing

prepare = ColumnTransformer([
    ("num", make_pipeline(SimpleImputer(strategy="median", add_indicator=True), StandardScaler()), ["km", "kg"]),
    ("cat", OneHotEncoder(handle_unknown="ignore", sparse_output=False), ["city"]),
])                                                                # remainder="drop": "note" is left out
model = Pipeline([("prepare", prepare), ("clf", LogisticRegression())])
X_train, X_test, y_train, y_test = train_test_split(df, late, test_size=0.25, stratify=late, random_state=0)

grid = {"clf__C": [0.001, 0.1, 10], "prepare__num__simpleimputer__strategy": ["median", "mean"]}
search = GridSearchCV(model, grid, scoring="roc_auc", cv=5).fit(X_train, y_train)
print("fits:", len(search.cv_results_["params"]) * 5 + 1)
best = search.best_estimator_
print([str(c) for c in best["prepare"].get_feature_names_out()])
print("better than guessing:", bool(search.score(X_test, y_test) > 0.65))

row = pd.DataFrame([{"kg": np.nan, "km": 700.0, "city": "Rome", "note": ""}])   # other order, unknown city
print("unknown city:", best["prepare"].transform(row)[0, -3:].tolist())
print("still an answer:", bool(0 < best.predict_proba(row)[0, 1] < 1))
try: best.predict(row.drop(columns="km"))
except ValueError as e: print("ValueError:", e)`, out: `fits: 31
['num__km', 'num__kg', 'num__missingindicator_kg', 'cat__city_Berlin', 'cat__city_Lyon', 'cat__city_Oslo']
better than guessing: True
unknown city: [0.0, 0.0, 0.0]
still an answer: True
ValueError: columns are missing: {'km'}
` }, { title: 'PYTHON', name: "own_estimator.py", lib: "scikit-learn 1.6", src: `import numpy as np, pandas as pd
from sklearn.base import BaseEstimator, TransformerMixin, clone
from sklearn.exceptions import NotFittedError
from sklearn.linear_model import LinearRegression
from sklearn.pipeline import make_pipeline
from sklearn.utils.validation import check_is_fitted, validate_data

class Clip(TransformerMixin, BaseEstimator):
    """Cuts outliers to the quantiles that were seen in training."""
    def __init__(self, low=0.01, high=0.99):
        self.low, self.high = low, high                           # store only, under the same names
    def fit(self, X, y=None):
        X = validate_data(self, X)                                # to an array; remembers names and number
        if not 0 <= self.low < self.high <= 1: raise ValueError("0 <= low < high <= 1")
        self.low_, self.high_ = np.quantile(X, [self.low, self.high], axis=0)
        return self
    def transform(self, X):
        check_is_fitted(self)
        return np.clip(validate_data(self, X, reset=False), self.low_, self.high_)
    def get_feature_names_out(self, names=None):
        return np.asarray(self.feature_names_in_ if names is None else names, dtype=object)

kg = pd.DataFrame({"kg": [1.0, 2, 3, 4, 5, 6, 7, 8, 9, 5000]})   # somebody typed grams
clip = Clip(high=0.8)
try: clip.transform(kg)
except NotFittedError as e: print("NotFittedError:", str(e)[:44])
clip.fit(kg)
print("limit learned:", round(float(clip.high_[0]), 1), " parameters:", clip.get_params())
print(clip.set_output(transform="pandas").transform(pd.DataFrame({"kg": [4.0, 9999.0]})).round(1).to_dict("list"))
copy = clone(clip)
print("clone keeps parameters, forgets the learned:", copy.high, hasattr(copy, "high_"))
pipe = make_pipeline(Clip(), LinearRegression()).set_params(clip__high=0.8)
print("in a pipeline:", pipe.fit(kg, range(10)).predict(kg).shape, pipe[0].high)
try: clip.transform(pd.DataFrame({"weight": [1.0]}))
except ValueError as e: print("ValueError:", str(e).splitlines()[0])`, out: `NotFittedError: This Clip instance is not fitted yet. Call '
limit learned: 8.2  parameters: {'high': 0.8, 'low': 0.01}
{'kg': [4.0, 8.2]}
clone keeps parameters, forgets the learned: 0.8 False
in a pipeline: (10,) 0.8
ValueError: The feature names should match those that were passed during fit.
` }],
  quiz: [["What does `pipe.predict(X_new)` call on the scaler inside?",["fit_transform","transform","fit"],1,"Mean and deviation come from training. A new mean for each request would be nonsense."],["“Rome” was not in the training data. What does OneHotEncoder(handle_unknown=\"ignore\") return?",["An error","A new column","Zeros in all the city columns"],2,"The number of columns stays, and the model uses the other features."],["Where do you check that `low < high` in a transformer of your own?",["In fit","In __init__","In transform only"],0,"set_params does not call the constructor, and clone expects unchanged arguments."]],
  cheat: ["`fit` learns (names with `_`), `transform` changes, `predict` / `predict_proba` answers.","`fit_transform` only on training data. A pipeline does it by itself.","`ColumnTransformer([(name, transformer, columns)])`: by name; the rest is dropped.","`SimpleImputer(strategy=\"median\", add_indicator=True)` for gaps.","`OneHotEncoder(handle_unknown=\"ignore\", min_frequency=…)` for categories.","Scale for linear models, neighbours, SVMs, networks. Trees do not need it.","Search: `GridSearchCV(pipe, {\"clf__C\": […]})`, so each fold learns its own preparation.","Own step: `TransformerMixin, BaseEstimator`; `__init__` only stores, `fit` returns self."],
}),
/* == end sklearn-pipelines == */
/* == model-evaluation == */
'model-evaluation': lesson({
  min: 40,
  learn: ["Read a confusion matrix and derive precision, recall and F1 from it","Choose the limit for a warning by its costs instead of taking 0.5","Explain ROC AUC as a question about pairs, and say when it flatters","Check whether “31 %” really means 31 %","Compare models with cross-validation and know how much is luck","Report results in a way that others can decide with"],
  met: ["Input", "Operation", "Result"],
  boxes: [["model","Probabilities","brain","0.05 to 0.95"],["limit","The limit","filter","warn from here on"],["matrix","Four counts","grid","TP FP FN TN"],["curve","All limits","chart","ROC and PR"],["folds","Many splits","layers","mean and spread"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "97 %", h: "Is this model good?", 
      p: ["The parcel model from the last lesson runs, and somebody asks: how good is it? “97 % accuracy” sounds excellent. But this month only 3 % of the parcels were late. A model that never warns also has 97 %, and it helps nobody. One number cannot describe two different kinds of mistake: warning without a reason, and staying silent when the parcel is late. In medicine, with fraud, spam or failing machines it is the same: the interesting case is rare, and the two mistakes have different prices.",
          "In this lesson we take a tiny set: twelve parcels, four of them late. The model gives each one a number between 0 and 1. From these twelve numbers you can calculate everything by hand that a library prints: precision, recall, F1, ROC AUC and average precision. After that we ask three questions that are asked too rarely. Where should the limit be? Does 0.7 really mean 70 %? And is model B better than model A, or was it only lucky with this split?"],
      c: ["key","One number hides which mistakes are made. Count them separately first."], on: ["matrix"], o: {"mem":{"l":"97 %","c":["3 % late, the model never warns","accuracy","97 %, and not one late parcel found"],"hl":[2]}},
      f: [["matrix","mem","good","accuracy"]], note: "accuracy = (TP + TN) / all", m: ["3 % late, the model never warns","accuracy","97 %, and not one late parcel found"] },
    { tag: "CONCEPT", n: "Four counts", h: "Which ways are there to be right or wrong?", 
      p: ["The model warns or it does not, and the parcel is late or it is not. That makes four fields, the **confusion matrix**. **True positive**, TP: warned, and late. **False positive**, FP: warned for nothing. **False negative**, FN: late, and nobody said anything. **True negative**, TN: rightly silent. “Positive” only means the class you are looking for, however unpleasant it is. The second word is what the model said, the first word says whether that was true.",
          "With the limit 0.5 the model warns for four of our twelve parcels. Three of them are really late, one is not: TP 3, FP 1. One late parcel had only the score 0.30 and was overlooked: FN 1. The remaining seven are TN. In scikit-learn, `confusion_matrix(y, p)` prints rows for the truth and columns for the prediction, sorted by label, so TN stands at the top left. Other books turn the table round. So always look at the axes before you read a value from it."],
      c: ["key","First word: was the model right? Second word: what did it say? FN is the silent mistake."], on: ["matrix"], o: {"mem":{"l":"Four counts","c":["12 parcels, 4 late","warn from 0.5 on","TP 3, FP 1, FN 1, TN 7"],"hl":[2]}},
      f: [["matrix","mem","good","warn from 0.5 on"]], note: "tn, fp, fn, tp = confusion_matrix(y, p).ravel()", m: ["12 parcels, 4 late","warn from 0.5 on","TP 3, FP 1, FN 1, TN 7"],
      table: [["","not warned","warned"],["on time","TN 7","FP 1"],["late","FN 1","TP 3"]] },
    { tag: "CONCEPT", n: "Two questions", h: "What are precision and recall?", 
      p: ["**Precision** asks about the warnings: how many of them were right? TP / (TP + FP) = 3 of 4 = 0.75. It drops when you warn needlessly, and people stop reading the messages. **Recall** asks about the late parcels: how many of them did we find? TP / (TP + FN) = 3 of 4 = 0.75. It drops when cases are overlooked. The two have the same numerator, but different denominators: once all the warnings, once all the late ones. The TN do not appear in either, and so a huge number of harmless cases cannot embellish anything.",
          "Which one matters depends on the mistake that hurts. A spam filter needs precision, because a lost invoice is worse than one more advertisement. Screening for a disease needs recall, because a second test clears up false alarms. **F1** is the harmonic mean of the two, `2PR / (P + R)`. It is close to the smaller one: 1.0 and 0.1 give 0.18, not 0.55. It is useful for comparing, but it claims that both mistakes are equally bad, and that is rarely true."],
      c: ["key","Precision: are the warnings right? Recall: are the late ones found? F1 is near the smaller of the two."], on: ["matrix"], o: {"mem":{"l":"Two questions","c":["TP 3, FP 1, FN 1","3 / (3 + 1) and 3 / (3 + 1)","precision 0.75, recall 0.75, F1 0.75"],"hl":[2]}},
      f: [["matrix","mem","good","3 / (3 + 1) and 3 / (3 + 1)"]], note: "precision = TP / (TP + FP)   ·   recall = TP / (TP + FN)", m: ["TP 3, FP 1, FN 1","3 / (3 + 1) and 3 / (3 + 1)","precision 0.75, recall 0.75, F1 0.75"] },
    { tag: "THEORY", n: "The limit", h: "Why 0.5 of all numbers?", 
      p: ["A classifier gives you a number, and `predict` compares it with 0.5. That is a habit and not a law. Move the limit in our example. From 0.9 on: one warning, and it is right, so precision 1.00, but recall only 0.25. From 0.3 on: all four late parcels are found, recall 1.00, but three of seven warnings are wrong, precision 0.57. **The two pull in opposite directions**: whoever wants to find more must accept more false alarms. The model stayed the same all the time.",
          "So the limit is a business decision, and it can be calculated. A warning costs 1 euro, a missed parcel 10. Then a warning pays off as soon as `probability × 10 > 1`, that is from 0.1 on, provided the probability is honest. In our program with 5 % late parcels `TunedThresholdClassifierCV` finds a limit of about 0.12 by trying it out in cross-validation. Recall rises from 0.3 to 0.6 and the cost falls, without a better model. The limit is chosen on the validation data, never on the test set."],
      c: ["key","The model gives a probability, the costs give the limit. 0.5 is only right when both mistakes cost the same."], on: ["limit"], o: {"mem":{"l":"The limit","c":["warning 1 €, missed parcel 10 €","warn if p · 10 > 1","limit 0.1 instead of 0.5"],"hl":[2]}},
      f: [["limit","mem","good","warn if p · 10 > 1"]], note: "warned = model.predict_proba(X)[:, 1] >= 0.12", m: ["warning 1 €, missed parcel 10 €","warn if p · 10 > 1","limit 0.1 instead of 0.5"] },
    { tag: "CONCEPT", n: "All limits at once", h: "What does ROC AUC measure?", 
      p: ["If the limit is not fixed yet, you want to judge the model without it. For the **ROC curve** you try all limits and draw two rates: upwards the recall, to the right the **false positive rate**, FP / (FP + TN), the share of punctual parcels with a needless warning. A useless model lies on the diagonal, a perfect one goes straight up into the corner. The area below the curve is the **ROC AUC**: 0.5 means guessing, 1.0 perfect order. Below 0.5 usually means that somebody has swapped the classes.",
          "There is a much simpler way to read this number. Take a late and a punctual parcel at random. How often does the late one have the higher score? In our example there are 4 · 8 = 32 pairs, and 28 of them are in the right order: 28 / 32 = 0.875. That is exactly the ROC AUC. It is a statement about the **order** only. If you halve all the scores, it does not change. So it says nothing about whether 0.7 means 70 %, and nothing about your limit."],
      c: ["key","ROC AUC = the chance that a late parcel gets a higher score than a punctual one. It judges only the order."], on: ["curve"], o: {"mem":{"l":"All limits at once","c":["4 late, 8 punctual parcels","32 pairs, 28 in the right order","ROC AUC 0.875"],"hl":[2]}},
      f: [["curve","mem","good","32 pairs, 28 in the right order"]], note: "roc_auc_score(y, scores)   # scores, never the yes/no of predict", m: ["4 late, 8 punctual parcels","32 pairs, 28 in the right order","ROC AUC 0.875"] },
    { tag: "PROBLEM", n: "When it is rare", h: "Why does the ROC curve look so good?", 
      p: ["A model finds 90 % of the late parcels and wrongly warns for only 5 % of the punctual ones. In the ROC curve that is a splendid point. How many of the warnings are right? That depends on something the curve does not show: how frequent lateness is. With 30 % late parcels, 89 % of the warnings are right. With 5 % it is 49 %. With 0.1 %, as with fraud, only **2 %**: of fifty alarms one is genuine. For 5 % of very many harmless cases is still a great many.",
          "So for rare classes use the **precision-recall curve** and its area, the **average precision**. Its baseline is not 0.5 but the share of the class: with 5 % late parcels guessing gives 0.05. In our program the same model has a ROC AUC of about 0.83 and an average precision of about 0.5. Both are correct. The first says that the order is good, the second what you can expect when you act on the warnings. And if the share changes, precision changes too, although the model has stayed the same."],
      c: ["warn","With rare classes a small false positive rate means many false alarms. Look at precision, not only at the ROC curve."], bad: ["curve"], o: {"mem":{"l":"When it is rare","c":["recall 90 %, false alarms 5 %, but only 0.1 % are late","90 real against 5,000 false per 100,000","2 % of the warnings are right"],"hl":[2]}},
      f: [["curve","mem","bad","90 real against 5,000 false per 100,000"]], note: "average_precision_score(y, scores)   # guessing = share of the class", m: ["recall 90 %, false alarms 5 %, but only 0.1 % are late","90 real against 5,000 false per 100,000","2 % of the warnings are right"] },
    { tag: "THEORY", n: "Honest percentages", h: "Does 70 % mean 70 %?", 
      p: ["Take all the parcels for which the model said about 0.7. If 70 % of them are really late, the model is **calibrated**. That is needed whenever you calculate with the number: expected costs, a limit from costs, or a sentence such as “31 % risk” on the screen. Many models are not honest. Naive Bayes counts related clues twice and exaggerates: in our program it says 0.96 on average for its surest cases, but only 0.77 of them are true. Forests tend to avoid 0 and 1, boosting often goes too far out.",
          "You see it in a **reliability diagram**: sort the predictions into ten bins and compare what was said with what happened. A single number for it is the **Brier score**, the mean squared distance between probability and result; smaller is better. The remedy is `CalibratedClassifierCV`, which learns a correction on held-back data, with `sigmoid` for little and `isotonic` for much data. Afterwards the sure cases in our program say 0.97, and 0.94 are true. The order hardly changes, so the ROC AUC stays the same."],
      c: ["key","Calibrated means: of all cases with “70 %”, 70 % happen. ROC AUC does not notice when this is wrong."], on: ["model"], o: {"mem":{"l":"Honest percentages","c":["naive Bayes says 0.96 on average","count what really happened","0.77; after calibration 0.97 against 0.94"],"hl":[2]}},
      f: [["model","mem","good","count what really happened"]], note: "CalibratedClassifierCV(model, method=\"isotonic\", cv=5)", m: ["naive Bayes says 0.96 on average","count what really happened","0.77; after calibration 0.97 against 0.94"] },
    { tag: "PROBLEM", n: "class_weight", h: "What do weights and resampling do to the percentages?", 
      p: ["For rare classes you often read this advice: `class_weight=\"balanced\"`, or throw away cases of the frequent class, or create artificial ones with SMOTE. The model then warns more often, and recall at 0.5 rises. It looks like progress. But you have told the model that lateness is as frequent as punctuality, and it believes you. Its probabilities are now far too high: it says 60 % where 10 % is true. Whoever multiplies them by euros gets nonsense, and the calibration is lost.",
          "In most cases the same effect comes for free by **moving the limit**, with honest probabilities. For a logistic regression both ways lead to almost the same decisions. So first train on the data as they are, then choose the limit by the costs. Weights are useful when an algorithm would otherwise not learn the rare class at all, or when throwing away harmless cases makes training affordable. Then calibrate afterwards with data in their natural proportion. And resample only the training part, never the data on which you measure."],
      c: ["warn","Balancing distorts the probabilities. Try the limit first; and never balance the data on which you measure."], bad: ["model"], o: {"mem":{"l":"class_weight","c":["class_weight=\"balanced\"","the rare class counts as much as the frequent one","says 60 % where 10 % is true"],"hl":[2]}},
      f: [["model","mem","bad","the rare class counts as much as the frequent one"]], note: "first: threshold   ·   then perhaps: class_weight + calibration", m: ["class_weight=\"balanced\"","the rare class counts as much as the frequent one","says 60 % where 10 % is true"] },
    { tag: "CONCEPT", n: "Cross-validation", h: "How do you get more out of few rows?", 
      p: ["One split is a dice roll. If three difficult parcels happen to be in the test part, the number is bad. **Cross-validation** cuts the data into five parts and trains five times; each time another part is used for measuring. So every row is tested exactly once, and you get five numbers. `StratifiedKFold` keeps the share of the classes in each part the same, which is important when a class is rare, and it is what `cross_val_score` uses for classifiers. For time and groups there are the variants from the first lesson.",
          "Five or ten folds are usual. More folds mean more training data per round, but also more time. `RepeatedStratifiedKFold` repeats the whole thing with other shuffles. Say what is being judged, too: cross-validation judges the **recipe**, preparation and algorithm and settings, not one finished model. The five models are thrown away afterwards, and the final one is trained on all the training data. If you use the same folds for searching settings and for reporting, the number is again a little too good. For small data there is nested cross-validation."],
      c: ["key","Cross-validation judges the recipe on every row once. The final model is trained on everything afterwards."], on: ["folds"], o: {"mem":{"l":"Cross-validation","c":["5 folds","train on 4 parts, measure on the fifth, five times","5 numbers, their mean and their spread"],"hl":[2]}},
      f: [["folds","mem","good","train on 4 parts, measure on the fifth, five times"]], note: "cross_val_score(pipe, X, y, cv=5, scoring=\"average_precision\")", m: ["5 folds","train on 4 parts, measure on the fifth, five times","5 numbers, their mean and their spread"] },
    { tag: "PROBLEM", n: "Is B better than A?", h: "Is 0.81 more than 0.80?", 
      p: ["Look at the spread, not only at the mean. In our program the same model is measured in 20 folds, and between the best and the worst one there are more than 30 points of average precision. The reason is that in each fold only a few rare cases decide. If model B has 0.81 and model A 0.80, that says nothing as long as single folds jump like this. Compare on the **same folds**, and look at the differences fold by fold: is B better in 19 of 20, or in 11 of 20?",
          "A real confidence interval is not easy to get from the folds, because their training data overlap, so the numbers are not independent. On a large test set there is a simple way, the **bootstrap**: draw as many rows as there are, with replacement, calculate the metric, a thousand times, and take the middle 95 % of the results. And ask whether the difference matters. A gain of one point that costs ten times the memory and a new dependency is not a gain. If the models are equally good, take the simpler one."],
      c: ["warn","A difference smaller than the spread between the folds is not a result."], bad: ["folds"], o: {"mem":{"l":"Is B better than A?","c":["A 0.80, B 0.81, folds between 0.65 and 0.95","compare fold by fold","B better in 11 of 20: chance"],"hl":[2]}},
      f: [["folds","mem","bad","compare fold by fold"]], note: "rng.choice(n, n)  →  metric  ·  1,000 times  →  2.5 % and 97.5 %", m: ["A 0.80, B 0.81, folds between 0.65 and 0.95","compare fold by fold","B better in 11 of 20: chance"] },
    { tag: "CONCEPT", n: "Numbers instead of classes", h: "How do you judge a forecast in hours?", 
      p: ["If the target is a number, there is no right and wrong, only near and far. The **mean absolute error**, MAE, says by how many hours you are off on average; everybody understands it. The **root mean squared error**, RMSE, is in hours as well, but large mistakes weigh more: errors of 1, 1, 1 and 9 give an MAE of 3 and an RMSE of 4.6. Take it if a single large mistake is really worse than many small ones. The percentage error, MAPE, breaks down when the true value is near 0.",
          "**R²** compares with a baseline: 0 is as good as always saying the mean, 1 is perfect, and it may be negative. The baseline is thus built in, but nobody can say what 0.63 means in hours. Often one number is not enough for the customer, and a **range** is better: “between 14 and 17 o’clock”. For that you train for quantiles, for example `loss=\"quantile\"` for 10 % and 90 %, and then check by counting whether 80 % of the parcels really arrive within the range."],
      c: ["key","MAE in the unit of the target, RMSE if large mistakes are worse, R² against the mean. For customers often a range."], on: ["matrix"], o: {"mem":{"l":"Numbers instead of classes","c":["errors 1, 1, 1 and 9 hours","mean / root of the mean square","MAE 3.0, RMSE 4.6"],"hl":[2]}},
      f: [["matrix","mem","good","mean / root of the mean square"]], note: "mean_absolute_error(y, p)  ·  root_mean_squared_error(y, p)  ·  r2_score(y, p)", m: ["errors 1, 1, 1 and 9 hours","mean / root of the mean square","MAE 3.0, RMSE 4.6"] },
    { tag: "CASE", n: "The report", h: "What do you show the others?", 
      p: ["Nobody in the meeting can use “ROC AUC 0.875”. Show what happens on an ordinary day instead: “Of 3,000 parcels, 90 are late. With the limit 0.12 we send 210 messages, 65 of them rightly, and we miss 25 late parcels. That costs 460 euros a day, against 900 without the model.” Put two or three limits side by side, so that others can choose. The table with counts leads to a decision, the curve does not. Beside it stand the baseline and the spread, so that nobody expects the third digit to come true.",
          "Then look **into the groups**: cities, shops, new customers. A model may be good on average and useless for the islands, because they are rare in the training data. If the groups are people, that is also a question of fairness and sometimes of law. And write down what the test data were: which weeks, how many rows, how many late ones. After the launch the same numbers are measured on live data, as soon as the truth is known. If they are clearly worse, the split was not like production."],
      c: ["key","Show counts per day at two or three limits, with the baseline, the spread and the weak groups."], on: ["limit"], o: {"mem":{"l":"The report","c":["3,000 parcels, 90 late, limit 0.12","210 messages, 65 rightly","210 + 25 · 10 = 460 € instead of 900 €"],"hl":[2]}},
      f: [["limit","mem","good","210 messages, 65 rightly"]], note: "for city, part in df.groupby(\"city\"): recall_score(part.late, part.warned)", m: ["3,000 parcels, 90 late, limit 0.12","210 messages, 65 rightly","210 + 25 · 10 = 460 € instead of 900 €"] },
    { tag: "RECAP", n: "The rules", h: "What do you take along?", 
      p: ["Count the four fields first. Precision judges the warnings, recall the late parcels, and moving the limit exchanges one for the other. The limit follows from the costs, not from a habit. ROC AUC judges the order over all limits; when the class is rare, average precision is the more honest number. If you calculate with percentages, check the calibration, and be careful with balancing. Cross-validation gives several numbers, and their spread tells you which differences you may believe.",
          "The favourite interview question here: “When would you prefer recall to precision?” Do not answer with a definition but with prices: what does a false alarm cost, what does a missed case cost, and what happens afterwards to the warned ones? If a second check follows, false alarms are cheap, and you want recall. If each alarm locks a customer’s account, you want precision. The parcel model costs 460 euros instead of 900 now. Can another algorithm do better? The next lesson is about trees."],
      c: ["key","Count, set the limit by costs, check the percentages, mind the spread."], on: ["curve"], o: {"mem":{"l":"The rules","c":["“How good is the model?”","counts at a limit, against the baseline, with a spread","an answer with which people can decide"],"hl":[2]}},
      f: [["curve","mem","good","counts at a limit, against the baseline, with a spread"]], note: "TP FP FN TN → precision, recall → limit by costs → calibration → spread", m: ["“How good is the model?”","counts at a limit, against the baseline, with a spread","an answer with which people can decide"],
      table: [["question","number"],["are the warnings right?","precision"],["are the cases found?","recall"],["is the order right?","ROC AUC, for rare classes average precision"],["are the percentages honest?","Brier score, reliability diagram"]] },
  ],
  code: { title: 'PYTHON', name: "counting.py", src: `from itertools import product

late = [1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0]
score = [.95, .80, .60, .30, .70, .40, .35, .25, .20, .15, .10, .05]     # what the model says

def confusion(threshold):
    warned = [s >= threshold for s in score]
    tp = sum(w and y for w, y in zip(warned, late)); fp = sum(w and not y for w, y in zip(warned, late))
    return tp, fp, sum(late) - tp, len(late) - sum(late) - fp            # tp, fp, fn, tn

print("limit  TP FP FN TN  precision recall  F1")
for t in (.9, .5, .3):
    tp, fp, fn, tn = confusion(t)
    p, r = tp / (tp + fp), tp / (tp + fn)
    print(f" {t}    {tp}  {fp}  {fn}  {tn}     {p:.2f}     {r:.2f}  {2 * p * r / (p + r):.2f}")

pairs = list(product([s for s, y in zip(score, late) if y], [s for s, y in zip(score, late) if not y]))
auc = sum((a > b) + 0.5 * (a == b) for a, b in pairs) / len(pairs)
print(f"ROC AUC: {sum(a > b for a, b in pairs)} of {len(pairs)} pairs in the right order = {auc:.3f}")

found, total = 0, 0.0
for rank, (s, y) in enumerate(sorted(zip(score, late), reverse=True), 1):
    if y: found += 1; total += found / rank                              # precision at each hit
print(f"average precision: {total / sum(late):.3f}, guessing would give {sum(late) / len(late):.2f}")

def of_warnings(rate, recall=.9, false_alarm=.05):
    return recall * rate / (recall * rate + false_alarm * (1 - rate))
for rate in (.3, .05, .001): print(f"{rate:6.1%} late: {of_warnings(rate):4.0%} of the warnings are right")`, out: `limit  TP FP FN TN  precision recall  F1
 0.9    1  0  3  8     1.00     0.25  0.40
 0.5    3  1  1  7     0.75     0.75  0.75
 0.3    4  3  0  5     0.57     1.00  0.73
ROC AUC: 28 of 32 pairs in the right order = 0.875
average precision: 0.830, guessing would give 0.33
 30.0% late:  89% of the warnings are right
  5.0% late:  49% of the warnings are right
  0.1% late:   2% of the warnings are right
` },
  codes: [{ title: 'PYTHON', name: "threshold.py", lib: "scikit-learn 1.6", src: `import numpy as np
from sklearn.datasets import make_classification
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import average_precision_score, make_scorer, recall_score, roc_auc_score
from sklearn.model_selection import RepeatedStratifiedKFold, TunedThresholdClassifierCV, cross_val_score, train_test_split

X, y = make_classification(12_000, 10, n_informative=4, weights=[0.95], flip_y=0.01, class_sep=1.0, random_state=2)
X_train, X_test, y_train, y_test = train_test_split(X, y, stratify=y, test_size=0.5, random_state=0)

def gain(y, warned): return -np.where(warned == 1, 1, 10 * y).mean()     # euros per parcel, more is better
plain = LogisticRegression().fit(X_train, y_train)
tuned = TunedThresholdClassifierCV(LogisticRegression(), scoring=make_scorer(gain), cv=5).fit(X_train, y_train)
print("limit chosen, far below 0.5:", bool(0.03 < tuned.best_threshold_ < 0.3))
a, b = plain.predict(X_test), tuned.predict(X_test)
print("recall at 0.5 and tuned:", f"{recall_score(y_test, a):.1f} {recall_score(y_test, b):.1f}")
print("cost: tuned < 0.5 < never warn:", bool(-gain(y_test, b) < -gain(y_test, a) < 10 * y_test.mean()))

s = plain.predict_proba(X_test)[:, 1]
print("ROC AUC looks better than average precision:", bool(roc_auc_score(y_test, s) > average_precision_score(y_test, s) + 0.2))
folds = cross_val_score(plain, X_train, y_train, scoring="average_precision",
                        cv=RepeatedStratifiedKFold(n_splits=5, n_repeats=4, random_state=0))
print(len(folds), "results; best and worst fold differ by more than 0.1:", bool(np.ptp(folds) > 0.1))`, out: `limit chosen, far below 0.5: True
recall at 0.5 and tuned: 0.3 0.6
cost: tuned < 0.5 < never warn: True
ROC AUC looks better than average precision: True
20 results; best and worst fold differ by more than 0.1: True
` }, { title: 'PYTHON', name: "calibration.py", lib: "scikit-learn 1.6", src: `import numpy as np
from sklearn.calibration import CalibratedClassifierCV
from sklearn.datasets import make_classification
from sklearn.metrics import brier_score_loss, roc_auc_score
from sklearn.model_selection import train_test_split
from sklearn.naive_bayes import GaussianNB

# Several columns say almost the same: naive Bayes counts the evidence twice and becomes too sure
X, y = make_classification(20_000, 20, n_informative=3, n_redundant=12, random_state=4)
X_train, X_test, y_train, y_test = train_test_split(X, y, random_state=0)
raw = GaussianNB().fit(X_train, y_train)
fixed = CalibratedClassifierCV(GaussianNB(), method="isotonic", cv=5).fit(X_train, y_train)

for name, model in ("raw", raw), ("calibrated", fixed):
    s = model.predict_proba(X_test)[:, 1]
    sure = s > 0.9
    print(f"{name:10} of the rows above 0.9: says {s[sure].mean():.2f}, true {y_test[sure].mean():.2f}")
a, b = raw.predict_proba(X_test)[:, 1], fixed.predict_proba(X_test)[:, 1]
print("Brier score clearly better:", bool(brier_score_loss(y_test, b) < brier_score_loss(y_test, a) - 0.01))
print("the order is almost the same:", bool(abs(roc_auc_score(y_test, a) - roc_auc_score(y_test, b)) < 0.02))`, out: `raw        of the rows above 0.9: says 0.96, true 0.77
calibrated of the rows above 0.9: says 0.97, true 0.94
Brier score clearly better: True
the order is almost the same: True
` }],
  quiz: [["Of 100 warnings 80 were right, and 40 late parcels were missed. What is the recall?",["0.80","80 / 120 = 0.67","80 / 140 = 0.57"],1,"Late were 80 + 40 = 120. The 20 false alarms belong to precision."],["You halve all the scores of a model. What happens to the ROC AUC?",["It is halved","It becomes 0.5","Nothing"],2,"It depends only on the order. Calibration and the choice of the limit do change."],["Fraud is 0.1 % of all cases. Which number do you look at?",["Average precision and precision at your limit","Accuracy","Only the ROC AUC"],0,"With so many harmless cases a small false positive rate already means thousands of false alarms."]],
  cheat: ["TP warned and late · FP needless warning · FN missed · TN rightly silent.","Precision = TP / (TP + FP). Recall = TP / (TP + FN). F1 = 2PR / (P + R).","Limit: warn if p · cost(missed) > cost(warning). `TunedThresholdClassifierCV`.","ROC AUC: share of pairs in the right order. 0.5 = guessing.","Rare class: `average_precision_score`; guessing = share of the class.","Calibration: Brier score, `CalibratedClassifierCV`. Balancing distorts percentages.","`cross_val_score(pipe, X, y, cv=5, scoring=…)`: look at the spread too.","Numbers: MAE (understandable), RMSE (large errors), R² (against the mean)."],
}),
/* == end model-evaluation == */
/* == trees-boosting == */
'trees-boosting': lesson({
  min: 40,
  learn: ["Say how a decision tree finds its questions","Explain why a single tree is unstable and what a forest does about it","Build gradient boosting from residuals and small trees","Tune the few settings that matter, with early stopping","Choose between linear model, forest, boosting and neural network for tables","Explain a model with permutation importance and SHAP, and name the traps"],
  met: ["Input", "Operation", "Result"],
  boxes: [["rows","The table","db","km, rain, hour"],["tree","One tree","graph","questions"],["forest","Many trees","layers","average"],["boost","Boosting","bolt","one after the other"],["why","Explaining","eye","which column counts?"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "Together", h: "Why is the straight line not enough?", 
      p: ["The logistic regression of the parcel model adds up: so much for each kilometre, so much for rain. But the drivers tell another story. Rain does not matter on short tours. Above 500 kilometres there is a problem only if the parcel leaves after 14 o’clock, because then the driver has to sleep on the way. These are not sums but **conditions**: “if far *and* late in the day”. A linear model has one weight for the distance, always the same, and it cannot express such a thing unless you invent a column for each combination.",
          "A **decision tree** can. It asks one question after the other, as a person would: more than 500 km? After 14 o’clock? Then probably late. Trees in large numbers are the strongest standard method for tables today. Random forests and gradient boosting with XGBoost, LightGBM or CatBoost win on tabular data again and again, need little preparation and train in seconds or minutes. This lesson builds both ideas by hand, in a few lines, so that you know what the settings mean."],
      c: ["key","Linear models add up. Trees ask questions one after the other, and so they find “if … and …” by themselves."], on: ["rows"], o: {"mem":{"l":"Together","c":["far AND after 14:00 → late","one weight per column","the line misses it, a tree finds it"],"hl":[2]}},
      f: [["rows","mem","good","one weight per column"]], note: "if km > 500 and hour > 14: late", m: ["far AND after 14:00 → late","one weight per column","the line misses it, a tree finds it"] },
    { tag: "CONCEPT", n: "One question", h: "How does the tree find its questions?", 
      p: ["By trying. Take a column, for example `km`, and a limit, for example 180. The question “km <= 180?” divides the parcels into two groups. A good question makes groups that are as **pure** as possible: here almost only punctual ones, there almost only late ones. The impurity is measured by a number such as the **Gini index**: with a share p of late parcels it is `2p(1 − p)`, so 0 if all are alike and 0.5 for half and half. The tree tries all columns with all limits and takes the question after which the weighted impurity is lowest.",
          "Then the same begins again in each of the two groups, and so on. At the end stand the **leaves**. In a leaf the prediction is simply the average of the answers there: 7 of 10 late, so 70 %. In our twelve parcels the first question is “km <= 180?”, and all on that side are punctual. The method is greedy: it takes the best question now and never comes back. That is quick, and mostly good enough, but it does not guarantee the best tree."],
      c: ["key","Try every column with every limit, take the question that makes the purest groups, repeat in each group."], on: ["tree"], o: {"mem":{"l":"One question","c":["12 parcels, half of them late: Gini 0.50","best question: km <= 180?","left side pure: 0 % late"],"hl":[2]}},
      f: [["tree","mem","good","best question: km <= 180?"]], note: "gini = 2 · p · (1 − p)", m: ["12 parcels, half of them late: Gini 0.50","best question: km <= 180?","left side pure: 0 % late"] },
    { tag: "THEORY", n: "No limit", h: "What are the properties of a tree?", 
      p: ["Some follow directly from the questions. Only the **order** of the values counts, so scaling, logarithms and outliers do not matter: 5,000 kg is simply “more than 30”. Useless columns are hardly asked. Combinations are found without your help. You can print a small tree and discuss it with the drivers. And missing values can be handled by learning for each question to which side they go; the scikit-learn trees and forests do that, and the boosting libraries do too.",
          "Two weaknesses follow as well. A tree predicts **steps**, never a slope: for 9,000 kilometres it says the same as for the largest value it has seen, since it cannot continue a trend. For growing sales figures that is a problem; there you predict the change instead of the value. And a smooth diagonal boundary has to be approached by a staircase of many questions. If you know something, tell the model: with `monotonic_cst` in scikit-learn you demand that more kilometres never lower the risk."],
      c: ["key","No scaling, no fear of outliers, combinations for free. But only steps, and nothing beyond the known range."], on: ["tree"], o: {"mem":{"l":"No limit","c":["longest known tour 760 km","ask for 9,000 km","the same answer as for 760 km"],"hl":[2]}},
      f: [["tree","mem","good","ask for 9,000 km"]], note: "HistGradientBoostingClassifier(monotonic_cst={\"km\": 1})", m: ["longest known tour 760 km","ask for 9,000 km","the same answer as for 760 km"] },
    { tag: "PROBLEM", n: "By heart again", h: "What does a full tree learn?", 
      p: ["Let the tree ask until every leaf is pure, and it has 100 % on the training data, always: in the end each parcel has a leaf of its own. In our experiment with 12,000 parcels exactly this happens, training accuracy 1.0. On new parcels it is the worst of all models. Its average precision is 0.27; the simple straight line has 0.43, and guessing 0.17. The tree has learned every accident by heart. This is the default in scikit-learn: `DecisionTreeClassifier()` without settings grows until nothing is left to ask.",
          "You can prune it: `max_depth`, at least 20 rows per leaf with `min_samples_leaf`, or `ccp_alpha`, which cuts branches that bring too little. That helps, but one problem stays. A single tree is **unstable**: remove a few parcels, and the first question changes, and with it everything below. Two trees from almost the same data may look completely different. That is annoying if you want to explain them. But it is also the key to the next step, for errors that go in different directions cancel each other out."],
      c: ["warn","A tree without limits learns every row by heart, and that is the default setting."], bad: ["tree"], o: {"mem":{"l":"By heart again","c":["DecisionTreeClassifier() on 9,000 parcels","training accuracy","1.0, and on new ones worse than a straight line"],"hl":[2]}},
      f: [["tree","mem","bad","training accuracy"]], note: "DecisionTreeClassifier(max_depth=4, min_samples_leaf=20)", m: ["DecisionTreeClassifier() on 9,000 parcels","training accuracy","1.0, and on new ones worse than a straight line"] },
    { tag: "SOLUTION", n: "The forest", h: "Why are 300 bad trees good together?", 
      p: ["Ask one person for the weight of an ox, and the answer is off. Ask three hundred and take the average, and it is close, **provided they do not copy from each other**. A **random forest** makes its trees different in two ways. Each tree gets its own sample of the rows, drawn with replacement, a *bootstrap*. And at each question it may only look at a random part of the columns, for classification usually the square root of their number. So not all trees begin with the same strongest column. Then the forest averages the probabilities.",
          "Each tree still learns by heart, but each one something else, and the average removes the chance. More trees never harm; from some hundred on they just cost time and memory. The trees do not need each other, so they can be trained at the same time, `n_jobs=-1`. And there is a test for free: about 37 % of the rows are missing from the sample of a tree. With `oob_score=True` each row is judged by the trees that have not seen it. A forest is good without any tuning, which makes it the best second baseline."],
      c: ["key","Many different trees, averaged. Different through random rows and random columns."], on: ["forest"], o: {"mem":{"l":"The forest","c":["50 trees, each from its own sample","average of the probabilities","average precision 0.27 → 0.49"],"hl":[2]}},
      f: [["forest","mem","good","average of the probabilities"]], note: "RandomForestClassifier(300, min_samples_leaf=5, n_jobs=-1, oob_score=True)", m: ["50 trees, each from its own sample","average of the probabilities","average precision 0.27 → 0.49"] },
    { tag: "THEORY", n: "Learning from errors", h: "How does gradient boosting work?", 
      p: ["A forest asks many experts at the same time. **Boosting** lets them work one after the other, and each one repairs what is left. Take hours until arrival. The first answer is the average, 13 hours for everybody. Then you calculate for each parcel how wrong that is: the **residual**, +6 or −4. The next tree is not trained on the hours but on these errors. Its answer is added, not fully but multiplied by a **learning rate**, for example 0.3. New residuals, next tree. In our program each tree has only a single question.",
          "The error falls from 49 for the average to 28 after one tree, 7 after five, and 4 after thirty. The noise in the data has the variance 4, so nothing better is possible. The word *gradient* explains the general case: instead of the plain difference you take the derivative of the loss, that is, the direction in which the prediction should move. For yes or no the derivative of the log loss is again “truth minus probability”. So the same method works for classes, for ranking and for quantiles; only the loss changes."],
      c: ["key","Each new small tree learns the errors of all before it, and only a part of its answer is added."], on: ["boost"], o: {"mem":{"l":"Learning from errors","c":["true 19 h, predicted 13 h","next tree learns +6, learning rate 0.3","13 + 0.3 · 6 = 14.8 h"],"hl":[2]}},
      f: [["boost","mem","good","next tree learns +6, learning rate 0.3"]], note: "prediction += learning_rate * tree(residuals)", m: ["true 19 h, predicted 13 h","next tree learns +6, learning rate 0.3","13 + 0.3 · 6 = 14.8 h"] },
    { tag: "PROBLEM", n: "Too many trees", h: "When do you stop?", 
      p: ["More trees never harm a forest. They do harm boosting. After thirty trees our example has learned what there is, and from then on the trees learn the noise. The training error goes on falling, 4.1, 3.7, and so on, and the validation error rises from 4.3 to 4.4 and further. With deeper trees this happens faster and worse. The number of trees is therefore the most important setting, and you do not have to guess it: hold back a validation part and stop when it has not improved for ten rounds. This is **early stopping**.",
          "In scikit-learn it is `early_stopping=True`, in XGBoost and LightGBM you pass a validation set and `early_stopping_rounds`. The number belongs together with the **learning rate**: with half the rate you need about twice as many trees, and the result is often a little better. So set the rate to 0.05, allow a thousand trees and let the validation decide. One trap: a random validation part inside a time problem stops too late. Then cut the validation part yourself, by time."],
      c: ["warn","Boosting overfits with too many trees. Early stopping on a validation part finds the number."], bad: ["boost"], o: {"mem":{"l":"Too many trees","c":["30 trees: validation 4.3","300 trees: training 3.7","validation 4.4, more trees only learn noise"],"hl":[2]}},
      f: [["boost","mem","bad","300 trees: training 3.7"]], note: "HistGradientBoostingClassifier(learning_rate=0.05, max_iter=1000, early_stopping=True)", m: ["30 trees: validation 4.3","300 trees: training 3.7","validation 4.4, more trees only learn noise"] },
    { tag: "CONCEPT", n: "The libraries", h: "Which one do you take?", 
      p: ["All follow the same idea. **HistGradientBoosting** is in scikit-learn already, needs no further package and is quick with hundreds of thousands of rows. Its trick, *Hist*, is common to all today: the values are sorted into at most 255 bins, so only 255 limits have to be tried instead of a million. **XGBoost** is the classic, with many losses and GPU support. **LightGBM** always splits the leaf that gains most, and it is very fast on large data. **CatBoost** is strong with many categories and good with its default settings.",
          "The differences in quality are mostly small, smaller than those between good and bad features. Begin with what is installed. Categories: HistGradientBoosting takes pandas categories with `categorical_features=\"from_dtype\"`, the default since version 1.6; LightGBM and CatBoost know them directly, and so does XGBoost with `enable_categorical`. All three are packages with compiled parts of some dozens of megabytes, which counts in a small container. For serving they can all be exported to ONNX or to a format of their own."],
      c: ["key","Start with HistGradientBoosting. XGBoost, LightGBM and CatBoost when you need their speed, losses or GPU."], on: ["boost"], o: {"mem":{"l":"The libraries","c":["1,000,000 different values","sorted into 255 bins","255 limits to try per column"],"hl":[2]}},
      f: [["boost","mem","good","sorted into 255 bins"]], note: "xgb.XGBClassifier(n_estimators=1000, learning_rate=0.05, early_stopping_rounds=20)", m: ["1,000,000 different values","sorted into 255 bins","255 limits to try per column"],
      table: [["library","strength"],["HistGradientBoosting","in scikit-learn, no extra package"],["XGBoost","many losses, GPU, widely used"],["LightGBM","very large data"],["CatBoost","categories, good defaults"]] },
    { tag: "CONCEPT", n: "Tuning", h: "Which settings are worth the time?", 
      p: ["Few. For a **forest**: `min_samples_leaf` between 1 and 50, perhaps `max_features`. The number of trees is as large as time allows. For **boosting**, in this order: number of trees by early stopping; the size of the trees, `max_leaf_nodes` 15 to 127 or `max_depth` 3 to 8; rows per leaf, `min_samples_leaf`; then regularisation and random parts of rows and columns. The learning rate you fix at 0.05 and lower it at the very end. Small trees find simple effects, large ones combinations of many columns.",
          "Search with **random combinations** instead of a grid: `RandomizedSearchCV` with 30 attempts, for rates and penalties from a logarithmic range. Optuna does it more cleverly and looks more closely where it was good. Expect one to three per cent improvement over sensible defaults, not miracles. If a search brings a lot, there was usually something wrong before. An hour spent on a new column, such as “parcels in the depot right now”, is nearly always worth more than an hour spent on settings."],
      c: ["key","Trees by early stopping, then their size, then rows per leaf. Random search, and do not expect miracles."], on: ["boost"], o: {"mem":{"l":"Tuning","c":["30 random combinations, 5 folds","150 fits","a few per cent better than sensible defaults"],"hl":[2]}},
      f: [["boost","mem","good","150 fits"]], note: "{\"max_leaf_nodes\": [15, 31, 63, 127], \"min_samples_leaf\": randint(5, 100)}", m: ["30 random combinations, 5 folds","150 fits","a few per cent better than sensible defaults"] },
    { tag: "CONCEPT", n: "Which column counts?", h: "How do you look into 300 trees?", 
      p: ["One tree can be read, three hundred cannot. `feature_importances_` sounds like the answer: how much has each column lowered the impurity? But it is calculated on the **training data** and prefers columns with many different values, since they offer many limits to try. We gave our forest the parcel number, a completely meaningless column. It gets 16 % of the importance, nearly as much as rain. Whoever shows this table to the management explains nonsense.",
          "**Permutation importance** asks better: shuffle one column in the *test* data and see how much worse the model gets. For the parcel number: not at all. For distance, rain and hour: clearly. It works for any model, not just for trees. For a single case there are **SHAP values**: they divide the difference between this prediction and the average among the columns, for example rain +12 %, distance +20 %, weekday −3 %. For trees they can be computed quickly and exactly. That gives the sentence that support can tell a customer."],
      c: ["key","Do not trust the built-in importance. Shuffle on test data for the whole model, SHAP for a single case."], on: ["why"], o: {"mem":{"l":"Which column counts?","c":["a meaningless parcel number","importance by impurity: 16 %","by shuffling test data: 0"],"hl":[2]}},
      f: [["why","mem","good","importance by impurity: 16 %"]], note: "permutation_importance(model, X_test, y_test, scoring=\"average_precision\")", m: ["a meaningless parcel number","importance by impurity: 16 %","by shuffling test data: 0"] },
    { tag: "PROBLEM", n: "Explained is not caused", h: "What do these numbers not say?", 
      p: ["Two columns that say almost the same, distance in kilometres and duration in hours, share the importance. If you shuffle one, the model uses the other, and both look unimportant. So group related columns and shuffle them together. And shuffling creates impossible cases, a tour of 700 kilometres in ten minutes, about which the model has never learned anything. Look at the correlations first, and drop one of two twins: the model becomes smaller, and the explanation clearer.",
          "The more important limit: all these numbers describe **the model, not the world**. “Express parcels are more often on time” may be true because they get another van, and not because of the label. If you now stick the label on all parcels, nothing changes. An explanation tells you what the model looks at. That is excellent for finding leakage: if `complaint` stands on top, you know at once. For the question “what happens if we change something?” you need an experiment with two groups."],
      c: ["warn","Importance says what the model uses, not what would happen if you changed it."], bad: ["why"], o: {"mem":{"l":"Explained is not caused","c":["km and hours, nearly the same","shuffle one of them","the other steps in, both seem unimportant"],"hl":[2]}},
      f: [["why","mem","bad","shuffle one of them"]], note: "km ↔ duration_h: correlation 0.98 → keep one", m: ["km and hours, nearly the same","shuffle one of them","the other steps in, both seem unimportant"] },
    { tag: "CASE", n: "Which model for parcels?", h: "How did the comparison end?", 
      p: ["All on the same 12,000 parcels, with average precision on 3,000 held-back ones; guessing would give 0.17. One full tree: 0.27. The straight line: 0.43. The forest with 50 trees and boosting, stopped by itself long before the thousandth tree: both about 0.49. So the two groups of trees win clearly against the line, because the lateness depends on combinations. Between forest and boosting there is no real difference here. On such a small table that is common, and the choice depends on other things.",
          "What else counts? The forest with its deep trees takes many megabytes and several milliseconds per answer, boosting with small trees a fraction of that. The line needs microseconds and can be explained to a judge. A neural network rarely wins on a table of this size, but it does with pictures, text and sound. So the order for a table is: baseline, linear model, boosting with early stopping, and only then think further. For our parcels boosting it is, and its probabilities are checked for calibration as in the last lesson."],
      c: ["key","For tables: baseline, line, boosting. Compare quality, size, speed and how well it can be explained."], on: ["boost"], o: {"mem":{"l":"Which model for parcels?","c":["guessing 0.17 · one tree 0.27 · line 0.43","forest 0.49","boosting 0.49: small and fast, so it wins"],"hl":[2]}},
      f: [["boost","mem","good","forest 0.49"]], note: "baseline → LogisticRegression → HistGradientBoosting(early_stopping=True)", m: ["guessing 0.17 · one tree 0.27 · line 0.43","forest 0.49","boosting 0.49: small and fast, so it wins"] },
    { tag: "RECAP", n: "The rules", h: "What do you take along?", 
      p: ["A tree looks for the question that makes the purest groups, and repeats that. Alone it learns by heart. A forest averages many trees that are made different by random rows and columns; it is good without tuning, and more trees never harm. Boosting adds small trees, each of which learns the remaining errors; it needs a learning rate and early stopping, because more trees do harm. For explaining, shuffle columns on test data, and use SHAP for single cases.",
          "In interviews the question comes almost certainly: “Random forest or gradient boosting?” Good answer: forests average independent trees and reduce the *variance*, that is, the dependence on chance. Boosting adds dependent trees and reduces the *bias*, that is, what a small model cannot express. The forest is hard to break, boosting is mostly somewhat better and needs care. For pictures and text neither is the right tool. For that we need another kind of model, and it is the subject of the next lesson."],
      c: ["key","Forest: independent trees, averaged, less variance. Boosting: one after the other, less bias, early stopping."], on: ["forest"], o: {"mem":{"l":"The rules","c":["300 trees at the same time","against 300 one after the other","robust against somewhat better with care"],"hl":[2]}},
      f: [["forest","mem","good","against 300 one after the other"]], note: "forest: mean(tree_i(x))   ·   boosting: base + rate · Σ tree_i(x)", m: ["300 trees at the same time","against 300 one after the other","robust against somewhat better with care"],
      table: [["","forest","boosting"],["trees","large, independent","small, one after the other"],["more trees","never harm","overfit"],["tuning","hardly any","rate, size, early stopping"],["training","in parallel","step by step"]] },
  ],
  code: { title: 'PYTHON', name: "tree.py", src: `def gini(answers):
    """0 = all the same, 0.5 = half and half."""
    p = sum(answers) / len(answers)
    return 2 * p * (1 - p)

def best_split(rows, answers):
    best = (gini(answers), None, None)                            # weighted impurity, column, limit
    for column in range(len(rows[0])):
        for limit in sorted({r[column] for r in rows})[:-1]:
            left = [a for r, a in zip(rows, answers) if r[column] <= limit]
            right = [a for r, a in zip(rows, answers) if r[column] > limit]
            impurity = (len(left) * gini(left) + len(right) * gini(right)) / len(rows)
            if impurity < best[0] - 1e-12: best = (impurity, column, limit)
    return best

def grow(rows, answers, depth=2, min_leaf=1):
    impurity, column, limit = best_split(rows, answers)
    if depth == 0 or column is None or len(rows) < 2 * min_leaf: return sum(answers) / len(answers)
    parts = [[(r, a) for r, a in zip(rows, answers) if (r[column] <= limit) == side] for side in (True, False)]
    return column, limit, *(grow([r for r, _ in p], [a for _, a in p], depth - 1, min_leaf) for p in parts)

def predict(tree, row):
    while isinstance(tree, tuple): tree = tree[2] if row[tree[0]] <= tree[1] else tree[3]
    return tree

def show(tree, names, indent="", label=""):
    if not isinstance(tree, tuple): return print(f"{indent}{label}{tree:.0%} late")
    column, limit, left, right = tree
    print(f"{indent}{label}{names[column]} <= {limit}?")
    show(left, names, indent + "    ", "yes: "); show(right, names, indent + "    ", "no:  ")

#       km, rain
rows = [(40, 0), (90, 1), (150, 0), (180, 1), (260, 1), (300, 0), (420, 1), (480, 0), (560, 0), (610, 1), (700, 0), (760, 1)]
late = [0, 0, 0, 0, 1, 0, 1, 0, 1, 1, 1, 1]
print(f"impurity before: {gini(late):.2f}, best first question: {best_split(rows, late)[1:]}")
tree = grow(rows, late, depth=3)
show(tree, ["km", "rain"])
print("350 km, rain:", predict(tree, (350, 1)), "  350 km, dry:", predict(tree, (350, 0)))
print("9000 km:", predict(tree, (9000, 0)), "(a tree never goes beyond what it has seen)")`, out: `impurity before: 0.50, best first question: (0, 180)
km <= 180?
    yes: 0% late
    no:  km <= 480?
        yes: rain <= 0?
            yes: 0% late
            no:  100% late
        no:  100% late
350 km, rain: 1.0   350 km, dry: 0.0
9000 km: 1.0 (a tree never goes beyond what it has seen)
` },
  codes: [{ title: 'PYTHON', name: "boosting.py", src: `import random

def stump(x, target):
    """One question, two mean values: the best split for squared errors."""
    order = sorted(zip(x, target)); n, total = len(order), sum(target)
    best, left = None, 0.0
    for i in range(1, n):
        left += order[i - 1][1]
        if order[i - 1][0] == order[i][0]: continue
        gain = left ** 2 / i + (total - left) ** 2 / (n - i)      # the larger, the smaller the error
        if best is None or gain > best[0]: best = (gain, (order[i - 1][0] + order[i][0]) / 2, left / i, (total - left) / (n - i))
    _, limit, a, b = best
    return lambda v: a if v <= limit else b

def error(y, p): return sum((a - b) ** 2 for a, b in zip(y, p)) / len(y)

rng = random.Random(4)
def hours(km): return 4 + km / 60 + (6 if km > 500 else 0)        # above 500 km the driver has to sleep
x = [rng.uniform(5, 800) for _ in range(300)]; y = [hours(k) + rng.gauss(0, 2) for k in x]
xv = [rng.uniform(5, 800) for _ in range(300)]; yv = [hours(k) + rng.gauss(0, 2) for k in xv]

rate = 0.3
base = sum(y) / len(y)
p, pv, history = [base] * 300, [base] * 300, []
for round_ in range(1, 301):
    tree = stump(x, [a - b for a, b in zip(y, p)])                # learns what is still wrong
    p = [b + rate * tree(k) for b, k in zip(p, x)]
    pv = [b + rate * tree(k) for b, k in zip(pv, xv)]
    history.append((error(y, p), error(yv, pv)))
print("mean only: ", f"{error(yv, [base] * 300):.0f}")
for n in (1, 5, 30, 300): print(f"after {n:3} trees: training {history[n - 1][0]:4.1f}   validation {history[n - 1][1]:4.1f}")
best = min(range(300), key=lambda i: history[i][1]) + 1
print("best round before the end:", best < 250, "  more trees would only help the training error")`, out: `mean only:  49
after   1 trees: training 29.4   validation 27.9
after   5 trees: training  7.8   validation  7.4
after  30 trees: training  4.1   validation  4.3
after 300 trees: training  3.7   validation  4.4
best round before the end: True   more trees would only help the training error
` }, { title: 'PYTHON', name: "forests.py", lib: "scikit-learn 1.6", src: `import os
os.environ["OMP_NUM_THREADS"] = "2"                              # before the import: more threads than cores make it slow
import numpy as np
from sklearn.ensemble import HistGradientBoostingClassifier, RandomForestClassifier
from sklearn.inspection import permutation_importance
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import average_precision_score
from sklearn.model_selection import train_test_split
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.tree import DecisionTreeClassifier

rng = np.random.default_rng(0)
n = 12_000
km, rain, hour, kg = rng.uniform(5, 800, n), rng.random(n) < 0.3, rng.integers(0, 24, n), rng.exponential(5, n)
number = rng.permutation(n)                                       # the parcel number: means nothing
risk = 0.03 + 0.35 * ((km > 500) & (hour > 14)) + 0.35 * (rain & (km > 200)) + 0.2 * ((hour < 5) & (kg > 6))
late = rng.random(n) < risk
names = ["km", "rain", "hour", "kg", "number"]
X = np.column_stack([km, rain, hour, kg, number])
X_train, X_test, y_train, y_test = train_test_split(X, late, stratify=late, random_state=0)

models = {"linear": make_pipeline(StandardScaler(), LogisticRegression()),
          "one full tree": DecisionTreeClassifier(random_state=0),
          "forest": RandomForestClassifier(50, min_samples_leaf=5, n_jobs=2, random_state=0),
          "boosting": HistGradientBoostingClassifier(learning_rate=0.05, max_iter=1000, early_stopping=True, random_state=0)}
score = {}
for name, model in models.items():
    model.fit(X_train, y_train)
    score[name] = average_precision_score(y_test, model.predict_proba(X_test)[:, 1])
print("full tree, training:", models["one full tree"].score(X_train, y_train))
print("forest and boosting beat the line and the single tree:", bool(min(score["forest"], score["boosting"]) > max(score["linear"], score["one full tree"]) + 0.03))
print("boosting stopped by itself, far before 1000 trees:", models["boosting"].n_iter_ < 500)

forest = models["forest"]
inside = dict(zip(names, forest.feature_importances_))
shuffled = permutation_importance(forest, X_test, y_test, scoring="average_precision", n_repeats=2, random_state=0)
outside = dict(zip(names, shuffled.importances_mean))
print("the meaningless number, by impurity: above 5 %?", bool(inside["number"] > 0.05))
print("the same, by shuffling test data:    above 1 %?", bool(outside["number"] > 0.01))
print("most important by shuffling:", sorted(outside, key=outside.get, reverse=True)[:3])`, out: `full tree, training: 1.0
forest and boosting beat the line and the single tree: True
boosting stopped by itself, far before 1000 trees: True
the meaningless number, by impurity: above 5 %? True
the same, by shuffling test data:    above 1 %? False
most important by shuffling: ['km', 'rain', 'hour']
` }],
  quiz: [["Why do the trees of a random forest get random rows and columns?",["To save memory","So that they make different mistakes, which cancel out in the average","So that they become deeper"],1,"300 equal trees would be no better than one."],["Boosting: the training error still falls, the validation error has risen for 20 rounds. What do you do?",["Train on, it will come back","Raise the learning rate","Stop and take the best round"],2,"Early stopping: from here on the trees learn noise."],["The customer number has a high `feature_importances_`. What do you do?",["Check with permutation importance on test data","Keep it, it is important","Scale it"],0,"The built-in number prefers columns with many different values and is calculated on training data."]],
  cheat: ["Tree: question with the lowest weighted impurity, `gini = 2p(1 − p)`, then again in each group.","No scaling needed; no values beyond the known range; `monotonic_cst` for known directions.","A tree without limits: 100 % on training. `max_depth`, `min_samples_leaf`.","Forest: random rows + random columns, average. More trees never harm. `oob_score=True`.","Boosting: `prediction += rate * tree(residuals)`. Early stopping, `learning_rate=0.05`.","Start: `HistGradientBoostingClassifier(early_stopping=True)`; then XGBoost, LightGBM, CatBoost.","Tune: number of trees, their size, rows per leaf. Random search instead of a grid.","Explain: `permutation_importance` on test data, SHAP for one case. It is not a cause."],
}),
/* == end trees-boosting == */
/* == pytorch-basics == */
'pytorch-basics': lesson({
  min: 42,
  learn: ["Read tensors by shape, dtype and device, and use broadcasting safely","Explain autograd as a graph that is walked backwards","Write the training loop and say what each of its lines does","Recognise the silent mistakes: missing zero_grad, eval mode, shapes, softmax twice","Save a model so that it can be loaded safely and elsewhere","Decide when a neural network is worth it, and when to take a finished one"],
  met: ["Input", "Operation", "Result"],
  boxes: [["data","The tensor","grid","shape, dtype, device"],["net","The network","brain","layers with weights"],["loss","The loss","chart","one number: how wrong"],["grad","Autograd","graph","backwards through the graph"],["file","The file","folder","state_dict"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "A photo", h: "What can trees not do?", 
      p: ["The parcel service wants to recognise damaged boxes on the photos from the depot. A photo of 224 by 224 pixels with three colours is a row with 150,528 numbers. A tree would have to ask “is the red value of pixel 81,204 greater than 130?”, and if the box lies two centimetres further to the left, the question is worthless. For tables trees are excellent. For pictures, sound and text you need models that learn for themselves what an edge, a tear or a word is. These are **neural networks**.",
          "The usual tool is **PyTorch**. At its core it is three things: arrays like those of NumPy, called *tensors*, which can also live on a graphics card; *autograd*, which computes the derivative of any calculation; and building blocks for networks. We build the first two by hand here, because then the rest is easy to understand. PyTorch is not installed on this course’s computer. Therefore the NumPy and plain Python programs of this lesson were run, and the PyTorch code beside them is only shown."],
      c: ["key","Tensors, autograd, building blocks. Whoever understands the first two can read any PyTorch code."], on: ["net"], o: {"mem":{"l":"A photo","c":["photo 224 × 224 × 3","as one table row","150,528 columns: too many for a tree"],"hl":[2]}},
      f: [["net","mem","good","as one table row"]], note: "x = torch.zeros(3, 224, 224)   # channels, height, width", m: ["photo 224 × 224 × 3","as one table row","150,528 columns: too many for a tree"] },
    { tag: "CONCEPT", n: "Three questions", h: "What must you know about each tensor?", 
      p: ["Almost every error message of PyTorch is about one of three properties. **shape**: how many numbers in which direction? `(32, 10)` are 32 rows with 10 features each; the batch always stands in front. **dtype**: which kind of number? Weights are `float32`; NumPy delivers `float64` by default, class numbers must be `int64`, and pixels come as `uint8`. **device**: where does it lie? On the `cpu` or on `cuda:0`. Two tensors on different devices cannot be combined. So the first reaction to an error is: print shape, dtype and device of everything involved.",
          "A linear layer is a matrix multiplication and an addition: `x @ W + b`. The rule for `@`: the inner numbers must be equal and disappear, `(32, 10) @ (10, 4)` gives `(32, 4)`. Read shapes aloud like this, and most networks explain themselves. `view` and `reshape` change the shape without copying if possible, `permute` exchanges the axes, `unsqueeze(1)` inserts one of length 1. `torch.from_numpy(a)` shares the memory with the array: whoever changes one changes the other."],
      c: ["key","Print shape, dtype and device. With `@` the inner numbers have to match and disappear."], on: ["data"], o: {"mem":{"l":"Three questions","c":["(32, 10) @ (10, 4) + (4,)","the 10 disappears","(32, 4): 32 rows, 4 outputs"],"hl":[2]}},
      f: [["data","mem","good","the 10 disappears"]], note: "print(x.shape, x.dtype, x.device)", m: ["(32, 10) @ (10, 4) + (4,)","the 10 disappears","(32, 4): 32 rows, 4 outputs"] },
    { tag: "PROBLEM", n: "Broadcasting", h: "Why is a perfect answer wrong by 1.33?", 
      p: ["If two shapes do not match, NumPy and PyTorch stretch axes of length 1. This is called **broadcasting**, and it is practical: `x − mean` works for a whole batch with a single row of means. The shapes are compared from the right; missing axes in front are added. But the rule also applies where you did not want it. A network returns `(3, 1)`: three rows, one output. The targets have the shape `(3,)`. The difference is not `(3,)`, it is `(3, 3)`, each output against each target.",
          "No error appears. The mean is still a number, the training runs, and the network learns to predict the average for everybody. In our program the answers are perfect, and the loss is 1.33 instead of 0. After `output.squeeze(1)` it is 0. PyTorch warns at least with `mse_loss` when the sizes differ, and `BCEWithLogitsLoss` refuses. With hand-written formulas nobody warns. So write an `assert output.shape == target.shape` before each loss. It costs nothing and saves days."],
      c: ["warn","(n, 1) minus (n,) is (n, n). Check that both shapes are equal before each loss."], bad: ["loss"], o: {"mem":{"l":"Broadcasting","c":["output (3, 1), target (3,)","output − target","(3, 3), loss 1.33 for perfect answers"],"hl":[2]}},
      f: [["loss","mem","bad","output − target"]], note: "loss_fn(model(x).squeeze(1), y)", m: ["output (3, 1), target (3,)","output − target","(3, 3), loss 1.33 for perfect answers"] },
    { tag: "CONCEPT", n: "One neuron", h: "What does a network calculate?", 
      p: ["A neuron does what a logistic regression does: inputs times weights, plus a bias. Many of them side by side make a **layer**, written as a matrix. If you stack two such layers, nothing is gained, because two matrices one after the other are again just one matrix: still a straight line. So between them stands a bend, the **activation function**. The most common is `ReLU`, which is `max(0, x)`: negative becomes 0, positive stays. Out of many such bends any curve can be put together.",
          "In PyTorch a network is a class that inherits from `nn.Module`. In `__init__` you create the layers, in `forward` you say how the data flow through them. You call the object like a function, `model(x)`, not `model.forward(x)`, for otherwise hooks are skipped. `nn.Module` finds the weights of all layers by itself, that is `model.parameters()`. But only if the layers are attributes: in an ordinary list they stay invisible and are never trained. For that there are `nn.ModuleList` and `nn.Sequential`."],
      c: ["key","Layer, bend, layer. Without the bend in between, a hundred layers are only one."], on: ["net"], o: {"mem":{"l":"One neuron","c":["two linear layers without ReLU","W1 @ W2 is one matrix again","still only a straight line"],"hl":[2]}},
      f: [["net","mem","good","W1 @ W2 is one matrix again"]], note: "nn.Sequential(nn.Linear(10, 64), nn.ReLU(), nn.Linear(64, 1))", m: ["two linear layers without ReLU","W1 @ W2 is one matrix again","still only a straight line"] },
    { tag: "THEORY", n: "Downhill", h: "How does a network learn?", 
      p: ["In the beginning the weights are random and the answers are nonsense. A **loss function** says how wrong they are, as a single number. For every weight we ask: if I raise it a little, does the loss rise or fall, and how quickly? This is the derivative, and all of them together are the **gradient**. Then each weight takes a small step against its derivative: `w -= lr * gradient`. That is *gradient descent*, as if you were walking downhill in the fog, always feeling for the steepest way down.",
          "You do not compute the gradient over all the data, that would be too slow, but over a **mini-batch** of, say, 32 or 256 rows. It is a bit inaccurate and therefore quicker overall. Once through all batches is an **epoch**. The **learning rate** `lr` is the most important number of all. Too small, and nothing happens for hours. Too large, and the loss jumps about or becomes `nan`. Today one usually takes `AdamW`, which adapts the step for each weight, and starts with 1e-3."],
      c: ["key","loss → gradient → small step against it, batch by batch. The learning rate decides whether it works."], on: ["loss"], o: {"mem":{"l":"Downhill","c":["w = 3, derivative +8, lr 0.1","w −= 0.1 · 8","w = 2.2, the loss gets smaller"],"hl":[2]}},
      f: [["loss","mem","good","w −= 0.1 · 8"]], note: "w -= lr * grad", m: ["w = 3, derivative +8, lr 0.1","w −= 0.1 · 8","w = 2.2, the loss gets smaller"] },
    { tag: "SOLUTION", n: "Autograd", h: "Where do a million derivatives come from?", 
      p: ["Nobody works them out by hand. While you calculate, PyTorch notes down what was calculated from what: a graph. For each single operation the derivative is simple. For a sum both parts get the derivative handed on unchanged; for a product `a · b`, `a` gets it times `b`, and `b` gets it times `a`. `loss.backward()` starts at the result with 1 and walks **backwards** through the graph, multiplying along the way. That is the chain rule from school, applied by a loop.",
          "Our class `Value` does exactly this in about thirty lines of Python: each number remembers its parents and a function that distributes the derivative. For `w·x + w·w` with w = 3 and x = 2 it gives 8 for w, and by hand it is x + 2w = 8. Note that w gets a share from **two** ways, and they are added. With this small class the program trains a network that learns XOR. PyTorch does the same, only with whole matrices instead of single numbers and with the derivative of some thousand operations built in."],
      c: ["key","Forwards a graph is recorded, backwards the derivative is passed through it. Several ways add up."], on: ["grad"], o: {"mem":{"l":"Autograd","c":["loss = w·x + w·w with w = 3, x = 2","backward()","w.grad = 2 + 3 + 3 = 8, x.grad = 3"],"hl":[2]}},
      f: [["grad","mem","good","backward()"]], note: "loss.backward()   →   w.grad, x.grad", m: ["loss = w·x + w·w with w = 3, x = 2","backward()","w.grad = 2 + 3 + 3 = 8, x.grad = 3"] },
    { tag: "CONCEPT", n: "The loop", h: "Which four lines appear in every training?", 
      p: ["Every training in PyTorch has the same heart. **`optimizer.zero_grad()`** deletes the old gradients. **`loss = loss_fn(model(x), y)`** calculates forwards and records the graph. **`loss.backward()`** fills `.grad` of every weight. **`optimizer.step()`** changes the weights by it. Around it are two loops, over the epochs and over the batches, and a `DataLoader` that shuffles the rows anew each epoch and puts them into batches. There is no hidden `fit`; you see everything, and you can change everything.",
          "After each epoch you measure on the validation data. If the loss there has not improved for some epochs, stop, and take the **best** state, not the last one. Our NumPy program contains the same loop with the gradients written by hand, and it checks them against a small step to both sides, `(f(w + e) − f(w − e)) / 2e`. The network has 65 weights and learns to recognise the inside of a circle, more than 93 % right, which a straight line cannot do. If you do not want to write the loop yourself, there are Lightning and the `Trainer` of Hugging Face."],
      c: ["key","zero_grad, forward, backward, step. Then validate, and keep the best state."], on: ["loss"], o: {"mem":{"l":"The loop","c":["1,600 rows, batches of 32","50 rounds of the four lines","one epoch"],"hl":[2]}},
      f: [["loss","mem","good","50 rounds of the four lines"]], note: "optimizer.zero_grad(); loss = loss_fn(model(x), y); loss.backward(); optimizer.step()", m: ["1,600 rows, batches of 32","50 rounds of the four lines","one epoch"] },
    { tag: "PROBLEM", n: "Silent mistakes", h: "Why does it learn nothing, without any error?", 
      p: ["Networks rarely crash. They just get worse. The classics: **`zero_grad` forgotten**: gradients add up, that is by design, and each step contains all the earlier ones. **`model.eval()` forgotten** when predicting: dropout keeps switching off random neurons, batch norm calculates with the present batch, and the same input gives different answers. After that, `model.train()` is forgotten and training goes on without dropout. **Softmax twice**: `CrossEntropyLoss` and `BCEWithLogitsLoss` expect raw numbers, *logits*, and do the rest themselves.",
          "More of them: inputs that are not scaled; labels that were shuffled differently from the rows; `total += loss` instead of `loss.item()`, which keeps the whole graph alive until the memory is full. There is one excellent test against all of it: **let the network learn a single batch by heart**. With 32 rows and a hundred steps the loss must go to almost 0. If it does not, there is a mistake in the code, and more data or more layers will not help. Only after that do you begin the real training."],
      c: ["warn","No error message does not mean that it is right. First learn one batch by heart: the loss must go to 0."], bad: ["grad"], o: {"mem":{"l":"Silent mistakes","c":["32 rows, 200 steps","the loss stays at 0.69","a mistake in the code, not too little data"],"hl":[2]}},
      f: [["grad","mem","bad","the loss stays at 0.69"]], note: "model.eval(); with torch.inference_mode(): p = model(x).sigmoid()", m: ["32 rows, 200 steps","the loss stays at 0.69","a mistake in the code, not too little data"],
      table: [["symptom","often"],["loss jumps or nan","learning rate too large, inputs not scaled"],["loss stands still","shapes, softmax twice, layers in a plain list"],["other answers each time","model.eval() is missing"],["memory grows","loss kept instead of loss.item()"]] },
    { tag: "CONCEPT", n: "The GPU", h: "What does the graphics card do better?", 
      p: ["A graphics card multiplies large matrices many times faster than a processor, because it does thousands of simple calculations at the same time. For that the model and each batch have to be there: `model.to(device)`, `x.to(device)`. The way there costs time, so for small models or single rows the processor is often quicker. A GPU also works **asynchronously**: your line returns before the result is ready. Whoever measures time without `torch.cuda.synchronize()` measures nonsense. And `.item()` or `print` forces it to wait.",
          "Three things help almost always. *Mixed precision*, `torch.autocast` with `bfloat16`: half the memory, and usually twice the speed. `torch.compile(model)`: the first call takes long, the following ones are quicker. And a `DataLoader` with `num_workers`, or the expensive card waits for the loading of pictures. If the memory is not enough, halve the batch and take a step only every second time; that is *gradient accumulation*, and it uses the fact that gradients add up."],
      c: ["key","Model and batch onto the same device. Measure only after synchronising, and do not let the card wait for data."], on: ["data"], o: {"mem":{"l":"The GPU","c":["batch of 256 rows","2 × 128, step() after every second one","the same gradient with half the memory"],"hl":[2]}},
      f: [["data","mem","good","2 × 128, step() after every second one"]], note: "with torch.autocast(\"cuda\", dtype=torch.bfloat16): loss = loss_fn(model(x), y)", m: ["batch of 256 rows","2 × 128, step() after every second one","the same gradient with half the memory"] },
    { tag: "CONCEPT", n: "Saving", h: "What exactly do you write to the file?", 
      p: ["Not the model, but its **numbers**: `torch.save(model.state_dict(), \"late.pt\")`. The `state_dict` is a dict from the name of each layer to its tensor. When loading you first create the object from your own code and then fill it: `model.load_state_dict(torch.load(...))`. If you save the whole object instead, pickle stores the path of your class, and after the next renaming nobody can open it. For continuing an interrupted training you need more: the state of the optimizer, the epoch and the learning rate schedule.",
          "Loading is a question of security. `torch.load` is based on pickle, and a pickle can run any code. Since version 2.6 `weights_only=True` is the default, and only tensors and simple types are allowed. Never switch that off for a foreign file. For exchange there is **safetensors**, a format that contains nothing but names, shapes and numbers; it is the usual one on Hugging Face. With `map_location=\"cpu\"` a model from the graphics card can be loaded on a server without one. And do not forget `eval()` afterwards."],
      c: ["key","Save the state_dict, never the object. Foreign files only as safetensors or with weights_only=True."], on: ["file"], o: {"mem":{"l":"Saving","c":["torch.save(model)","class renamed next month","cannot be loaded any more; the state_dict can"],"hl":[2]}},
      f: [["file","mem","good","class renamed next month"]], note: "model.load_state_dict(torch.load(\"late.pt\", weights_only=True, map_location=\"cpu\"))", m: ["torch.save(model)","class renamed next month","cannot be loaded any more; the state_dict can"] },
    { tag: "SOLUTION", n: "Do not start at zero", h: "How do you get by with 500 photos?", 
      p: ["For the damaged boxes you have 500 photos. That is far too little to learn from scratch what edges and surfaces are. So take a network that has already learned from millions of pictures, and change only the last layer. This is called **transfer learning**. In the simplest form you freeze everything, `requires_grad_(False)`, let the network turn each photo into a list of about 500 or 2,000 numbers, an *embedding*, and train a logistic regression on them. This takes minutes, without a graphics card, and is often good enough.",
          "If more is needed, *fine-tuning* follows: train the last layers too, with a very small learning rate. `torchvision`, `timm` and Hugging Face `transformers` have the finished networks. For language models the same idea is called LoRA: the large matrices stay, and only small additional ones are trained. Look at the licence and at the card of the model, and use the preparation that belongs to it: the same size of picture, the same mean and deviation of the colours. If it is wrong, the network sees another world, and nobody tells you."],
      c: ["key","Take a finished network, use its embedding, train only the end. With its own preparation of the data."], on: ["net"], o: {"mem":{"l":"Do not start at zero","c":["500 photos","finished network → 512 numbers per photo → logistic regression","trained in minutes, without a GPU"],"hl":[2]}},
      f: [["net","mem","good","finished network → 512 numbers per photo → logistic regression"]], note: "weights = ResNet18_Weights.DEFAULT; model = resnet18(weights=weights); prepare = weights.transforms()", m: ["500 photos","finished network → 512 numbers per photo → logistic regression","trained in minutes, without a GPU"] },
    { tag: "TRADE-OFF", n: "Worth it?", h: "When do you take a network, and when not?", 
      p: ["For a table with 10,000 parcels: boosting. It is trained in a second, needs no scaling and is usually as good or better. For pictures, sound, text, or if several kinds of data come together: a network, and nearly always a finished one. Before you train anything yourself, ask whether a service or a language model solves the task well enough, and what it costs per case. A model of your own pays off when there are very many cases, when the data must not leave the house, or when the answer must come in milliseconds.",
          "The price is rarely the training. It is the image of the container with PyTorch, which takes several gigabytes with CUDA and a few hundred megabytes in the version for the processor only; the graphics card that stands idle at night; and the versions of drivers. That is why training and serving are often separated: you train with PyTorch and serve with a small runtime such as ONNX Runtime, without PyTorch in the container. That is one of the subjects of the next and last lesson of this module."],
      c: ["key","Tables: boosting. Pictures, sound, text: a finished network. Train with PyTorch, serve with something small."], on: ["net"], o: {"mem":{"l":"Worth it?","c":["container with PyTorch and CUDA: several GB","export the model to ONNX","runtime of some dozens of MB"],"hl":[2]}},
      f: [["net","mem","good","export the model to ONNX"]], note: "pip install torch --index-url https://download.pytorch.org/whl/cpu", m: ["container with PyTorch and CUDA: several GB","export the model to ONNX","runtime of some dozens of MB"] },
    { tag: "RECAP", n: "The rules", h: "What do you take along?", 
      p: ["A tensor has a shape, a dtype and a device; print them first when something is wrong. A network consists of layers with bends in between. The loss says how wrong it is, autograd walks backwards through the recorded graph, and the optimizer takes a small step. The loop always has the same four lines. Most mistakes make no noise: shapes that are stretched, `zero_grad`, `eval`, softmax twice. So first let it learn one batch by heart, and only then train on everything.",
          "In an interview you may be asked to write the loop on the board, and to say why `zero_grad` exists. Answer: because gradients are added up, which is needed when a weight is used in several places and when you collect small batches. Save the `state_dict`, load it with `weights_only=True`, and call `eval()` before predicting. For the parcels we stay with boosting, for the photos we take a finished network. Now both have to run in a service, for years. How that works comes next."],
      c: ["key","zero_grad, forward, backward, step. And before that: does it learn one batch by heart?"], on: ["grad"], o: {"mem":{"l":"The rules","c":["record forwards","walk backwards","small step, 50 times per epoch"],"hl":[2]}},
      f: [["grad","mem","good","walk backwards"]], note: "graph → backward() → .grad → step()", m: ["record forwards","walk backwards","small step, 50 times per epoch"],
      table: [["PyTorch","what it does"],["loss.backward()","fills .grad by the chain rule"],["optimizer.step()","changes the weights"],["model.eval()","dropout off, batch norm fixed"],["torch.inference_mode()","records no graph"]] },
  ],
  code: { title: 'PYTHON', name: "autograd.py", src: `import math, random

class Value:
    """A number that remembers how it was calculated."""
    def __init__(self, data, parents=(), back=lambda grad: ()):
        self.data, self.grad, self.parents, self.back = data, 0.0, parents, back
    def __add__(self, other):
        other = other if isinstance(other, Value) else Value(other)
        return Value(self.data + other.data, (self, other), lambda g: (g, g))
    def __mul__(self, other):
        other = other if isinstance(other, Value) else Value(other)
        return Value(self.data * other.data, (self, other), lambda g: (g * other.data, g * self.data))
    __radd__, __rmul__ = __add__, __mul__
    def tanh(self):
        t = math.tanh(self.data)
        return Value(t, (self,), lambda g: (g * (1 - t * t),))
    def backward(self):
        order, seen = [], set()
        def visit(v):
            if id(v) not in seen:
                seen.add(id(v))
                for p in v.parents: visit(p)
                order.append(v)
        visit(self)
        self.grad = 1.0
        for v in reversed(order):                                  # from the result back to the start
            for parent, g in zip(v.parents, v.back(v.grad)): parent.grad += g      # += : gradients add up

w, x = Value(3.0), Value(2.0)
loss = w * x + w * w                                              # by hand: d/dw = x + 2w = 8, d/dx = w = 3
loss.backward()
print("loss", loss.data, " dw", w.grad, " dx", x.grad)

# A tiny network learns “exactly one of the two” (XOR), which no straight line can do
rng = random.Random(3)
data = [((-1, -1), -1), ((-1, 1), 1), ((1, -1), 1), ((1, 1), -1)]
hidden = [[Value(rng.uniform(-1, 1)) for _ in range(3)] for _ in range(4)]
output = [Value(rng.uniform(-1, 1)) for _ in range(5)]
parameters = [p for row in (*hidden, output) for p in row]

def model(a, b):
    h = [(w1 * a + w2 * b + bias).tanh() for w1, w2, bias in hidden]
    return sum((w * v for w, v in zip(output, h)), output[4]).tanh()

for step in range(300):
    loss = Value(0.0)
    for (a, b), target in data:                                    # forward
        error = model(a, b) + -target
        loss = loss + error * error
    for p in parameters: p.grad = 0.0                             # zero_grad
    loss.backward()                                               # backward
    for p in parameters: p.data -= 0.1 * p.grad                   # step
    if step == 0: first = loss.data
print("loss got much smaller:", loss.data < first / 20)
print([(xy, round(model(*xy).data)) for xy, _ in data])`, out: `loss 15.0  dw 8.0  dx 3.0
loss got much smaller: True
[((-1, -1), -1), ((-1, 1), 1), ((1, -1), 1), ((1, 1), -1)]
` },
  codes: [{ title: 'PYTHON', name: "training.py", lib: "numpy 2.1", src: `import numpy as np

rng = np.random.default_rng(0)
X = rng.uniform(-1, 1, (2000, 2)).astype(np.float32)
y = ((X ** 2).sum(axis=1, keepdims=True) < 0.5).astype(np.float32)          # inside the circle?
X_train, y_train, X_valid, y_valid = X[:1600], y[:1600], X[1600:], y[1600:]

def start(seed):
    r = np.random.default_rng(seed)
    return {"W1": r.normal(0, 1, (2, 16)), "b1": np.zeros(16), "W2": r.normal(0, 0.25, (16, 1)), "b2": np.zeros(1)}

def forward(p, X):
    h = np.maximum(0, X @ p["W1"] + p["b1"])                                # ReLU
    return h, h @ p["W2"] + p["b2"]                                         # logits, shape (n, 1)

def loss_of(z, y): return float(np.mean(np.maximum(z, 0) - z * y + np.log1p(np.exp(-np.abs(z)))))   # BCEWithLogits

def gradients(p, X, y):
    h, z = forward(p, X)
    dz = (1 / (1 + np.exp(-z)) - y) / len(X)                                # backward, by the chain rule
    dh = (dz @ p["W2"].T) * (h > 0)
    return {"W1": X.T @ dh, "b1": dh.sum(axis=0), "W2": h.T @ dz, "b2": dz.sum(axis=0)}

p = start(1)
g, eps = gradients(p, X_train[:50], y_train[:50]), 1e-5                     # is the gradient right?
def moved(d): q = {k: v.copy() for k, v in p.items()}; q["W1"][0, 3] += d; return loss_of(forward(q, X_train[:50])[1], y_train[:50])
print("gradient agrees with (f(w+e) - f(w-e)) / 2e:", bool(abs((moved(eps) - moved(-eps)) / (2 * eps) - g["W1"][0, 3]) < 1e-6))

best, waited = (9.0, None), 0
for epoch in range(200):
    order = rng.permutation(len(X_train))                                   # shuffle anew in each epoch
    for i in range(0, len(order), 32):                                      # mini-batches of 32
        batch = order[i:i + 32]
        for name, grad in gradients(p, X_train[batch], y_train[batch]).items(): p[name] -= 0.5 * grad
    valid = loss_of(forward(p, X_valid)[1], y_valid)
    if valid < best[0] - 1e-3: best, waited = (valid, {k: v.copy() for k, v in p.items()}), 0
    else: waited += 1
    if waited == 15: break                                                  # early stopping
p = best[1]                                                                 # the best state, not the last one
right = np.mean((forward(p, X_valid)[1] > 0) == y_valid)
print("always “outside” is right in", f"{1 - y_valid.mean():.1f}", " network above 0.93:", bool(right > 0.93))
print("parameters:", sum(v.size for v in p.values()), " batches per epoch:", len(range(0, 1600, 32)))`, out: `gradient agrees with (f(w+e) - f(w-e)) / 2e: True
always “outside” is right in 0.6  network above 0.93: True
parameters: 65  batches per epoch: 50
` }, { title: 'PYTHON', name: "shapes.py", lib: "numpy 2.1", src: `import numpy as np

rng = np.random.default_rng(1)
batch = rng.normal(size=(32, 10))                                 # 32 rows, 10 features
W, b = rng.normal(size=(10, 4)), np.zeros(4)
print("linear layer:", batch.shape, "@", W.shape, "+", b.shape, "=", (batch @ W + b).shape)
try: batch @ W.T
except ValueError as e: print("ValueError:", str(e)[:40])

# The quiet bug: (n, 1) minus (n,) becomes (n, n)
target = np.array([1.0, 2.0, 3.0])                                # shape (3,)
output = np.array([[1.0], [2.0], [3.0]])                          # shape (3, 1): a perfect answer
print("difference:", (output - target).shape, " loss:", round(float(np.mean((output - target) ** 2)), 2))
print("after squeeze:", (output.squeeze(1) - target).shape, " loss:", float(np.mean((output.squeeze(1) - target) ** 2)))

image = np.zeros((8, 3, 32, 32), dtype=np.uint8)                  # batch, channels, height, width
mean = np.array([0.5, 0.4, 0.3], dtype=np.float32)
print("one mean per channel:", (image / 255 - mean[:, None, None]).shape)
print("memory:", image.nbytes, "bytes as uint8,", image.astype(np.float32).nbytes, "as float32")`, out: `linear layer: (32, 10) @ (10, 4) + (4,) = (32, 4)
ValueError: matmul: Input operand 1 has a mismatch i
difference: (3, 3)  loss: 1.33
after squeeze: (3,)  loss: 0.0
one mean per channel: (8, 3, 32, 32)
memory: 24576 bytes as uint8, 98304 as float32
` }, { title: 'PYTHON', name: "torch_train.py", norun: true, src: `import copy, torch
from torch import nn
from torch.utils.data import DataLoader, TensorDataset

torch.manual_seed(0)
device = torch.device("cuda" if torch.cuda.is_available() else "cpu")

class LateNet(nn.Module):
    def __init__(self, features: int, hidden: int = 64):
        super().__init__()
        self.layers = nn.Sequential(nn.Linear(features, hidden), nn.ReLU(), nn.Dropout(0.2), nn.Linear(hidden, 1))
    def forward(self, x):
        return self.layers(x).squeeze(1)                            # (n, 1) → (n,), as the targets

model = LateNet(features=X_train.shape[1]).to(device)
optimizer = torch.optim.AdamW(model.parameters(), lr=1e-3, weight_decay=1e-2)
loss_fn = nn.BCEWithLogitsLoss()                                    # expects logits, no sigmoid before
loader = DataLoader(TensorDataset(X_train, y_train), batch_size=256, shuffle=True)

def validate():
    model.eval()                                                    # dropout off
    with torch.inference_mode():                                    # no graph, less memory
        return loss_fn(model(X_valid.to(device)), y_valid.to(device)).item()

best, best_state, waited = float("inf"), None, 0
for epoch in range(100):
    model.train()                                                   # dropout on
    for x, y in loader:
        x, y = x.to(device), y.to(device)
        optimizer.zero_grad()                                       # 1. forget the old gradients
        loss = loss_fn(model(x), y)                                 # 2. forward
        loss.backward()                                             # 3. backward
        optimizer.step()                                            # 4. a small step
    valid = validate()
    if valid < best: best, best_state, waited = valid, copy.deepcopy(model.state_dict()), 0
    else: waited += 1
    if waited == 5: break

torch.save(best_state, "late.pt")                                   # numbers only, not the class
again = LateNet(features=X_train.shape[1])
again.load_state_dict(torch.load("late.pt", weights_only=True, map_location="cpu"))
again.eval()` }],
  quiz: [["What happens if you forget `optimizer.zero_grad()`?",["An error in backward()","The new gradients are added to the old ones","The weights become 0"],1,"Adding up is intended, for weights that are used several times. So you have to delete them yourself."],["Output (64, 1), targets (64,). What is the shape of the difference?",["(64,)","An error","(64, 64)"],2,"Broadcasting stretches both. The loss is a number, but a wrong one."],["What do you hand to `BCEWithLogitsLoss`?",["The raw outputs of the last layer","The outputs after sigmoid","0 or 1"],0,"It does the sigmoid itself, in a numerically safe way."]],
  cheat: ["Tensor: `x.shape`, `x.dtype` (float32), `x.device`. `(32, 10) @ (10, 4)` → `(32, 4)`.","Broadcasting: `(n, 1) - (n,)` is `(n, n)`. `squeeze(1)` or an assert before the loss.","Loop: `zero_grad()` → `loss = loss_fn(model(x), y)` → `loss.backward()` → `step()`.","Logits into `BCEWithLogitsLoss` / `CrossEntropyLoss`, no sigmoid or softmax before.","Predicting: `model.eval()` and `torch.inference_mode()`. Back with `model.train()`.","First test: 32 rows, the loss must go to almost 0.","Save `state_dict()`, load with `weights_only=True`, `map_location=\"cpu\"`; exchange: safetensors.","Little data: a finished network, its embedding, train only the end."],
}),
/* == end pytorch-basics == */
/* == model-serving == */
'model-serving': lesson({
  min: 42,
  learn: ["Choose between batch prediction, an endpoint and a prediction in the stream","Store a model so that version, data and preparation can be traced","Load models safely and know what ONNX gives you","Use the processor well: one load, threads, batching","Bring a new version out in shadow and canary mode, and take it back in seconds","Watch inputs, outputs and truth, and decide when to train again"],
  met: ["Input", "Operation", "Result"],
  boxes: [["reg","The registry","folder","v1, v2, v3"],["svc","The service","server","loads once, answers often"],["batch","The batcher","layers","8 rows at once"],["mon","The watch","eye","drift and truth"],["train","New training","brain","when it is needed"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "One file", h: "The model is finished. What is missing?", 
      p: ["On Friday the data colleague sends a file, `model_final_2.joblib`, by chat. On Monday it is to run in the service. Questions come up: Which data was it trained on? Which version of scikit-learn does it need? How many requests a second does it stand? What do we do if it is worse than the old one? And how will we notice at all? For ordinary code you have answers to these questions: Git, lock files, tests, deployments, logs. For the model all of them are open again.",
          "There is one big difference to code. Code that worked yesterday works today. A model gets worse **without anybody changing anything**, because the world changes: a bridge is closed, a new warehouse opens, a partner sends metres instead of kilometres. And it gets worse silently, with status 200 and quick answers. So serving a model means two things: an ordinary service that is built well, and a watch over whether its answers are still true. Both are the work of backend developers."],
      c: ["key","Code stays as good as it was. A model gets worse by itself, and no exception tells you."], on: ["svc"], o: {"mem":{"l":"One file","c":["the same model, the same code","a bridge is closed","status 200, wrong answers"],"hl":[2]}},
      f: [["svc","mem","good","a bridge is closed"]], note: "model_final_2.joblib   # from which data? which version? who can go back?", m: ["the same model, the same code","a bridge is closed","status 200, wrong answers"] },
    { tag: "CONCEPT", n: "When to calculate", h: "Do you need an endpoint at all?", 
      p: ["There are three ways. **Batch**: each night a job calculates all predictions and writes them into a table; the service reads one row. That is the simplest and most robust way. If the job fails, yesterday’s values are still there. It is enough whenever the inputs do not change during the day and all cases are known. **Online**: a request comes, the model calculates and answers in milliseconds. You need it if the input only arises at that moment, for example a payment that has to be checked for fraud.",
          "**In the stream** lies between them: an event from Kafka, “parcel weighed”, triggers a calculation, and the result is stored before anybody asks. For our parcels batch is enough: at 20:00 all parcels of the day are calculated at once, 100,000 rows in a few seconds, since a model is much quicker with many rows than with single ones. Do not build an endpoint because it looks more modern. It must be available all the time, it needs reserves for peaks, and each feature has to be fetched in milliseconds."],
      c: ["key","Batch if you can, online if the input arises only now. Batch survives a failure, an endpoint does not."], on: ["svc"], o: {"mem":{"l":"When to calculate","c":["100,000 parcels at 20:00","one job writes a table","the service only reads a row"],"hl":[2]}},
      f: [["svc","mem","good","one job writes a table"]], note: "SELECT risk FROM late_risk WHERE parcel_id = 81", m: ["100,000 parcels at 20:00","one job writes a table","the service only reads a row"],
      table: [["way","good for","price"],["batch","known cases, daily","up to a day old"],["online","fraud, search, prices","latency, availability"],["stream","reacting to events","more moving parts"]] },
    { tag: "CONCEPT", n: "The endpoint", h: "How do you build it properly?", 
      p: ["Load the model **once**, when the process starts, not per request. In FastAPI that belongs into the `lifespan` function. After loading, calculate one example row, because the first call is slow, and only then report ready. The input is a Pydantic model with sensible limits: `km` between 0 and 5,000, a known unit, extra fields forbidden. The output contains more than the number: the **version of the model** as well. Without it nobody can say in three weeks which model gave this answer.",
          "A prediction is calculation, not waiting. In an `async def` it blocks the event loop and thereby every other request. So write the endpoint as an ordinary `def`; FastAPI then runs it in a thread, and NumPy and the usual libraries release the GIL while they calculate. And think of the **way out**: what does the caller do if the model is missing or needs too long? The simple rule from the first lesson, more than 500 kilometres, is an excellent substitute. A parcel service must not stand still because of a prediction."],
      c: ["key","Load once, warm up, then ready. `def` instead of `async def`, the version in each answer, a rule as a substitute."], on: ["svc"], o: {"mem":{"l":"The endpoint","c":["predict_proba in async def, 40 ms","the event loop stands still","all other requests wait: use def"],"hl":[2]}},
      f: [["svc","mem","good","the event loop stands still"]], note: "{\"risk\": 0.31, \"model\": \"late-v7\"}", m: ["predict_proba in async def, 40 ms","the event loop stands still","all other requests wait: use def"] },
    { tag: "PROBLEM", n: "The pickle", h: "What is in a .joblib file?", 
      p: ["`joblib.dump` writes a pickle: instructions for rebuilding the objects. That has three consequences. It needs the **same versions**: scikit-learn promises nothing if you save with 1.6 and load with 1.7; it warns with `InconsistentVersionWarning`, and the answers may differ. It needs your **own classes** at the same import path. And it may contain any instruction, for example starting a program. Loading a pickle is running code. Whoever can replace the file in the storage bucket owns your server.",
          "So never load what you did not write yourself. Compare the SHA-256 of the file with the value in the registry, **before** you load it. Give the service only reading rights for the storage. `skops.io` is an alternative for scikit-learn: it stores without pickle and refuses types that you have not allowed. For exchange with others, and in general for calculating without the training library, there is a better way, a format that contains only a calculation. It comes in the next step."],
      c: ["warn","Loading a pickle runs code. Check the hash first, and pin the versions."], bad: ["reg"], o: {"mem":{"l":"The pickle","c":["model.joblib replaced in the bucket","joblib.load(file)","foreign code runs inside your service"],"hl":[2]}},
      f: [["reg","mem","bad","joblib.load(file)"]], note: "if sha256(data) != card[\"sha256\"]: raise RuntimeError(\"file was changed\")", m: ["model.joblib replaced in the bucket","joblib.load(file)","foreign code runs inside your service"] },
    { tag: "SOLUTION", n: "ONNX", h: "How do you get rid of the training library?", 
      p: ["**ONNX** describes a model as a graph of simple operations: subtract, divide, multiply matrices, sigmoid. No classes, no Python, only a list of operations and numbers. **ONNX Runtime** executes this graph, in Python, C++, Java, in the browser or on the telephone, and often faster than the original for single rows. The container needs neither scikit-learn nor PyTorch any more. The files are made by `skl2onnx`, by the converters for XGBoost and LightGBM, and by `torch.onnx.export`.",
          "Our program `onnx_by_hand.py` shows that there is no magic: it writes the bytes of such a file itself, five operations for scaler and logistic regression, less than a kilobyte. ONNX Runtime loads it, and all 569 probabilities agree with scikit-learn. Normally you leave the writing to the converter. Two traps: the inputs are `float32`, and a `float64` is refused; for trees the rounding can send a value to the other side of a limit. So always compare original and copy on a thousand rows, and write down the tolerance."],
      c: ["key","ONNX is a graph of operations without code. A small runtime executes it, without the training library."], on: ["svc"], o: {"mem":{"l":"ONNX","c":["scaler + logistic regression","Sub, Div, MatMul, Add, Sigmoid","under 1 kB, the same probabilities"],"hl":[2]}},
      f: [["svc","mem","good","Sub, Div, MatMul, Add, Sigmoid"]], note: "session.run([\"p\"], {\"x\": rows.astype(np.float32)})", m: ["scaler + logistic regression","Sub, Div, MatMul, Add, Sigmoid","under 1 kB, the same probabilities"] },
    { tag: "CONCEPT", n: "The registry", h: "Which model is running?", 
      p: ["A **registry** is for models what a package index is for code. Each training gives a new **version** that is never changed again. Beside the file lies a card: the hash, the versions of the libraries, the commit of the code, the period of the training data, the metrics, and some example rows with the expected answers. A name points to one of the versions: “production”. Bringing out a new one means moving the pointer. Going back means moving it back, and that takes seconds, not a new training.",
          "Our program does this with folders, a JSON file and a file called `production`. When loading it checks the hash, then the version of the library, then whether the example rows give the expected answers. That last check finds almost every mistake in the installation. The well-known tool is **MLflow**: `models:/late@champion` loads the version with the alias `champion`. The earlier *stages* called Staging and Production have been deprecated since version 2.9. For a start a bucket with versioned folders is enough."],
      c: ["key","Versions never change, an alias points to the active one. Going back is moving a pointer."], on: ["reg"], o: {"mem":{"l":"The registry","c":["production → v7, complaints come in","move the alias to v6","the old model answers again within seconds"],"hl":[2]}},
      f: [["reg","mem","good","move the alias to v6"]], note: "mlflow.pyfunc.load_model(\"models:/late@champion\")", m: ["production → v7, complaints come in","move the alias to v6","the old model answers again within seconds"] },
    { tag: "CONCEPT", n: "Together", h: "Why do eight rows cost almost as much as one?", 
      p: ["Each call of a model has fixed costs: checking the input, starting threads, copying to the graphics card. The row itself is often the cheapest part. In our example a call costs 5 milliseconds and each row another 0.1. Twenty single requests need 102 milliseconds of calculation, in three groups only 17. On a graphics card the difference is even larger. **Dynamic batching** makes use of it: the server collects requests for a moment, calculates them together and gives each caller its own answer.",
          "Two numbers control it: the largest batch, and how long the first one waits for others. Eight rows or 10 milliseconds, whichever comes first. If there is a lot to do, the batches fill up by themselves and nobody waits; if there is little, a single request pays the 10 milliseconds. The program `batching.py` does this with a queue and a *future* per request in thirty lines. For large models you take a finished server that can do it: BentoML, Ray Serve, NVIDIA Triton, and vLLM for language models."],
      c: ["key","Collect for a few milliseconds, calculate together, give each caller its own answer."], on: ["batch"], o: {"mem":{"l":"Together","c":["20 requests at once, 5 ms per call + 0.1 ms per row","batches of 8, 8 and 4","17 ms of calculation instead of 102"],"hl":[2]}},
      f: [["batch","mem","good","batches of 8, 8 and 4"]], note: "batcher = Batcher(predict, max_size=8, max_wait=0.01)", m: ["20 requests at once, 5 ms per call + 0.1 ms per row","batches of 8, 8 and 4","17 ms of calculation instead of 102"] },
    { tag: "PROBLEM", n: "Slower with more", h: "Why does it get slower with eight workers?", 
      p: ["NumPy, scikit-learn, PyTorch and ONNX Runtime start as many threads as the computer has cores, **each process** for itself. Eight Uvicorn workers on eight cores then have 64 threads, which push each other off the processor. The response time multiplies, and the processor shows 100 % without doing more. In a container it is worse: a library may see the 64 cores of the host, although your limit is two. So set the number yourself: `OMP_NUM_THREADS=1` with many workers, or one worker with many threads.",
          "The memory is the second cost: each worker loads its own copy. A forest of 500 megabytes times eight is four gigabytes. One process with threads is better there, since the model is only read, and the libraries release the GIL. Measure with real requests, and look at the slow ones, the 99th percentile, not at the average. Often the model is not the slow part at all: fetching the features from three databases takes ten times as long as calculating."],
      c: ["warn","workers × threads must not be larger than the cores. And every worker loads the model again."], bad: ["svc"], o: {"mem":{"l":"Slower with more","c":["8 workers × 8 threads on 8 cores","64 threads fight for 8 cores","slower than with one thread each"],"hl":[2]}},
      f: [["svc","mem","bad","64 threads fight for 8 cores"]], note: "OMP_NUM_THREADS=1   ·   session_options.intra_op_num_threads = 1", m: ["8 workers × 8 threads on 8 cores","64 threads fight for 8 cores","slower than with one thread each"] },
    { tag: "CONCEPT", n: "Shadow and canary", h: "How do you bring out a new version?", 
      p: ["Good on old data does not mean good in operation. First the **shadow**: the new version gets the same requests as the old one, its answers are stored but nobody uses them. You see whether it crashes, how long it takes and how often the two disagree, without any risk. Then the **canary**: 5 % of the customers get the new version. Choose them by a hash of the customer number and not by chance per request, or else the same customer sees different answers each time. Then 25 %, then all.",
          "Only an **A/B test** shows whether it really does more good: do customers with the new version call less often? For this you need enough cases and a number you agreed on beforehand. During the whole time the old version stays loaded, so that you can go back at once. A trap in the comparison: if the new model has another calibration, the old limit no longer fits. Model and limit belong together, so store them in the same version."],
      c: ["key","Shadow without effect, then a few customers, then all. The way back stays open the whole time."], on: ["reg"], o: {"mem":{"l":"Shadow and canary","c":["customer 4711","hash(customer) % 100 < 5","always the same version for this customer"],"hl":[2]}},
      f: [["reg","mem","good","hash(customer) % 100 < 5"]], note: "version = \"v8\" if bucket(customer_id) < 5 else \"v7\"", m: ["customer 4711","hash(customer) % 100 < 5","always the same version for this customer"] },
    { tag: "PROBLEM", n: "Drift", h: "How do you notice that it is getting worse?", 
      p: ["The truth comes late: whether a parcel was late is known after days, with loans after years. So you watch what is there at once. **The inputs**: share of missing values, unknown categories, and whether the distribution has shifted. For the comparison with the training data there is the *population stability index*: divide the training values into ten equally full boxes, see how live values fall into them, and add up the differences. By custom below 0.1 is calm and above 0.25 an alarm. In our program a new warehouse and metres instead of kilometres are found.",
          "**The outputs**: if the model warns for 20 % of the parcels instead of 7 % since yesterday, something has happened. But neither finds everything. In the last example the inputs are exactly the same, PSI 0.0, but a bridge is closed, and lateness begins at 280 kilometres instead of 350: accuracy falls from 1.0 to 0.7. This is **concept drift**, and only the true answers show it. So collect them, join them to the stored predictions and calculate the metrics each week."],
      c: ["warn","Shifted inputs you see at once, a changed world only by the true answers. Collect them."], bad: ["mon"], o: {"mem":{"l":"Drift","c":["the same inputs, PSI 0.0","a bridge is closed","accuracy from 1.0 to 0.7"],"hl":[2]}},
      f: [["mon","mem","bad","a bridge is closed"]], note: "psi = Σ (live − train) · ln(live / train)", m: ["the same inputs, PSI 0.0","a bridge is closed","accuracy from 1.0 to 0.7"], hub: [["sys","design-feature-store"]] },
    { tag: "CONCEPT", n: "New training", h: "When do you train again, and how?", 
      p: ["There are two starting signals: the calendar, for example every month, or an alarm because the metrics have fallen below a limit. The calendar is simpler and mostly enough. What matters is that the training is a **program** and not a notebook: a pipeline that fetches the data, checks them, trains, evaluates, and registers a version. At the end stands a gate: the new one must be better than the present one on the same latest data, and no important group may get worse. Otherwise the old one stays.",
          "More often than the model, the **features** are the cause of trouble. In training “parcels in the last 30 days” is calculated by SQL over the history, and in the service by Python from a cache. The two differ a little, and nobody notices. Use the same code for both, or a *feature store* such as Feast: it gives historical values as they were at a point in time and the present ones quickly. A simple beginning: log the features with each prediction, and train on these logs."],
      c: ["key","Training is a program with a gate at the end. And training and service must calculate features in the same way."], on: ["train"], o: {"mem":{"l":"New training","c":["new version v8","gate: better than v7 on the latest weeks, no group worse","register and promote, or keep v7"],"hl":[2]}},
      f: [["train","mem","good","gate: better than v7 on the latest weeks, no group worse"]], note: "fetch → check → train → evaluate → gate → register", m: ["new version v8","gate: better than v7 on the latest weeks, no group worse","register and promote, or keep v7"] },
    { tag: "CASE", n: "One year", h: "What happened to the parcel model?", 
      p: ["January: version 1 runs as a nightly job, and the service reads from a table. March: the shop wants the risk while booking, so an endpoint is added. The model is converted to ONNX, and the container shrinks from about a gigabyte to a fraction. May: a partner sends the distance in metres. The PSI of `km` jumps on the same evening, the limits of the Pydantic model refuse most of the rows, and the rule steps in. Nobody outside notices, and in the morning the mistake is fixed.",
          "August: the motorway bridge is closed. The inputs look as always, but the weekly comparison with the truth shows recall falling from 0.72 to 0.51. New training on the last six weeks gives version 6; three days as a shadow, two days with 5 %, then for everybody. October: version 7 has better metrics but is worse for the islands. The gate stops it. December: an audit asks why a certain customer got a warning in June. Log, version and card give the answer in five minutes."],
      c: ["key","Limits at the door, drift by evening, truth by week, a gate before each new version. It is boring, and it works."], on: ["mon"], o: {"mem":{"l":"One year","c":["recall 0.72 → 0.51 in the weekly comparison","new training, shadow, 5 %, everybody","version 6 after a week"],"hl":[2]}},
      f: [["mon","mem","good","new training, shadow, 5 %, everybody"]], note: "log: request_id, model=late-v6, features, risk, limit, decision", m: ["recall 0.72 → 0.51 in the weekly comparison","new training, shadow, 5 %, everybody","version 6 after a week"] },
    { tag: "RECAP", n: "The rules", h: "What do you take along?", 
      p: ["Calculate in advance if you can, and online only if you must. Load the model once, warm it up, answer from a normal `def` and name the version in each answer. Never load a pickle whose hash you do not know; with ONNX you need no training library at all. Versions never change, and an alias says which one is active. Batch requests, and keep workers times threads below the number of cores. New versions go through shadow and canary, and inputs, outputs and truth are watched all the time.",
          "In an interview “How would you bring this model into production?” is a question about architecture, not about algorithms. Go through it in this order: batch or online, features, format and registry, endpoint with a substitute, rollout, monitoring, new training. That is the end of the module: you can now set up a question, train a model, judge it honestly and operate it. Part of what used to be done with models of one’s own is done today with language models. The next module shows how to build solid Python around them."],
      c: ["key","A model in production is a service with a watch: version, rollout, drift, truth, new training."], on: ["reg"], o: {"mem":{"l":"The rules","c":["“bring this model into production”","seven topics, from batch to new training","an answer about architecture"],"hl":[2]}},
      f: [["reg","mem","good","seven topics, from batch to new training"]], note: "batch or online → features → registry → endpoint → rollout → watch → training", m: ["“bring this model into production”","seven topics, from batch to new training","an answer about architecture"] },
  ],
  code: { title: 'PYTHON', name: "batching.py", src: `import asyncio

class Batcher:
    """Collects requests for a moment and hands them to the model together."""
    def __init__(self, predict, max_size=8, max_wait=0.01):
        self.predict, self.max_size, self.max_wait = predict, max_size, max_wait
        self.queue, self.sizes = asyncio.Queue(), []
    async def __call__(self, row):
        answer = asyncio.get_running_loop().create_future()
        await self.queue.put((row, answer))
        return await answer
    async def run(self):
        while True:
            batch = [await self.queue.get()]                       # sleeps until somebody comes
            try:
                async with asyncio.timeout(self.max_wait):
                    while len(batch) < self.max_size: batch.append(await self.queue.get())
            except TimeoutError: pass                              # nobody else came: go
            self.sizes.append(len(batch))
            try: results = self.predict([row for row, _ in batch])
            except Exception as e:
                for _, answer in batch: answer.set_exception(e)
            else:
                for (_, answer), result in zip(batch, results): answer.set_result(result)

COST_PER_CALL, COST_PER_ROW, spent = 5.0, 0.1, 0.0                 # milliseconds, as a model might need
def model(rows):
    global spent
    spent += COST_PER_CALL + COST_PER_ROW * len(rows)
    return [km > 500 for km in rows]

async def main():
    batcher = Batcher(model)
    worker = asyncio.create_task(batcher.run())
    answers = await asyncio.gather(*(batcher(km) for km in range(0, 1000, 50)))      # 20 requests at once
    print("answers in the right order:", answers == [km > 500 for km in range(0, 1000, 50)])
    print("batches:", batcher.sizes, f" model time {spent:.0f} ms, one by one it would be {20 * (COST_PER_CALL + COST_PER_ROW):.0f} ms")
    print("a single request still gets through:", await batcher(700), batcher.sizes[-1])
    worker.cancel()

await main()`, out: `answers in the right order: True
batches: [8, 8, 4]  model time 17 ms, one by one it would be 102 ms
a single request still gets through: True 1
` },
  codes: [{ title: 'PYTHON', name: "drift.py", src: `import math, random

def edges(values, bins=10):
    ordered = sorted(values)
    return [ordered[len(ordered) * i // bins] for i in range(1, bins)]        # ten equally full boxes

def shares(values, limits):
    counts = [0] * (len(limits) + 1)
    for v in values: counts[sum(v >= l for l in limits)] += 1
    return [max(c / len(values), 1e-4) for c in counts]

def psi(reference, live, bins=10):
    """Population stability index: 0 = the same distribution."""
    limits = edges(reference, bins)
    return sum((q - p) * math.log(q / p) for p, q in zip(shares(reference, limits), shares(live, limits)))

rng = random.Random(0)
def week(mean, spread, n=5000): return [rng.gauss(mean, spread) for _ in range(n)]
training = week(300, 80)
weeks = {"an ordinary week": week(300, 80), "a little longer": week(332, 80), "new warehouse": week(420, 80),
         "km sent as metres": [v * 1000 for v in week(300, 80)]}
for name, live in weeks.items():
    value = psi(training, live)
    print(f"{name:18} {'fine' if value < 0.1 else 'look at it' if value < 0.25 else 'ALARM'}")

# The input may look the same while the world has changed: only the true answers show it
def late(km, rule): return km > rule
model = lambda km: km > 350
before = [late(km, 350) == model(km) for km in training]
after = [late(km, 280) == model(km) for km in training]            # a bridge is closed: late from 280 km on
print("same input, PSI", round(psi(training, training), 2), " accuracy before", sum(before) / 5000, " after", f"{sum(after) / 5000:.1f}")`, out: `an ordinary week   fine
a little longer    look at it
new warehouse      ALARM
km sent as metres  ALARM
same input, PSI 0.0  accuracy before 1.0  after 0.7
` }, { title: 'PYTHON', name: "onnx_by_hand.py", lib: "onnxruntime 1.20", src: `import numpy as np, onnxruntime as ort
from sklearn.datasets import load_breast_cancer
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

# An ONNX file is a protobuf message: numbered fields, nothing more. (Normally skl2onnx or torch.onnx writes it.)
def varint(n):
    out = b""
    while n > 127: out += bytes([n & 127 | 128]); n >>= 7
    return out + bytes([n])
def field(number, value):
    if isinstance(value, int): return varint(number << 3) + varint(value)
    value = value.encode() if isinstance(value, str) else value
    return varint(number << 3 | 2) + varint(len(value)) + value
def tensor(name, a):
    a = np.asarray(a, dtype=np.float32)
    return b"".join(field(1, d) for d in a.shape) + field(2, 1) + field(8, name) + field(9, a.tobytes())
def node(op, inputs, output): return b"".join(field(1, i) for i in inputs) + field(2, output) + field(4, op)
def info(name, columns):                                          # float32, any number of rows
    shape = field(1, field(2, "rows")) + field(1, field(1, columns))
    return field(1, name) + field(2, field(1, field(1, 1) + field(2, shape)))

X, y = load_breast_cancer(return_X_y=True)
pipe = make_pipeline(StandardScaler(), LogisticRegression()).fit(X, y)
scaler, clf = pipe[0], pipe[1]

steps = [("Sub", ["x", "mean"], "a"), ("Div", ["a", "scale"], "b"), ("MatMul", ["b", "coef"], "c"),
         ("Add", ["c", "bias"], "d"), ("Sigmoid", ["d"], "p")]
constants = {"mean": scaler.mean_, "scale": scaler.scale_, "coef": clf.coef_.T, "bias": clf.intercept_}
graph = (b"".join(field(1, node(*s)) for s in steps) + field(2, "late") + b"".join(field(5, tensor(k, v)) for k, v in constants.items())
         + field(11, info("x", X.shape[1])) + field(12, info("p", 1)))
model = field(1, 8) + field(7, graph) + field(8, field(2, 17))    # IR version 8, graph, opset 17

session = ort.InferenceSession(model, providers=["CPUExecutionProvider"])
print("input:", session.get_inputs()[0].name, session.get_inputs()[0].shape, session.get_inputs()[0].type)
[p] = session.run(["p"], {"x": X.astype(np.float32)})
print("same probabilities as scikit-learn:", bool(np.abs(p[:, 0] - pipe.predict_proba(X)[:, 1]).max() < 1e-4))
print("size below 1 kB:", len(model) < 1000, " Python classes needed to load it: 0")
try: session.run(["p"], {"x": X})
except Exception as e: print(type(e).__name__ + ":", "float64 is refused" if "double" in str(e) else e)`, out: `input: x ['rows', 30] tensor(float)
same probabilities as scikit-learn: True
size below 1 kB: True  Python classes needed to load it: 0
InvalidArgument: float64 is refused
` }, { title: 'PYTHON', name: "registry.py", lib: "scikit-learn 1.6", src: `import hashlib, json, tempfile
from pathlib import Path
import joblib, numpy as np, sklearn
from sklearn.linear_model import LogisticRegression

class Registry:
    """A folder per version, never changed again. An alias says which one is in production."""
    def __init__(self, root): self.root = Path(root)
    def register(self, model, metrics, sample):
        version = len(list(self.root.glob("v*"))) + 1
        folder = self.root / f"v{version}"; folder.mkdir()
        joblib.dump(model, folder / "model.joblib")
        card = {"sha256": hashlib.sha256((folder / "model.joblib").read_bytes()).hexdigest(), "sklearn": sklearn.__version__,
                "metrics": metrics, "sample": sample.tolist(), "expected": model.predict_proba(sample)[:, 1].tolist()}
        (folder / "card.json").write_text(json.dumps(card))
        return version
    def promote(self, version): (self.root / "production").write_text(str(version))
    def load(self):
        folder = self.root / f"v{(self.root / 'production').read_text()}"
        card = json.loads((folder / "card.json").read_text())
        data = (folder / "model.joblib").read_bytes()
        if hashlib.sha256(data).hexdigest() != card["sha256"]: raise RuntimeError("file was changed")     # BEFORE unpickling
        if card["sklearn"] != sklearn.__version__: raise RuntimeError("trained with scikit-learn " + card["sklearn"])
        model = joblib.load(folder / "model.joblib")
        if not np.allclose(model.predict_proba(card["sample"])[:, 1], card["expected"]): raise RuntimeError("other answers")
        return folder.name, model

rng = np.random.default_rng(0)
X = rng.normal(size=(500, 3)); y = X[:, 0] + rng.normal(size=500) > 0
with tempfile.TemporaryDirectory() as root:
    registry = Registry(root)
    for C in (0.01, 1.0):
        model = LogisticRegression(C=C).fit(X[:400], y[:400])
        v = registry.register(model, {"accuracy": model.score(X[400:], y[400:])}, X[:5])
        print("registered version", v)
    registry.promote(2); print("in production:", registry.load()[0])
    registry.promote(1); print("rolled back:  ", registry.load()[0])
    file = Path(root, "v1", "model.joblib"); file.write_bytes(file.read_bytes() + b"!")
    try: registry.load()
    except RuntimeError as e: print("RuntimeError:", e)`, out: `registered version 1
registered version 2
in production: v2
rolled back:   v1
RuntimeError: file was changed
` }, { title: 'PYTHON', name: "service.py", norun: true, src: `from contextlib import asynccontextmanager
from typing import Annotated, Literal
import numpy as np, onnxruntime as ort
from fastapi import FastAPI, HTTPException, Request
from pydantic import BaseModel, ConfigDict, Field

class Parcel(BaseModel):
    model_config = ConfigDict(extra="forbid")
    km: Annotated[float, Field(gt=0, lt=5000)]                     # metres instead of kilometres: 422
    kg: Annotated[float, Field(gt=0, lt=1000)]
    rain: bool

class Risk(BaseModel):
    risk: float | None
    warn: bool
    source: Literal["model", "rule"]
    model: str

@asynccontextmanager
async def lifespan(app: FastAPI):
    folder, card = registry.fetch("late@production")               # checks the hash
    options = ort.SessionOptions()
    options.intra_op_num_threads = 1                               # several workers share the cores
    session = ort.InferenceSession(folder / "model.onnx", options, providers=["CPUExecutionProvider"])
    [p] = session.run(["p"], {"x": np.array(card["sample"], dtype=np.float32)})      # warm up and check
    if not np.allclose(p[:, 0], card["expected"], atol=1e-4): raise RuntimeError("other answers than in training")
    app.state.model = session, card
    yield

app = FastAPI(lifespan=lifespan)

@app.get("/ready")
def ready(request: Request) -> dict:
    if not hasattr(request.app.state, "model"): raise HTTPException(503)
    return {"model": request.app.state.model[1]["name"]}

@app.post("/v1/risk")
def risk(parcel: Parcel, request: Request) -> Risk:                # def: calculation runs in a thread
    session, card = request.app.state.model
    x = np.array([[parcel.km, parcel.kg, parcel.rain]], dtype=np.float32)
    try:
        p = float(session.run(["p"], {"x": x})[0][0, 0])
        answer = Risk(risk=p, warn=p >= card["limit"], source="model", model=card["name"])     # limit from the card
    except Exception:
        log.exception("model failed")
        answer = Risk(risk=None, warn=parcel.km > 500, source="rule", model=card["name"])
    log.info("risk", extra={"features": parcel.model_dump(), **answer.model_dump()})            # for drift and training
    return answer` }],
  quiz: [["All parcels are known at 20:00, and the risk is shown the next morning. What do you build?",["An endpoint with a GPU","A nightly job that writes a table","A model in the browser"],1,"Batch is simpler, quicker per row, and after a failure yesterday’s values are still there."],["The PSI of all inputs is 0.0, and still more and more predictions are wrong. What is it?",["Impossible","A bug in the PSI","Concept drift: the relation between input and answer has changed"],2,"Only the comparison with the true answers shows it."],["What do you check before `joblib.load`?",["The hash of the file against the registry","The accuracy","The size of the file"],0,"Loading a pickle runs code. After loading it would be too late."]],
  cheat: ["Batch (table, nightly) before online (endpoint) before stream.","Endpoint: load once in `lifespan`, warm up, `def` not `async def`, version in the answer, rule as substitute.","Pickle/joblib: same versions, own classes, runs code. Check SHA-256 first.","ONNX: `ort.InferenceSession(file).run(None, {\"x\": x.astype(np.float32)})`; compare with the original.","Registry: unchangeable versions + card + alias. Rollback = move the alias.","Batching: up to n rows or t milliseconds. workers × threads ≤ cores (`OMP_NUM_THREADS`).","Rollout: shadow → canary by hash of the customer → everybody.","Watch: missing values, PSI (> 0.25 alarm), share of warnings, and the truth each week."],
}),
/* == end model-serving == */
};
