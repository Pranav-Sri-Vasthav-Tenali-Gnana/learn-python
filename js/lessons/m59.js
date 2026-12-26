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
};
