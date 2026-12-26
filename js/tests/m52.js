export default {
/* == boto3-deep == */
'boto3-deep': [
  ["m", "What does a boto3 session hold?", ["Credentials, region and profile","The open connections to S3","The answers of the last calls","The code of all services"], 0, "Connections belong to the client, which is created from the session."],
  ["m", "Why should a client be created once and kept?", ["AWS charges for each client","Creating it reads large JSON models, and the open connections are lost each time","Only one client may exist per account","The credentials would be deleted"], 1, "At module level it is reused for all calls."],
  ["m", "What about boto3 resources such as `boto3.resource(\"s3\")`?", ["They are faster than clients","They replace clients since 2024","They still work but get no new features, so new code uses clients","They are safe to share between threads"], 2, "AWS has stopped extending the resource interface."],
  ["m", "A forgotten `AWS_ACCESS_KEY_ID` is set in the environment, and you change the credentials file. Which key is used?", ["The one from the file","Both, one after the other","None, boto3 raises an error","The one from the environment"], 3, "The chain stops at the first place that has something, and the environment comes before the files."],
  ["m", "Which call tells you as whom your program is running?", ["`sts.get_caller_identity()`","`iam.list_users()`","`s3.head_bucket()`","`session.whoami()`"], 0, "It needs no permission and shows account and ARN."],
  ["m", "What marks temporary credentials?", ["The key starts with AKIA and there is no secret","The key starts with ASIA, and a session token belongs to it","They are valid until they are deleted","They work only on EC2"], 1, "STS hands them out for a role, for example for an hour."],
  ["m", "Where should a program on AWS get its credentials?", ["From a key in the repository","From a text file in the container image","From the role attached to the function, task or machine","From the root user of the account"], 2, "boto3 fetches and renews them without any code of yours."],
  ["m", "What happens with `s3.list_objects_v2(bucket=\"x\")` (small b)?", ["S3 answers with 404","The bucket is found all the same","A TypeError of Python","ParamValidationError before anything is sent"], 3, "botocore checks the parameters against the JSON model of the service."],
  ["m", "How do you recognise which error an AWS service has reported?", ["By `error.response[\"Error\"][\"Code\"]` of the ClientError","By the class, there is one for each code","By the length of the message","By `error.errno`"], 0, "Texts may change, codes are part of the interface."],
  ["m", "What is NOT a ClientError?", ["AccessDenied","EndpointConnectionError","NoSuchBucket","ThrottlingException"], 1, "No answer arrived, so it is a BotoCoreError."],
  ["m", "`head_object` for a missing key: which code does the error carry?", ["NoSuchKey","KeyError","404","NotFoundException"], 2, "A HEAD answer has no body in which a name could stand."],
  ["m", "How do you know that a list is complete?", ["The page has fewer than 1,000 entries","The page is empty","The status is 206","The mark for the next page is missing"], 3, "With filters even an empty page can be followed by others."],
  ["m", "What is the difference between `PageSize` and `MaxItems` in a paginator?", ["PageSize is the size of one call, MaxItems the total at which it stops","There is none","PageSize counts bytes, MaxItems entries","MaxItems is the size of one call"], 0, "Both stand in PaginationConfig."],
  ["m", "When does a paginator make its second call?", ["Immediately, in a thread","When the loop asks for the second page","After one second","Only if you call `next_page()`"], 1, "It is a lazy iterable. If you stop earlier, the call is never made."],
  ["m", "What does a waiter do?", ["It holds a connection open until AWS answers","It subscribes to an event","It asks at a fixed distance until a state is reached or its attempts are used up","It pauses the whole account"], 2, "Delay and MaxAttempts can be set by WaiterConfig."],
  ["m", "What is the default retry mode since botocore 1.44 (November 2026)?", ["legacy","adaptive","none","standard"], 3, "Three attempts in all, with a retry quota. Before that it was legacy with up to five."],
  ["m", "What is the retry quota good for?", ["When a service is really down, repetitions soon stop instead of increasing the load","It limits your monthly bill","It counts the calls per user","It makes the first call faster"], 0, "Each repetition takes tokens, successes fill the pot again."],
  ["m", "Your code makes 3 attempts around a client that makes 3 attempts itself. How many calls can one action cause?", ["3","6","9","27"], 2, "The layers multiply. Repeat in one place only."],
  ["m", "Which default is dangerous in a web service?", ["The user agent","60 seconds for connecting and 60 seconds for reading","The JSON models","The order of the credential chain"], 1, "With several attempts one call can block a worker for minutes."],
  ["m", "What may 32 threads share safely?", ["One session","One `Table` resource","One `get_object` stream","One client, with `max_pool_connections` of about 32"], 3, "Create the client before the threads start."],
  ["o", `answer = {"IsTruncated": False, "KeyCount": 0}
try:
    print(len(answer["Contents"]))
except KeyError as error:
    print(error, len(answer.get("Contents", [])))`, ["0 0","None 0","'Contents' 0","Contents []"], 2, "An empty bucket has no key Contents at all. The text of a KeyError is the repr of the key."],
  ["o", `def fetch(token=0):
    data = list(range(7))
    page = {"Items": data[token:token + 3]}
    if token + 3 < len(data): page["Next"] = token + 3
    return page

total, token = 0, 0
while token is not None:
    page = fetch(token)
    total += len(page["Items"])
    token = page.get("Next")
print(total, len(fetch()["Items"]))`, ["7 3","7 7","3 3","6 3"], 0, "Three pages with 3, 3 and 1 entries. A single call sees only the first three."],
  ["o", `pages = [{"Items": [1, 2], "Next": "a"}, {"Items": [], "Next": "b"}, {"Items": [3]}]
wrong, right = [], []
for page in pages:
    if not page["Items"]: break
    wrong += page["Items"]
for page in pages:
    right += page["Items"]
    if "Next" not in page: break
print(wrong, right)`, ["[1, 2, 3] [1, 2, 3]","[1, 2] [1, 2, 3]","[1, 2] [1, 2]","[] [3]"], 1, "An empty page is not the end. Only the missing mark is."],
  ["o", `def find(places):
    for name, value in places:
        if value: return name
    return "none"

print(find([("code", None), ("environment", "AKIA1"), ("file", "AKIA2")]), find([("code", None), ("environment", ""), ("file", None)]))`, ["file none","environment environment","code none","environment none"], 3, "The first place with content wins, and an empty variable counts as nothing."],
  ["o", `class ClientError(Exception):
    def __init__(self, code): self.response = {"Error": {"Code": code}}

def exists(head):
    try: head()
    except ClientError as error:
        if error.response["Error"]["Code"] == "404": return False
        raise
    return True

def fails(code):
    def head(): raise ClientError(code)
    return head

result = [exists(lambda: None), exists(fails("404"))]
try: exists(fails("403"))
except ClientError as error: result.append(error.response["Error"]["Code"])
print(result)`, ["[True, False, False]","[True, True, '403']","[True, False, '403']","[False, False, '404']"], 2, "Only the expected code becomes False. “Forbidden” must not look like “does not exist”."],
  ["o", `def attempts(failures, total):
    calls = 0
    for n in range(total):
        calls += 1
        if calls > failures: return calls, "ok"
    return calls, "failed"

print(attempts(2, 3), attempts(4, 3), attempts(4, 5))`, ["(3, 'ok') (3, 'failed') (5, 'ok')","(2, 'ok') (3, 'failed') (4, 'ok')","(3, 'ok') (4, 'failed') (5, 'ok')","(3, 'ok') (3, 'failed') (5, 'failed')"], 0, "standard makes three attempts in all, legacy five."],
  ["o", `quota, log = 15, []
for call in range(5):
    if quota >= 5:
        quota -= 5
        log.append("again")
    else:
        log.append("give up")
print(log.count("again"), log[-1], quota)`, ["5 again 0","3 give up 0","3 again 5","2 give up 5"], 1, "While everything fails, the pot empties. After that the program fails fast."],
  ["o", `import io
body = io.BytesIO(b"photo")          # like the Body of get_object: a stream
print(len(body.read()), len(body.read()))`, ["5 5","0 5","5 None","5 0"], 3, "A stream can be read once. Keep the bytes in a variable."],
  ["o", `from itertools import islice
calls = []
def paginate():
    for n in range(4):
        calls.append(n)
        yield list(range(1000))

first = list(islice((x for page in paginate() for x in page), 1500))
print(len(first), len(calls))`, ["1500 4","4000 4","1500 2","1500 1"], 2, "Pages are fetched only when they are needed, and 1,500 entries lie on two pages."],
  ["o", `import random
random.seed(1)
def pause(attempt, base=1, cap=20):
    return random.uniform(0, min(cap, base * 2 ** attempt))

limits = [min(20, 2 ** n) for n in range(7)]
print(limits, all(pause(n) <= limits[n] for n in range(7)))`, ["[1, 2, 4, 8, 16, 20, 20] True","[1, 2, 4, 8, 16, 32, 64] True","[0, 2, 4, 6, 8, 10, 12] True","[1, 2, 4, 8, 16, 20, 20] False"], 0, "The limit doubles up to a cap, and the pause itself is random below it, so not all callers return at once."],
  ["o", `states = iter(["CREATING"] * 3 + ["ACTIVE"])
slept = 0
for attempt in range(1, 26):
    if next(states) == "ACTIVE": break
    slept += 2
print(attempt, slept)`, ["25 50","4 8","3 6","4 6"], 3, "Four questions, but only three pauses between them."],
  ["o", `photos = 3400
print(-(-photos // 1000), photos // 1000, round(photos * 0.04), round(photos * 0.04 / 32, 1))`, ["3 3 136 4.2","4 4 136 4.2","4 3 136 4.2","4 3 1360 42.5"], 2, "Four pages (rounded up). At 40 ms a call, 32 threads turn 136 seconds into about four."],
  ["t", "What is the difference between session, client and resource in boto3?", "A session holds the configuration: credentials, region and profile. It sends nothing itself. A client is created from it for one service, offers one method for every operation of its interface and holds the pool of connections; it works with dicts and may be shared between threads. A resource is an older, object-oriented layer on top with attributes and collections. It no longer gets new features and is not safe for threads, so I use clients in new code. I create clients once per process, since building them from the JSON models is slow and the open connections should be reused."],
  ["t", "How does boto3 find credentials, and how do you use that well?", "It walks along a chain and takes the first hit: parameters in the code, environment variables, roles and single sign-on from the config file, the credentials file, and finally the role of the container or machine. So the code contains no credentials and runs unchanged everywhere. In the cloud I attach a role with few rights, locally I sign in by SSO, and in a pipeline I use OIDC. All of these are temporary. When a program uses the wrong account, I ask get_caller_identity and look for forgotten environment variables first, since they win over the files."],
  ["t", "A nightly job has processed only part of the data for weeks. No error. What do you suspect?", "A list call without pagination. Most operations return at most a certain number of entries, for S3 1,000, and put a token into the answer when there is more. Whoever reads only the first answer gets no error, just too little. I replace the call by the paginator of the client, which follows the token until it is missing. I also check whether a page can be empty in the middle, which happens with filters in DynamoDB. As a safeguard I add a test with two pages, made with the Stubber, and compare the number of processed objects with a metric of the bucket."],
  ["t", "How do you handle errors of AWS calls?", "I distinguish two families. ClientError means that AWS has answered with an error; the code in the response tells me what happened. I handle only the codes that I expect at this place, such as 404 for an object that may be missing, and raise everything else. BotoCoreError covers what never got an answer: no connection, timeouts, missing credentials. After a read timeout it is unknown whether the operation took effect, so it must be safe to repeat. I log the code, the operation and the request id. Repeating transient errors I leave to botocore and do not add a second loop."],
  ["t", "Explain the retry modes of boto3 and what you would configure.", "legacy is the old mode with up to five attempts. standard makes three attempts by default, covers more kinds of transient errors and has a quota of tokens, so that during a real outage the repetitions stop soon. adaptive additionally limits its own sending rate and suits only special cases with one client per resource. Since botocore 1.44 of November 2026 standard is the default, before it was legacy. I set the mode and the number explicitly in Config, so that an update changes nothing by surprise, together with short time limits, because attempts multiplied by the timeout give the longest waiting time."],
  ["t", "Which settings do you change for a client in a web service?", "First the time limits: the defaults of 60 seconds for connecting and reading are much too long when a user is waiting, so I choose for example two and five seconds. Then the retries, because the longest time is about attempts times timeout plus pauses, and it has to fit into the time limit of the request. Then max_pool_connections, which should correspond to the number of threads that use the client, otherwise connections are thrown away and built again. The client is created once per process, after a fork in each worker. And I set a user agent suffix to find the calls in the logs."],
  ["t", "How do you download 100,000 small objects quickly?", "The time is spent waiting, so I work in parallel. I create one client before the threads start, set max_pool_connections to the number of threads, and use a ThreadPoolExecutor with for example 32 or 64 workers. The keys come from a paginator, and I hand them over in portions, so that not all 100,000 tasks lie in memory. Missing objects are handled by their code, other errors are collected and reported. If S3 answers with Slow Down, I reduce the number of threads. In an asyncio program I would use to_thread with a limit, or aioboto3. Even better is to store small objects together in larger files from the beginning."],
  ["t", "What is a waiter, and when is it the wrong tool?", "A waiter calls an operation at a fixed distance until the answer shows the desired state, and raises WaiterError if a failure state occurs or the attempts are used up. It is right in scripts and deployments, for example after creating a table. I set delay and number of attempts explicitly, since the defaults can add up to many minutes. It is wrong in a Lambda function or a web request, because waiting costs money and blocks a caller. There I split the work: start the operation, end, and react to an event from EventBridge or S3, or let a workflow service do the waiting."],
  ["t", "May boto3 be used in an asyncio application?", "Only with care, for all calls are blocking. A direct call inside a coroutine stops the event loop until AWS has answered, so all other requests wait too. For a moderate number of calls I run them with asyncio.to_thread and limit the number by a semaphore; the client may be shared between the threads, and its pool should be large enough. For very many parallel calls there is aioboto3, which is based on aiobotocore and has nearly the same interface with await, but it pins a certain botocore version and follows the official releases later. Which one is right I decide by measuring."],
  ["t", "A key of your company with AKIA was found in a public repository. What do you do?", "I treat it as stolen, since programs find such keys within minutes. First I deactivate it, then I delete it once nothing depends on it any more; removing the commit is not enough, because copies exist. In CloudTrail I look at what was done with it, in all regions, and search for new users, roles and machines. Credentials that were created with it are invalidated too. Then I repair the cause: the program gets a role with temporary credentials, developers use SSO, the pipeline OIDC. A scanner in the pre-commit hook and in the repository prevents a repetition. And I write down what happened."],
  ["c", "Read all pages", "Write the generator `items(operation, key, given, returned, **arguments)`. It calls `operation(**arguments)`, yields every entry of `answer[key]` (the key may be missing), and goes on with `given=answer[returned]` as long as the answer contains a mark that is not None. The next call is made only when its entries are needed. If the service returns the same mark twice in a row, raise `RuntimeError` instead of looping for ever. The dict of the caller must not be changed.", `def items(operation, key, given, returned, **arguments):
    return operation(**arguments)[key]`, `calls = []
def service(Bucket, Token=0):
    calls.append(Token)
    data = {0: {"Contents": ["a", "b"], "Next": 1}, 1: {"Next": 2}, 2: {"Contents": ["c"], "Next": None}}
    return data[Token]
gen = items(service, "Contents", "Token", "Next", Bucket="lab")
assert calls == [], "nothing is called before the first item is needed"
assert next(gen) == "a" and next(gen) == "b" and calls == [0]
assert next(gen) == "c" and calls == [0, 1, 2], "the empty page is not the end"
assert list(gen) == []
assert list(items(lambda: {}, "Contents", "Token", "Next")) == []
def broken(Token=None): return {"Items": [1], "Next": "same"}
got = []
try:
    for x in items(broken, "Items", "Token", "Next"): got.append(x)
except RuntimeError: pass
else: raise AssertionError("the same mark twice")
assert got in ([1], [1, 1])
def table(ExclusiveStartKey=None): return {"Items": [ExclusiveStartKey], **({} if ExclusiveStartKey else {"LastEvaluatedKey": {"id": 7}})}
assert list(items(table, "Items", "ExclusiveStartKey", "LastEvaluatedKey")) == [None, {"id": 7}]`, `def items(operation, key, given, returned, **arguments):
    last = None
    while True:
        answer = operation(**arguments)
        yield from answer.get(key, [])
        mark = answer.get(returned)
        if mark is None:
            return
        if mark == last:
            raise RuntimeError(f"the same {returned} twice")
        last = arguments[given] = mark`],
  ["c", "Retries with a quota", "Write the class `Retrier(attempts=3, quota=500, cost=5, sleep, rng)`. `call(fn)` calls `fn()` and returns its result. If it raises `Transient`, it is repeated, up to `attempts` calls in all. Before repetition number n (from 0) it calls `sleep(rng() * min(20, 2 ** n))`. Each repetition takes `cost` from the pot `self.quota`; if there is not enough, the error is raised at once without a pause. If a call succeeds after repetitions, the cost of the last repetition is returned to the pot; a success at the first attempt returns 1, but never more than the initial quota. Other exceptions are not repeated.", `import random, time
class Transient(Exception): pass

class Retrier:
    def __init__(self, attempts=3, quota=500, cost=5, sleep=time.sleep, rng=random.random):
        self.quota = quota
    def call(self, fn):
        return fn()`, `def flaky(n):
    left = [n]
    def fn():
        calls.append(1)
        if left[0]: left[0] -= 1; raise Transient("503")
        return "ok"
    return fn
calls, slept = [], []
r = Retrier(quota=12, sleep=slept.append, rng=lambda: 0.5)
assert r.call(flaky(0)) == "ok" and r.quota == 12 and slept == [], "never above the start"
assert r.call(flaky(2)) == "ok" and slept == [0.5, 1.0] and r.quota == 7, r.quota
calls.clear(); slept.clear()
try: r.call(flaky(9))
except Transient: pass
else: raise AssertionError("must fail")
assert len(calls) == 2 and slept == [0.5] and r.quota == 2, "7 is enough for one repetition only"
calls.clear(); slept.clear()
try: r.call(flaky(1))
except Transient: pass
else: raise AssertionError("the pot is empty")
assert len(calls) == 1 and slept == [] and r.quota == 2
assert r.call(flaky(0)) == "ok" and r.quota == 3
def wrong(): calls.append(1); raise KeyError("no")
calls.clear()
try: Retrier(sleep=slept.append).call(wrong)
except KeyError: assert len(calls) == 1
big = Retrier(attempts=8, sleep=slept.append, rng=lambda: 1); slept.clear(); big.call(flaky(7))
assert slept == [1, 2, 4, 8, 16, 20, 20]
calls.clear()
try: Retrier(sleep=lambda s: None).call(flaky(9))
except Transient: assert len(calls) == 3`, `import random, time
class Transient(Exception): pass

class Retrier:
    def __init__(self, attempts=3, quota=500, cost=5, sleep=time.sleep, rng=random.random):
        self.attempts, self.quota, self.start, self.cost = attempts, quota, quota, cost
        self.sleep, self.rng = sleep, rng

    def call(self, fn):
        for n in range(self.attempts):
            try:
                result = fn()
            except Transient:
                if n + 1 == self.attempts or self.quota < self.cost:
                    raise
                self.quota -= self.cost
                self.sleep(self.rng() * min(20, 2 ** n))
            else:
                self.quota = min(self.start, self.quota + (self.cost if n else 1))
                return result`],
  ["c", "A stub that checks", "Write the class `Stub` that stands in for a client. `add(operation, answer, expected=None)` queues an answer; if `answer` is an exception, it is raised instead. Any method call `stub.<operation>(**parameters)` takes the next prepared entry: it must have this operation, and if `expected` is given, the same parameters, otherwise `AssertionError`. A call with nothing prepared is an `AssertionError` too. `done()` raises `AssertionError` if prepared answers were never used. Attributes that start with an underscore raise `AttributeError`.", `class Stub:
    def add(self, operation, answer, expected=None):
        pass
    def __getattr__(self, operation):
        return lambda **parameters: {}
    def done(self):
        pass`, `def raises(kind, fn, *a, **k):
    try: fn(*a, **k)
    except kind as error: return error
    raise AssertionError("no " + kind.__name__)
s = Stub()
s.add("get_object", {"Body": b"x"}, {"Bucket": "lab", "Key": "a"})
s.add("head_object", KeyError("404"))
s.add("get_object", {"Body": b"y"})
assert s.get_object(Bucket="lab", Key="a") == {"Body": b"x"}
raises(AssertionError, s.done)
assert "404" in str(raises(KeyError, s.head_object, Bucket="lab", Key="b"))
assert s.get_object(anything=1) == {"Body": b"y"}
s.done()
raises(AssertionError, s.get_object, Bucket="lab", Key="a")
s.add("put_object", {}, {"Bucket": "lab"})
raises(AssertionError, s.delete_object, Bucket="lab")
t = Stub(); t.add("put_object", {}, {"Bucket": "lab"})
raises(AssertionError, t.put_object, Bucket="other")
raises(AttributeError, getattr, Stub(), "_private")`, `class Stub:
    def __init__(self):
        self.queue = []

    def add(self, operation, answer, expected=None):
        self.queue.append((operation, answer, expected))

    def __getattr__(self, operation):
        if operation.startswith("_") or operation == "queue":
            raise AttributeError(operation)
        def call(**parameters):
            if not self.queue:
                raise AssertionError(f"{operation}: nothing prepared")
            name, answer, expected = self.queue.pop(0)
            if name != operation:
                raise AssertionError(f"{operation} called, {name} expected")
            if expected is not None and parameters != expected:
                raise AssertionError(f"{operation}: {parameters} instead of {expected}")
            if isinstance(answer, BaseException):
                raise answer
            return answer
        return call

    def done(self):
        if self.queue:
            raise AssertionError(f"never used: {[name for name, *_ in self.queue]}")`],
],
/* == end boto3-deep == */
};
