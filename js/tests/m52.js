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
/* == lambda-python == */
'lambda-python': [
  ["m", "What are the two parameters of a Lambda handler?", ["request and response","event (data of the source) and context (about this call)","bucket and key","args and kwargs"], 1, "Their names are free, their order is not."],
  ["m", "When does code at module level run?", ["Once per environment, in the init phase","Before every event","Once for the whole function, for ever","Only during deployment"], 0, "So clients and configuration belong there."],
  ["m", "How many events does one environment work on at the same time?", ["Up to 10","As many as there are cores","One","1,000"], 2, "For a second simultaneous event a second environment is built."],
  ["m", "`results = []` stands at module level and is filled in the handler. What happens?", ["It is emptied before each event","A NameError","All environments share one list","Later events in the same environment see the results of earlier ones"], 3, "The memory survives between warm calls."],
  ["m", "What happens to a thread that is still running when the handler returns?", ["It is frozen and perhaps goes on at a later event","It runs to its end in the background","Python waits for it","It is moved to another environment"], 0, "Finish everything before you return."],
  ["m", "What is the largest part of most cold starts in Python that you can influence?", ["The network of AWS","The imports of your packages","The size of the event","The log group"], 1, "`python -X importtime` shows them, `Init Duration` the sum."],
  ["m", "What does SnapStart do?", ["It keeps environments warm all the time","It compiles Python to machine code","It starts new environments from a picture of the memory after the init phase","It takes screenshots of errors"], 2, "For Python 3.12 and newer, with published versions."],
  ["m", "What must NOT be made at module level when SnapStart is on?", ["A compiled regular expression","A boto3 client","A dict with settings","A unique id with uuid4()"], 3, "All environments would share it, since they are copies of one picture."],
  ["m", "Which dependency problem shows up only at the first call in the cloud?", ["A package with compiled code was built for another operating system","A missing docstring","A function name that is too long","A wrong type hint"], 0, "Take the wheel for manylinux and the right processor."],
  ["m", "What does a layer contain?", ["Settings for the memory","A ZIP with files, for Python under `python/`, that several functions can use","A second handler","A copy of the event"], 1, "Up to five layers, and all together count towards the 250 MB."],
  ["m", "A function mainly calculates. You double its memory from 512 MB to 1,024 MB. What happens roughly?", ["Twice the price, the same time","Half the price, half the time","The same price, half the time","Nothing at all"], 2, "CPU grows with memory, and the price is memory times time."],
  ["m", "From which memory size does a function get one full processor core?", ["128 MB","512 MB","10,240 MB","1,769 MB"], 3, "A single Python thread gains nothing from more than that."],
  ["m", "An asynchronous event (S3) fails. How often is the function called for it in all?", ["Three times","Once","Until it works","15 times"], 0, "The first attempt and two repetitions. Set a destination for what is left."],
  ["m", "What happens when the time limit of the function is reached?", ["`finally` blocks run, then it ends","The process is stopped at once, without `finally`","A TimeoutError that you can catch","The limit is extended once"], 1, "So the time limits of your own calls must be shorter."],
  ["m", "The function writes its result into the bucket that triggers it. What is the danger?", ["S3 refuses it","The result is encrypted twice","It triggers itself again and again","The event becomes too large"], 2, "Use another bucket, or a prefix that the trigger does not watch."],
  ["m", "An S3 event contains the key `Anna+%26+Tom.jpg`. What do you do?", ["Use it as it is","Remove the plus signs","Call `json.loads`","Decode it with `unquote_plus`"], 3, "The key in the event is URL-encoded."],
  ["m", "What does reserved concurrency of 50 mean?", ["This function has 50 environments for itself and never uses more","50 environments are always warm","50 events per environment","50 seconds at most"], 0, "It guarantees and limits. Keeping environments warm is provisioned concurrency."],
  ["m", "900 environments want a connection to a PostgreSQL that allows 100. What helps?", ["A connection pool inside the function","A proxy such as RDS Proxy, or a limit for the concurrency","More memory","A longer time limit"], 1, "A pool per environment is useless, because it works on one event at a time."],
  ["m", "What does Powertools `Metrics` do?", ["It sends an HTTP request for each number","It writes to DynamoDB","It writes the numbers in a special JSON format into the log, and CloudWatch makes metrics of it","It measures only the memory"], 2, "The embedded metric format costs no extra call."],
  ["m", "For which load is Lambda usually the wrong choice?", ["Three photos per day","Sudden peaks","A nightly job of four minutes","A steady high load, day and night"], 3, "A container that is always busy is then cheaper."],
  ["o", `SOURCE = """
n = 0
def handler(event):
    global n
    n += 1
    return n
"""
def environment():
    module = {}
    exec(SOURCE, module)
    return module["handler"]

a, b = environment(), environment()
print(a({}), a({}), b({}), a({}))`, ["1 2 3 4","1 2 1 3","1 1 1 1","1 2 2 3"], 1, "Each environment has its own globals. A global counter counts per environment."],
  ["o", `def handler(event, seen=[]):
    seen.append(event)
    return len(seen)

print([handler(x) for x in "abc"])`, ["[1, 2, 3]","[1, 1, 1]","[3, 3, 3]","[0, 1, 2]"], 0, "A default value is created once and stays, like everything else in a warm environment."],
  ["o", `from urllib.parse import unquote, unquote_plus
key = "uploads/Anna+%26+Tom.jpg"
print(unquote(key) == unquote_plus(key), unquote_plus(key))`, ["True uploads/Anna & Tom.jpg","False uploads/Anna+&+Tom.jpg","False uploads/Anna & Tom.jpg","True uploads/Anna+%26+Tom.jpg"], 2, "`unquote` leaves the plus signs alone, only `unquote_plus` turns them into blanks."],
  ["o", `import copy, random
picture = random.Random(7)
copies = [copy.deepcopy(picture) for _ in range(3)]
numbers = [c.random() for c in copies]
copies[0].seed(1)
print(len(set(numbers)), copies[0].random() == copies[1].random())`, ["3 False","3 True","1 True","1 False"], 3, "Copies of a generator draw the same numbers until one of them gets a new seed."],
  ["o", `import json, datetime
def answer(result):
    try: return json.dumps(result)
    except TypeError as error: return type(error).__name__

print(answer({"n": 1}), answer({"when": datetime.date(2026, 6, 20)}), answer({1, 2}))`, ["{\"n\": 1} TypeError TypeError","{\"n\": 1} {\"when\": \"2026-06-20\"} [1, 2]","{\"n\": 1} {\"when\": \"2026-06-20\"} TypeError","TypeError TypeError TypeError"], 0, "The result of a handler has to be JSON. Convert dates and sets yourself."],
  ["o", `def cost(calls, seconds, gb):
    return round(calls * 0.20 / 1e6 + calls * seconds * gb * 0.0000166667, 3)

print(cost(3400, 0.8, 1), cost(3400, 0.4, 2), cost(3400, 0.8, 2))`, ["0.046 0.092 0.092","0.046 0.046 0.091","0.046 0.023 0.091","0.091 0.046 0.046"], 1, "Twice the memory at half the time costs the same. Twice the memory at the same time costs double."],
  ["o", `def attempts(works_at, source):
    limit = {"sync": 1, "async": 3}[source]
    for n in range(1, limit + 1):
        if n >= works_at: return n
    return "lost"

print(attempts(2, "sync"), attempts(2, "async"), attempts(4, "async"))`, ["2 2 4","1 2 3","lost 2 lost","lost 2 4"], 2, "Synchronous callers must repeat themselves, asynchronous events get three attempts."],
  ["o", `async def handler(event, context):
    return {"ok": True}

result = handler({}, None)
print(type(result).__name__)
result.close()`, ["dict","NoneType","function","coroutine"], 3, "Lambda calls the function and gets a coroutine that nobody runs. Write a normal handler and use asyncio.run inside."],
  ["o", `class Context:
    left = 10_000
    def get_remaining_time_in_millis(self): return self.left

def handler(items, context):
    done = []
    for x in items:
        if context.get_remaining_time_in_millis() < 3_000: break
        context.left -= 2_500
        done.append(x)
    return done, items[len(done):]

print(handler([1, 2, 3, 4, 5], Context()))`, ["([1, 2, 3], [4, 5])","([1, 2, 3, 4], [5])","([1, 2], [3, 4, 5])","([1, 2, 3, 4, 5], [])"], 0, "After three items 2,500 ms are left, less than the reserve. The rest is handed on."],
  ["o", `store = {"uploads/a.jpg": 1}
def handler(key):
    if not key.startswith("uploads/"): return "skipped"
    store[key.replace("uploads/", "previews/", 1)] = store[key]
    return "made"

print(handler("uploads/a.jpg"), handler("uploads/a.jpg"), handler("previews/a.jpg"), len(store))`, ["made made made 3","made made skipped 2","made made skipped 3","made skipped skipped 2"], 1, "The second run overwrites the same name, and the preview triggers nothing."],
  ["o", `busy, environments = [0, 0], 2
def invoke(now, run=5):
    for i in range(len(busy)):
        if busy[i] <= now:
            busy[i] = now + run
            return i
    return 429

print([invoke(t) for t in (0, 1, 2, 5, 6)])`, ["[0, 1, 0, 1, 0]","[0, 1, 429, 429, 0]","[0, 1, 429, 0, 1]","[0, 0, 0, 0, 0]"], 2, "With a limit of two the third simultaneous event is refused. At 5 the first environment is free again."],
  ["o", `from pathlib import PurePosixPath
def preview(key):
    p = PurePosixPath(key)
    return str(PurePosixPath("previews", *p.parts[1:]).with_suffix(".webp"))

print(preview("uploads/anna/1.final.jpg"), preview("uploads/2.png"))`, ["previews/anna/1.webp previews/2.webp","previews/uploads/anna/1.final.webp previews/uploads/2.webp","previews/1.final.webp previews/2.webp","previews/anna/1.final.webp previews/2.webp"], 3, "with_suffix replaces only the last ending. The result has a fixed name for each source."],
  ["t", "Explain the life of a Lambda environment.", "For an event without a free environment Lambda creates one: it fetches the code, starts the runtime and imports the module, so everything at module level runs. That is the init phase, and together with the first call it is the cold start. Then the handler works on one event. Afterwards the environment is frozen, its memory and /tmp stay, and the next event thaws it and runs only the handler. After some time without events, or after a new version, it is removed without notice. So I create clients at module level, keep data of one event in the handler, and store nothing important only in memory."],
  ["t", "How do you reduce cold starts of a Python function?", "First I measure: Init Duration in the REPORT line, and the imports with python -X importtime. Then I remove packages that are not needed, replace heavy ones, and import rarely used ones inside the function. More memory brings more CPU for the import. If that is not enough, SnapStart starts from a snapshot of the initialised memory, for Python 3.12 and newer; then unique ids, random seeds and connections have to be renewed after the restore. Provisioned concurrency keeps environments ready and costs money all the time. Before all this I ask whether anybody waits at all, since for events in the background a cold start does not matter."],
  ["t", "What do you have to watch out for with SnapStart?", "All environments start from the same picture of the memory, so whatever was calculated in the init phase is identical in each. Unique ids, tokens and seeds of random generators would be repeated, which can be a security problem. Connections in the picture are dead, and credentials or cached data may have expired. I therefore create such things in the handler or in hooks after the restore. It works only with published versions and aliases and not together with provisioned concurrency, EFS or large ephemeral storage. In Python caching and restoring are billed, so I check whether the function has enough cold starts to be worth it."],
  ["t", "How do you choose memory and time limit for a function?", "Memory also determines the CPU share: one full core at 1,769 MB. For functions that calculate I try several sizes, for example with Lambda Power Tuning, since more memory often makes it faster for the same price. For functions that wait for the network I take little, but leave a reserve above Max Memory Used, because the process is killed without a traceback otherwise. The time limit I set a little above the slowest normal run, not to 15 minutes, so that a hanging call is noticed early. The time limits of the HTTP and database calls are shorter than that, so that I see a clear error instead of Task timed out."],
  ["t", "A Lambda function has brought down the database. How did it happen, and what do you change?", "Each environment works on one event and holds its own connection. When many events arrive at once, Lambda starts hundreds of environments, and the database runs out of connections. A pool inside the function does not help. I limit the number by reserved concurrency, so the function never exceeds what the database can bear, and put a queue in front so that events wait instead of being refused. A proxy such as RDS Proxy shares few connections among many environments. One connection per environment is created at module level and checked before use. In the long run I ask whether a store like DynamoDB fits better."],
  ["t", "Compare ZIP, layer and container image for deploying Python functions.", "A ZIP with code and packages is the simplest form, may be 250 MB unpacked, and starts quickly. A layer is a ZIP that several functions share, for example for Pillow or a common library; it counts towards the same limit, and its version must be updated in every function, so for one function alone it is not worth it. A container image may be 10 GB, uses the usual Docker tools and suits large libraries, but you update the base image yourself. In all cases packages with compiled code must be built for Linux and the processor of the function. I pin boto3 instead of relying on the version in the runtime."],
  ["t", "What happens to errors in the different kinds of invocation?", "With a synchronous call, for example through API Gateway, the caller receives the error, and Lambda repeats nothing. With an asynchronous one, for example from S3, SNS or EventBridge, Lambda has already accepted the event; it tries the function two more times with pauses, and then discards the event or sends it to an on-failure destination, which I always configure. With sources that are polled, such as SQS and Kinesis, the message stays in the queue or stream and comes back, until it expires or goes to a dead-letter queue. In all cases events can arrive several times, so the function has to be idempotent."],
  ["t", "How do you structure a Lambda function so that it can be tested?", "The handler is only a thin shell: it reads the event, calls a normal function with normal arguments, and turns the result into the form that the source expects. The logic knows neither event nor context, so I test it like any other Python code. Dependencies such as the S3 client are passed in, and in tests I use a stub or moto. For the shell I keep real example events as JSON files and a small context object with request id and remaining time. In addition a few tests run against the deployed function in a test account, because permissions and triggers can only be checked there."],
  ["t", "When would you not use Lambda?", "When the load is high and steady, a container that is always busy is cheaper. When a job takes longer than 15 minutes or needs a GPU, Lambda is not possible. Applications with long-lived connections, large models in memory or very strict latency fit better on ECS, EKS or a machine. If the backend cannot cope with sudden growth, Lambda makes it worse unless it is limited. For processes with several steps and long waiting times I do not write a long function but use Step Functions or durable functions. Since my logic does not depend on the handler, I can change the platform later without rewriting it."],
  ["t", "Which risks does global state have in Lambda, and what is it good for?", "It is good as a cache: clients, connections, configuration and models are loaded once per environment and reused by warm calls. The risks come from the uncertain lifetime. Data of one event that is left in a global list or in /tmp can be seen by the next event, perhaps of another customer, and it can fill the memory. On the other hand it disappears without notice, and each environment has its own, so counters or locks in it are wrong. I therefore store only things that are the same for all events and can be rebuilt, give caches a time limit, and keep everything that must last in a database."],
  ["c", "A small runtime", "Write the class `Runtime(source, limit)`. `invoke(event, now, duration)` works like Lambda: it takes the free environment that was created first (free: its last call ended at or before `now`); if there is none, it creates one by running `source` (Python text) in a new dict, but never more than `limit`, otherwise it raises `Throttled`. Then it calls `handler(event)` of this environment and returns `(result, cold)`. The environment is busy until `now + duration`. If the handler raises, the exception goes on, and the environment stays usable. `count` is the number of environments.", `class Throttled(Exception): pass

class Runtime:
    def __init__(self, source, limit):
        self.source, self.count = source, 1
    def invoke(self, event, now, duration):
        module = {}
        exec(self.source, module)
        return module["handler"](event), True`, `SRC = """
n = 0
def handler(event):
    global n
    n += 1
    if event == "bad": raise ValueError("bad")
    return (event, n)
"""
r = Runtime(SRC, 2)
assert r.count == 0
assert r.invoke("a", 0, 5) == (("a", 1), True)
assert r.invoke("b", 5, 5) == (("b", 2), False), "free again at 5"
assert r.invoke("c", 6, 1) == (("c", 1), True) and r.count == 2
try: r.invoke("d", 6, 1)
except Throttled: pass
else: raise AssertionError("limit")
assert r.invoke("e", 7, 1) == (("e", 2), False), "the second one is free at 7"
assert r.invoke("f", 10, 1) == (("f", 3), False), "both free: the oldest"
try: r.invoke("bad", 20, 5)
except ValueError: pass
assert r.invoke("g", 21, 1) == (("g", 3), False), "the failed one is busy until 25, so the second"
assert r.invoke("h", 25, 1) == (("h", 5), False) and r.count == 2`, `class Throttled(Exception): pass

class Runtime:
    def __init__(self, source, limit):
        self.source, self.limit, self.environments = source, limit, []

    @property
    def count(self):
        return len(self.environments)

    def invoke(self, event, now, duration):
        env = next((e for e in self.environments if e["until"] <= now), None)
        cold = env is None
        if cold:
            if self.count >= self.limit:
                raise Throttled
            module = {}
            exec(self.source, module)
            env = {"module": module, "until": 0}
            self.environments.append(env)
        env["until"] = now + duration
        return env["module"]["handler"](event), cold`],
  ["c", "Read an S3 event", "Write `photos(event)` as a generator of `(bucket, key, size)` for the records of an S3 event. Take only records whose `eventName` starts with `ObjectCreated:`. The key is URL-encoded (blanks as `+`). Skip keys that end in `/` (folders) and keys that start with `previews/`. The same bucket and key is yielded only once, even if it comes several times; the size is that of the last record of this object, and the order is that of the first appearance. An event without `Records` (the test event of S3) yields nothing.", `def photos(event):
    for r in event["Records"]:
        yield r["s3"]["bucket"]["name"], r["s3"]["object"]["key"], r["s3"]["object"].get("size")`, `def rec(key, name="ObjectCreated:Put", size=1, bucket="lab"):
    o = {"key": key} if size is None else {"key": key, "size": size}
    return {"eventName": name, "s3": {"bucket": {"name": bucket}, "object": o}}
assert list(photos({"Event": "s3:TestEvent"})) == []
assert list(photos({"Records": [rec("uploads/Anna+%26+Tom.jpg")]})) == [("lab", "uploads/Anna & Tom.jpg", 1)]
assert list(photos({"Records": [rec("a%2Bb.jpg")]})) == [("lab", "a+b.jpg", 1)], "a real plus sign"
ev = {"Records": [rec("a.jpg", size=1), rec("b.jpg", "ObjectRemoved:Delete", None), rec("dir/"), rec("previews/a.webp"), rec("c.jpg", "ObjectCreated:CompleteMultipartUpload", 7), rec("a.jpg", size=5), rec("a.jpg", size=3, bucket="other")]}
assert list(photos(ev)) == [("lab", "a.jpg", 5), ("lab", "c.jpg", 7), ("other", "a.jpg", 3)]
import types
assert isinstance(photos({}), types.GeneratorType)`, `from urllib.parse import unquote_plus

def photos(event):
    found = {}
    for record in event.get("Records", []):
        if not record["eventName"].startswith("ObjectCreated:"):
            continue
        bucket = record["s3"]["bucket"]["name"]
        key = unquote_plus(record["s3"]["object"]["key"])
        if key.endswith("/") or key.startswith("previews/"):
            continue
        found[bucket, key] = record["s3"]["object"].get("size")
    for (bucket, key), size in found.items():
        yield bucket, key, size`],
  ["c", "Stop in good time", "Write the decorator `resumable(reserve_ms)` for a function `step(item)`. The decorated function is a handler `handler(event, context)`: `event[\"items\"]` is a list, `event.get(\"start\", 0)` the position to begin at. Before each item it asks `context.get_remaining_time_in_millis()`; if less than `reserve_ms` is left, it stops and returns `{\"done\": n, \"next\": {\"items\": items, \"start\": position}}`, where n is the number handled in this call. When all are done, `next` is None. If not even one item could be handled, raise `RuntimeError`, for otherwise it would go in circles for ever (an empty rest is no error). The original function is available as `handler.__wrapped__`.", `def resumable(reserve_ms):
    def deco(step):
        def handler(event, context):
            for item in event["items"]: step(item)
            return {"done": len(event["items"]), "next": None}
        return handler
    return deco`, `class Ctx:
    def __init__(self, left): self.left = left
    def get_remaining_time_in_millis(self): return self.left
seen = []
@resumable(1000)
def step(item):
    seen.append(item); ctx.left -= 400
event = {"items": [1, 2, 3, 4, 5]}
ctx = Ctx(2000); a = step(event, ctx)
assert seen == [1, 2, 3] and a["done"] == 3 and a["next"] == {"items": [1, 2, 3, 4, 5], "start": 3}, a
ctx = Ctx(2000); b = step(a["next"], ctx)
assert seen == [1, 2, 3, 4, 5] and b == {"done": 2, "next": None}
ctx = Ctx(999)
try: step(event, ctx)
except RuntimeError: pass
else: raise AssertionError("no progress")
assert step({"items": []}, ctx) == {"done": 0, "next": None}
assert step({"items": [1], "start": 1}, ctx) == {"done": 0, "next": None}
ctx = Ctx(1000); assert step({"items": [9]}, ctx) == {"done": 1, "next": None}, "exactly the reserve is enough"
assert step.__wrapped__.__name__ == "step" and event == {"items": [1, 2, 3, 4, 5]}`, `import functools

def resumable(reserve_ms):
    def deco(step):
        @functools.wraps(step)
        def handler(event, context):
            items, start = event["items"], event.get("start", 0)
            for position in range(start, len(items)):
                if context.get_remaining_time_in_millis() < reserve_ms:
                    if position == start:
                        raise RuntimeError("no time for a single item")
                    return {"done": position - start, "next": {"items": items, "start": position}}
                step(items[position])
            return {"done": max(0, len(items) - start), "next": None}
        return handler
    return deco`],
],
/* == end lambda-python == */
/* == s3-dynamodb-python == */
's3-dynamodb-python': [
  ["m", "Why should a browser upload photos directly to S3?", ["S3 checks the content of the photos","The bytes do not have to pass through your API, which only decides and signs","It needs no permission then","The files become smaller"], 1, "The API stays small and quick, S3 carries the load."],
  ["m", "What are folders in S3?", ["Only a way of showing keys that contain a slash","Objects of their own with rights","Partitions with a limit of 1,000 files","Links to other buckets"], 0, "So renaming a “folder” means copying every object."],
  ["m", "Which rights does the holder of a presigned GET address have?", ["All rights of the person who signed","Reading the whole bucket","Reading exactly this one object until the time is over","None, they still have to sign in"], 2, "Whoever has the address can use it, so keep the time short."],
  ["m", "You sign an address for 7 days with the temporary credentials of a Lambda role. How long is it valid?", ["7 days","For ever","15 minutes, like the function","At most until these credentials expire"], 3, "With them the signature loses its basis."],
  ["m", "A presigned PUT was made with `ContentType=\"image/jpeg\"`, and the browser sends no such header. What happens?", ["SignatureDoesNotMatch","S3 guesses the type","The file is stored as text","The upload works, the type is empty"], 0, "The header was signed too, so it must be sent exactly like this."],
  ["m", "How do you limit the size of an upload by a customer?", ["With `ExpiresIn`","With a presigned POST and the condition `content-length-range`","With a presigned PUT and `MaxSize`","With a bucket name"], 1, "S3 itself checks the policy. A PUT address has no upper limit for the size."],
  ["m", "What is the advantage of a multipart upload?", ["The file is compressed","It needs only one request","Parts run in parallel, and only a failed part is repeated","The object can be changed in part later"], 2, "`upload_file` does it by itself for larger files."],
  ["m", "What remains when a program dies in the middle of a multipart upload?", ["Nothing","An incomplete object under the key","A lock on the bucket","Parts that are invisible in normal lists and still cost money"], 3, "A lifecycle rule aborts incomplete uploads after some days."],
  ["m", "What does `put_object(..., IfNoneMatch=\"*\")` do?", ["It writes only if the key does not exist yet","It writes to all matching keys","It overwrites without a question","It deletes older versions"], 0, "If it exists, S3 answers with 412 PreconditionFailed."],
  ["m", "What decides on which partition of DynamoDB an item lies?", ["The sort key","The hash of the partition key","The size of the item","The time of writing"], 1, "The sort key orders the items inside of one partition key."],
  ["m", "Which operation reads several neighbouring items of one partition key?", ["get_item","scan","query","batch_write_item"], 2, "With a condition on the sort key such as begins_with or between."],
  ["m", "What does a `FilterExpression` save?", ["Read units","The need for keys","Time in the database","Only network traffic: everything was already read and is paid for"], 3, "The filter is applied after reading."],
  ["m", "In which order do you design a table for DynamoDB?", ["First the questions, then the keys","First the attributes, then the questions","First the indexes, then the partition key","It does not matter, keys can be changed at any time"], 0, "A forgotten question often means a new index or a new table."],
  ["m", "What happens with `put_item(Item={\"price\": 12.9})` via `Table`?", ["12.9 is stored as text","TypeError: floats are not supported, use Decimal","It is rounded to 13","It is stored as binary"], 1, "Take `Decimal(\"12.90\")`, made from a text."],
  ["m", "Why does one write `#s` for `status` in expressions?", ["It is shorter","It makes the query faster","`status` is a reserved word, so its name is given separately","Because of upper and lower case"], 2, "The real name stands in ExpressionAttributeNames."],
  ["m", "What does ConditionalCheckFailedException mean?", ["The table is overloaded","The expression is written wrongly","The item is too large","The condition was not met, and nothing was written"], 3, "It is a normal answer, for example “sold out” or “somebody was faster”."],
  ["m", "What is the idea of single-table design?", ["Items that are read together lie under the same partition key, whatever their kind","There is only one table per AWS account","Every customer gets a table","All attributes are stored in one JSON text"], 0, "One query then replaces what would be a join in SQL."],
  ["m", "What is a sparse index?", ["An index with few partitions","An index that contains only the items that have its key attributes","An index that is updated only at night","An index without a sort key"], 1, "Ideal for “all open orders”: remove the attribute when they are done."],
  ["m", "Which partition key leads to a hot partition?", ["The customer id","A random UUID","Today’s date, for all writes of the day","The album id"], 2, "All writes go to one place, and one partition manages only about 1,000 per second."],
  ["m", "`batch_write_item` answers with status 200. What must you still check?", ["The ETag","The region","The number of indexes","`UnprocessedItems`, which have to be sent again"], 3, "`batch_writer()` of the Table resource does this by itself."],
  ["o", `objects = {"uploads/anna/1.jpg": 1, "uploads/anna/2.jpg": 1, "uploads/annabel/1.jpg": 1}
print(len([k for k in objects if k.startswith("uploads/anna")]), len([k for k in objects if k.startswith("uploads/anna/")]))`, ["2 2","3 3","3 2","2 3"], 2, "A prefix is only the beginning of a text. Without the final slash Annabel’s photos belong to it too."],
  ["o", `import hashlib
parts = [b"a" * 5, b"b" * 5]
whole = hashlib.md5(b"".join(parts)).hexdigest()
etag = hashlib.md5(b"".join(hashlib.md5(p).digest() for p in parts)).hexdigest() + f"-{len(parts)}"
print(etag == whole, etag[-2:], len(etag))`, ["True -2 34","False -2 34","False -5 32","True b5 32"], 1, "After a multipart upload the ETag is a hash of hashes with the number of parts."],
  ["o", `store = {"k": ("[1]", "e1")}
def put(key, data, tag, if_match=None, if_none=None):
    old = store.get(key)
    if if_none == "*" and old: return 412
    if if_match and (not old or old[1] != if_match): return 412
    store[key] = (data, tag)
    return 200

print(put("k", "[1,2]", "e2", if_match="e1"), put("k", "[1,3]", "e3", if_match="e1"), put("k", "[]", "e4", if_none="*"), store["k"][0])`, ["200 412 412 [1,2]","200 200 412 [1,3]","200 412 200 []","412 412 412 [1]"], 0, "The second writer still knows e1, so it is refused, and nothing is lost."],
  ["o", `from decimal import Decimal
print(Decimal("12.90") * 3, Decimal(12.9) == Decimal("12.9"), 0.1 + 0.2 == 0.3)`, ["38.7 True False","38.70 True True","38.7 False False","38.70 False False"], 3, "From the float comes its inexact value. So make a Decimal from a text."],
  ["o", `rows = sorted(["ORDER#2026-04", "PROFILE", "ALBUM#7", "ORDER#2026-12", "ORDER#2026-9"])
print([r for r in rows if r.startswith("ORDER#")][::-1])`, ["['ORDER#2026-12', 'ORDER#2026-9', 'ORDER#2026-04']","['ORDER#2026-9', 'ORDER#2026-12', 'ORDER#2026-04']","['ORDER#2026-04', 'ORDER#2026-9', 'ORDER#2026-12']","['PROFILE', 'ORDER#2026-9', 'ORDER#2026-12']"], 1, "Sort keys are compared as text. Months and numbers therefore need leading zeros."],
  ["o", `stock = {"left": 1}
def naive(seen): stock["left"] = seen - 1; return "ok"
def safe():
    if stock["left"] < 1: return "sold out"
    stock["left"] -= 1
    return "ok"

a = b = stock["left"]
print(naive(a), naive(b), stock["left"], end=" ")
stock["left"] = 1
print(safe(), safe(), stock["left"])`, ["ok ok -1 ok sold out 0","ok sold out 0 ok sold out 0","ok ok 0 ok sold out 0","ok ok 0 ok ok -1"], 2, "The naive version sells one frame twice, and the stock does not even show it."],
  ["o", `def scan(items, wanted, page=4):
    for start in range(0, len(items), page):
        yield [i for i in items[start:start + page] if wanted(i)]

pages = list(scan(list(range(12)), lambda n: n > 9))
print([len(p) for p in pages])`, ["[2]","[4, 4, 4]","[2, 0, 0]","[0, 0, 2]"], 3, "The filter works per page after reading. Empty pages are not the end."],
  ["o", `orders = [{"id": 1, "open_since": "06-20"}, {"id": 2}, {"id": 3, "open_since": "06-18"}]
index = sorted((o["open_since"], o["id"]) for o in orders if "open_since" in o)
del orders[0]["open_since"]
again = sorted((o["open_since"], o["id"]) for o in orders if "open_since" in o)
print([i for _, i in index], [i for _, i in again])`, ["[3, 1] [3]","[1, 3] [3]","[1, 2, 3] [2, 3]","[3, 1] [3, 1]"], 0, "Whoever loses the key attribute of the index leaves the index."],
  ["o", `left, rounds = list(range(60)), 0
def batch(items):
    assert len(items) <= 25
    return items[20:]                 # the service manages only 20 at a time

while left:
    left = batch(left[:25]) + left[25:]
    rounds += 1
print(rounds)`, ["60","3","2","4"], 1, "60 items, 20 per round, and the unprocessed ones go in again. Without this loop 40 items would be missing."],
  ["o", `import random
random.seed(3)
shards = {n: 0 for n in range(10)}
for _ in range(1000):
    shards[random.randrange(10)] += 1
print(sum(shards.values()), max(shards.values()) < 200)`, ["100 True","1000 False","1000 True","10000 True"], 2, "No shard gets much more than a tenth of the writes. For reading you add all ten."],
  ["o", `import math
size = 40 * 1024 ** 3
def parts(chunk): return math.ceil(size / chunk)
MB = 1024 ** 2
print(parts(8 * MB), parts(8 * MB) <= 10_000, parts(4 * MB) <= 10_000)`, ["5000 True False","5120 True True","5120 False False","5120 True False"], 3, "At most 10,000 parts are allowed. With 4 MB it would be 10,240, and below 5 MB parts are not allowed anyway."],
  ["o", `item = {"PK": "USER#anna", "SK": "PROFILE", "name": "Anna", "city": "Bonn"}
def put_item(table, new): table[new["PK"], new["SK"]] = new
def update_item(table, key, **changes): table[key] = table[key] | changes

table = {}
put_item(table, item)
update_item(table, ("USER#anna", "PROFILE"), city="Rome")
a = len(table["USER#anna", "PROFILE"])
put_item(table, {"PK": "USER#anna", "SK": "PROFILE", "city": "Oslo"})
print(a, len(table["USER#anna", "PROFILE"]), "name" in table["USER#anna", "PROFILE"])`, ["4 3 False","4 4 True","5 4 True","4 3 True"], 0, "put_item replaces the whole item, so the name is gone. update_item changes single attributes."],
  ["t", "How do you let users upload files safely to S3?", "The browser asks my API, which checks the user and the album. It then creates a presigned POST for a key that I choose, with a short validity and a policy: exact key or prefix, content type, and a range for the size, which S3 enforces. The bucket allows only the origin of my page by CORS and is otherwise private. The file lands in a separate prefix or bucket for unchecked uploads. An event starts a function that opens the file, checks the real type and the dimensions, writes it anew and moves it to the visible area. Unchecked files are deleted by a lifecycle rule, and users never see the raw upload of others."],
  ["t", "What is a presigned URL technically, and what are its limits?", "It is an ordinary address with a signature in the query part. My program calculates it with its credentials over method, host, key, signed headers, time and expiry, without a call to AWS. S3 repeats the calculation and checks whether the signer has the right at this moment. So an address can be created for a missing object or without permission, and the error comes later. Whoever holds the address can use it as often as they like until it expires. The maximum is seven days, but not longer than the credentials it was signed with, which matters for roles. For many files or viewers I use CloudFront with signed cookies."],
  ["t", "Explain optimistic locking with S3 and DynamoDB.", "Instead of locking a record I read it together with a mark of its state, change it in memory, and write it under the condition that the mark is still the same. In S3 the mark is the ETag and the condition IfMatch; in DynamoDB it is usually a version number in the item and a ConditionExpression. If somebody was faster, the write is refused, with 412 or ConditionalCheckFailedException, and nothing is lost: I read again, apply my change again and retry a limited number of times. It suits situations with few conflicts. For simple counters an update expression that calculates in the database is even better."],
  ["t", "How do you design a table for DynamoDB?", "I start with a list of all questions the application has to answer, with their frequency and size. For each I look for a key so that it becomes a get_item or a query. The partition key should have many different values and spread the load, the sort key orders what belongs together and allows prefixes and ranges. Things that are read together get the same partition key, even if they are of different kinds. For further questions I add a global secondary index, preferably a sparse one. Then I check the limits: 400 KB per item, 1,000 writes per second on one partition. If the questions are open or need joins and sums, I choose a relational database."],
  ["t", "What is the difference between query and scan, and why do filters not help?", "A query names one partition key and optionally a condition on the sort key, and reads only the neighbouring items that match. A scan reads the entire table page by page. A FilterExpression is applied to both only after reading, so it reduces what is sent over the network but not the consumed read units nor much of the time. In addition, pages of up to 1 MB are filtered one by one, so a page may be empty although more follow, and Limit counts items that were read, not returned. So a frequent question with a filter is a sign that a key or an index is missing."],
  ["t", "What are the pros and cons of single-table design?", "All kinds of items of a service lie in one table with neutral key names, and what is read together shares the partition key. The advantage is that one query delivers a complete page, that there are few round trips and that capacity is shared. The price is that the table is hard to understand, that new questions may require rewriting keys, and that reports need an export. I use it when several kinds of items are really loaded together and the questions are stable. Otherwise several tables are easier to read and cost nothing extra. In code I hide the keys behind small functions, so that nobody builds them by hand."],
  ["t", "What can go wrong with global secondary indexes?", "They are updated asynchronously, so right after writing the index may not contain the change yet, and strongly consistent reads are not possible. Each index costs storage and writes; if it is limited in capacity, it can even slow down the writes to the main table. A badly chosen partition key, such as a status with three values, makes the index hot. If I project only the keys, I need another read for the remaining attributes. On the other hand items without the index key do not appear in it, which I use on purpose for sparse indexes. Since November 2025 the keys may consist of several attributes, so fewer glued columns are needed."],
  ["t", "A shop sold the last item twice. The table is in DynamoDB. How do you fix it?", "The program apparently reads the stock, checks it in Python and writes the new value. Between reading and writing a second request can do the same. I replace it with a single update_item that subtracts in the update expression and has the condition that the stock is at least the ordered quantity. DynamoDB carries out both as one step, so the second request receives ConditionalCheckFailedException, which I turn into the message “sold out”. If the order itself must be stored at the same time, I use transact_write_items with the update and a put of the order with attribute_not_exists, so a repeated request does not subtract twice."],
  ["t", "How do you upload a file of 100 GB reliably?", "With a multipart upload, for a single put accepts only 5 GB. In Python upload_file does the work: it splits the file, sends parts in several threads and repeats failed ones. I choose the size of the parts so that there are fewer than 10,000, here for example 64 MB, and the number of threads according to the line. If the process must be able to continue after a restart, I store the upload id and ask S3 with list_parts what has arrived. I send a checksum such as SHA-256 and compare it, since the ETag of such an object is not the MD5 of the file. A lifecycle rule removes incomplete uploads."],
  ["t", "When do you choose DynamoDB and when PostgreSQL?", "DynamoDB fits when the questions are known and go by key, when load is large or varies strongly, and when nobody wants to operate a server: sessions, shopping carts, events, states of devices, or data for Lambda functions, which have no trouble with connections there. PostgreSQL fits when questions change, when joins, sums and reports are needed, when many rules between tables have to hold, or simply when the data fits on one machine, which is usually true. It is more flexible and everybody knows SQL. Often both are used: the relational database for the core, DynamoDB for a part with a very high load."],
  ["c", "Conditional update", "Write `update(table, key, change, attempts=3)` for a table (dict) with items that carry a `version`. `table.get(key)` returns a **copy** of the item or None, `table.put(key, item, expected)` writes only if the stored version equals `expected` (None: the item must not exist) and otherwise raises `Conflict`. Read the item, call `change(item)` (with `{}` if it does not exist), which returns the new item, write it with a version one higher (the first is 1), and return it. On a conflict start again with reading; after `attempts` conflicts let `Conflict` through. If `change` returns None, write nothing and return None.", `class Conflict(Exception): pass

def update(table, key, change, attempts=3):
    new = change(table.get(key))
    table.put(key, new, None)
    return new`, `class Table:
    def __init__(self): self.d, self.before, self.puts = {}, [], 0
    def get(self, key): return dict(self.d[key]) if key in self.d else None
    def put(self, key, item, expected):
        if self.before: self.before.pop(0)()
        self.puts += 1
        old = self.d.get(key)
        if (old and old["version"]) != expected: raise Conflict(key)
        self.d[key] = dict(item)
t = Table()
add = lambda n: lambda item: {**item, "photos": item.get("photos", []) + [n]}
assert update(t, "album", add(1)) == {"photos": [1], "version": 1}
assert update(t, "album", add(2)) == {"photos": [1, 2], "version": 2}
def other(): t.d["album"] = {"photos": [1, 2, 99], "version": t.d["album"]["version"] + 1}
t.before = [other]
assert update(t, "album", add(3)) == {"photos": [1, 2, 99, 3], "version": 4}, "nothing of the other one is lost"
assert t.d["album"]["photos"] == [1, 2, 99, 3]
t.before = [other] * 3; t.puts = 0
try: update(t, "album", add(4))
except Conflict: assert t.puts == 3
else: raise AssertionError("must give up")
t.before, t.puts = [], 0
assert update(t, "album", lambda item: None) is None and t.puts == 0
t.before = [lambda: t.d.__setitem__("new", {"photos": [7], "version": 1})]
assert update(t, "new", add(8)) == {"photos": [7, 8], "version": 2}, "somebody else created it"`, `class Conflict(Exception): pass

def update(table, key, change, attempts=3):
    for attempt in range(1, attempts + 1):
        old = table.get(key)
        version = old["version"] if old else None
        new = change(old or {})
        if new is None:
            return None
        new = {**new, "version": (version or 0) + 1}
        try:
            table.put(key, new, version)
            return new
        except Conflict:
            if attempt == attempts:
                raise`],
  ["c", "Typed values", "Write `to_dynamo(value)` and `from_dynamo(value)`. The first turns Python values into the form of the client: str → `{\"S\": …}`, bool → `{\"BOOL\": …}`, None → `{\"NULL\": True}`, int and Decimal → `{\"N\": text}`, bytes → `{\"B\": …}`, list → `{\"L\": […]}`, dict → `{\"M\": {…}}`, a non-empty set of str → `{\"SS\": sorted list}`, a non-empty set of numbers → `{\"NS\": list of texts, sorted by value}`. A float, an empty set and everything else is a TypeError. The second goes back; numbers become int if they are whole, otherwise Decimal.", `def to_dynamo(value):
    return {"S": str(value)}
def from_dynamo(value):
    return value["S"]`, `from decimal import Decimal
cases = {"a": {"S": "a"}, 7: {"N": "7"}, Decimal("12.90"): {"N": "12.90"}, True: {"BOOL": True}, None: {"NULL": True}, b"x": {"B": b"x"}, frozenset({"b", "a"}): {"SS": ["a", "b"]}, frozenset({10, 9}): {"NS": ["9", "10"]}}
for value, want in cases.items(): assert to_dynamo(value) == want, value
item = {"name": "Anna", "tags": {"x", "y"}, "orders": [1, Decimal("2.5"), {"ok": False}], "none": None}
wire = to_dynamo(item)
assert wire == {"M": {"name": {"S": "Anna"}, "tags": {"SS": ["x", "y"]}, "orders": {"L": [{"N": "1"}, {"N": "2.5"}, {"M": {"ok": {"BOOL": False}}}]}, "none": {"NULL": True}}}
assert from_dynamo(wire) == item
assert type(from_dynamo({"N": "3"})) is int and type(from_dynamo({"N": "3.5"})) is Decimal and from_dynamo({"NS": ["1", "2"]}) == {1, 2}
assert from_dynamo(to_dynamo(True)) is True and from_dynamo({"B": b"q"}) == b"q"
for wrong in (1.5, set(), object(), [1.5], {"a": 2.0}, {1, "a"}):
    try: to_dynamo(wrong)
    except TypeError: pass
    else: raise AssertionError(f"{wrong!r} must be refused")`, `from decimal import Decimal

def to_dynamo(value):
    if value is None: return {"NULL": True}
    if isinstance(value, bool): return {"BOOL": value}
    if isinstance(value, str): return {"S": value}
    if isinstance(value, (int, Decimal)): return {"N": str(value)}
    if isinstance(value, bytes): return {"B": value}
    if isinstance(value, list): return {"L": [to_dynamo(v) for v in value]}
    if isinstance(value, dict): return {"M": {k: to_dynamo(v) for k, v in value.items()}}
    if isinstance(value, (set, frozenset)) and value:
        if all(isinstance(v, str) for v in value): return {"SS": sorted(value)}
        if all(isinstance(v, (int, Decimal)) for v in value): return {"NS": [str(v) for v in sorted(value)]}
    raise TypeError(f"not supported: {value!r}")

def number(text):
    n = Decimal(text)
    return int(n) if n == n.to_integral_value() else n

def from_dynamo(value):
    (kind, v), = value.items()
    if kind == "NULL": return None
    if kind == "N": return number(v)
    if kind == "L": return [from_dynamo(x) for x in v]
    if kind == "M": return {k: from_dynamo(x) for k, x in v.items()}
    if kind == "SS": return set(v)
    if kind == "NS": return {number(x) for x in v}
    return v`],
  ["c", "Batches with leftovers", "Write `write_all(write, items, size=25, attempts=5, sleep=...)`. `write(list)` accepts at most `size` items and returns the list of those that were not processed. Send all items (any iterable, also a generator) and put unprocessed ones in front of the next batch, filled up with new ones. Before each call that follows a call with leftovers, pause `sleep(0.05 * 2 ** n)`, where n counts the calls with leftovers in a row, starting with 0. If `attempts` calls in a row process nothing at all, raise `RuntimeError`. Return the number of calls. Never call `write` with an empty list.", `import time
def write_all(write, items, size=25, attempts=5, sleep=time.sleep):
    write(list(items))
    return 1`, `stored, slept = [], []
def good(batch):
    assert 1 <= len(batch) <= 25; stored.extend(batch); return []
assert write_all(good, (n for n in range(60)), sleep=slept.append) == 3
assert stored == list(range(60)) and slept == []
assert write_all(good, [], sleep=slept.append) == 0
stored.clear(); sizes = []
def half(batch):
    sizes.append(len(batch)); stored.extend(batch[:2]); return batch[2:]
assert write_all(half, range(7), size=4, sleep=slept.append) == 4
assert sorted(stored) == list(range(7)) and stored[:4] == [0, 1, 2, 3], stored
assert sizes == [4, 4, 3, 1] and slept == [0.05, 0.1, 0.2], (sizes, slept)
calls = []
def dead(batch): calls.append(1); return batch
try: write_all(dead, range(3), attempts=3, sleep=lambda s: None)
except RuntimeError: assert len(calls) == 3
else: raise AssertionError("must give up")`, `import time
from itertools import islice

def write_all(write, items, size=25, attempts=5, sleep=time.sleep):
    source, left = iter(items), []
    calls = in_a_row = nothing = 0
    while True:
        batch = left + list(islice(source, size - len(left)))
        if not batch:
            return calls
        if left:
            sleep(0.05 * 2 ** (in_a_row - 1))
        left = list(write(batch))
        calls += 1
        in_a_row = in_a_row + 1 if left else 0
        nothing = nothing + 1 if len(left) == len(batch) else 0
        if nothing == attempts:
            raise RuntimeError(f"{len(left)} items cannot be written")`],
],
/* == end s3-dynamodb-python == */
/* == sqs-eventbridge-python == */
'sqs-eventbridge-python': [
  ["m", "What does `receive_message` do with the message in SQS?", ["It removes it","It makes it invisible for others for a while","It copies it into the dead-letter queue","It locks the queue"], 1, "Only delete_message removes it for good."],
  ["m", "A worker crashes after receiving and before deleting. What happens?", ["The message is lost","SQS starts the worker again","After the visibility timeout another worker can receive it","The message is moved to the front of a FIFO queue"], 2, "So a crash loses nothing, but the work may be done twice."],
  ["m", "What is long polling?", ["Messages that are stored for longer","A worker that never ends","A larger batch","A request that waits up to 20 seconds until a message arrives"], 3, "Fewer empty answers, lower cost, and quicker at the same time."],
  ["m", "How many messages does one `receive_message` return at most?", ["10","1","100","1,000"], 0, "MaxNumberOfMessages goes from 1 to 10."],
  ["m", "What does a standard queue promise?", ["Exactly once, in order","At least once, roughly in order","At most once","At least once, strictly in order"], 1, "So a consumer has to cope with doubles and with a changed order."],
  ["m", "Which key do you use to recognise that a bill was already written?", ["The MessageId","The ReceiptHandle","One from the content, such as `bill#81`","The time of receiving"], 2, "If the sender itself sends twice, the message ids differ."],
  ["m", "Why does the entry “in progress” in the idempotency table need an expiry time?", ["To save storage","DynamoDB demands it","For the statistics","Otherwise nobody would ever do the work if the worker crashed after writing it"], 3, "A little longer than the work takes is right."],
  ["m", "What happens if the visibility timeout is too short?", ["A second worker receives the message while the first is still at it","The message is deleted too early","SQS returns an error to the first one","The queue becomes slower"], 0, "Two workers then do the same thing. Extend it or choose it longer."],
  ["m", "What is a dead-letter queue?", ["A queue for deleted messages","A queue for messages that have failed too often","A queue that nobody may read","A backup in another region"], 1, "maxReceiveCount determines after how many deliveries a message moves there."],
  ["m", "Which alarm belongs to every dead-letter queue?", ["Older than one day","More than 1,000 messages","More than 0 messages","Fewer than 1 message"], 2, "Each message in it is work that was not done."],
  ["m", "Lambda reads a batch of ten, one record fails, and the function raises. What comes back (without partial responses)?", ["Only the failed one","Nothing","The failed one and all after it","All ten"], 3, "Without ReportBatchItemFailures there is only all or nothing."],
  ["m", "What must a function return so that only message m4 is repeated?", ["`{\"batchItemFailures\": [{\"itemIdentifier\": \"m4\"}]}`","`{\"failed\": [\"m4\"]}`","`[\"m4\"]`","`{\"statusCode\": 500, \"id\": \"m4\"}`"], 0, "And the setting ReportBatchItemFailures must be on."],
  ["m", "Why does each receiver get a queue of its own behind SNS?", ["SNS can only write to one queue","A message that one receiver deletes would be missing for the others, and each may be down on its own","Because of the price","So that the order is right"], 1, "Fan-out: one topic, several queues."],
  ["m", "The body from the queue behind SNS looks like `{\"Type\": \"Notification\", \"Message\": \"{…}\"}`. Why?", ["The message is damaged","It was sent twice","Raw message delivery is off, so SNS has packed it into an envelope","It comes from a FIFO topic"], 2, "Either switch it on, or call json.loads twice."],
  ["m", "How does EventBridge decide where an event goes?", ["By the order of the targets","By the sender’s address","At random, for even load","By rules whose patterns are compared with the event"], 3, "All fields of a pattern must fit, and within a list one value is enough."],
  ["m", "`put_events` returns status 200. What do you check?", ["`FailedEntryCount`","`Retry-After`","`ETag`","Nothing, 200 means all were accepted"], 0, "Single entries can be refused although the call succeeded."],
  ["m", "What does the MessageGroupId do in a FIFO queue?", ["It encrypts the message","Within a group the order is strict, different groups run side by side","It sets the size of the batch","It names the receiver"], 1, "With a single group for all, everything goes one by one."],
  ["m", "What does the deduplication of a FIFO queue protect against?", ["Against a second processing after a crash","Against wrong contents","Against the same message being sent twice within five minutes","Against too many receivers"], 2, "The consumer must still be idempotent."],
  ["m", "A photo of 8 MB is to be processed through a queue. How?", ["Split it into eight messages","Compress it to 1 MB","Send it as base64","Store it in S3 and send only the key"], 3, "Claim check: the message says where the thing lies."],
  ["m", "Which number shows best whether the workers keep up?", ["The age of the oldest message","The number of queues","The size of the messages","The number of messages sent"], 0, "10,000 messages can be two seconds or two days of work."],
  ["o", `messages = {"m1": 0}                      # id -> visible from
def receive(now):
    got = [m for m, t in messages.items() if t <= now]
    for m in got: messages[m] = now + 30
    return got

print(receive(0), receive(10), receive(30), receive(59))`, ["['m1'] ['m1'] ['m1'] ['m1']","['m1'] [] [] []","['m1'] [] ['m1'] []","['m1'] [] ['m1'] ['m1']"], 2, "Invisible until 30, then received again and invisible until 60."],
  ["o", `def lambda_deletes(ids, answer):
    keep = {f["itemIdentifier"] for f in (answer or {}).get("batchItemFailures", [])}
    return [i for i in ids if i not in keep]

ids = ["a", "b", "c"]
print(lambda_deletes(ids, None), lambda_deletes(ids, {"batchItemFailures": [{"itemIdentifier": "b"}]}))`, ["[] ['a', 'c']","['a', 'b', 'c'] ['a', 'c']","['a', 'b', 'c'] ['b']","[] ['b']"], 1, "If the function returns nothing, all were successful. Swallowed errors are lost this way."],
  ["o", `import json
order = {"id": 81}
body = json.dumps({"Type": "Notification", "Message": json.dumps(order)})
once = json.loads(body)["Message"]
print(type(once).__name__, json.loads(once)["id"])`, ["str 81","dict 81","str {\"id\": 81}","bytes 81"], 0, "The inner JSON is a text and has to be parsed a second time."],
  ["o", `done, bills = set(), []
def worker(order):
    key = f"bill#{order['id']}"
    if key in done: return "skip"
    bills.append(order["id"])
    done.add(key)
    return "bill"

print([worker({"id": n}) for n in (81, 82, 81)], len(bills))`, ["['bill', 'bill', 'bill'] 3","['bill', 'skip', 'skip'] 1","['skip', 'skip', 'skip'] 0","['bill', 'bill', 'skip'] 2"], 3, "The second delivery of 81 finds the key."],
  ["o", `def pauses(receives, base=30, cap=900):
    return [min(cap, base * 2 ** n) for n in range(1, receives + 1)]
print(pauses(6))`, ["[30, 60, 120, 240, 480, 900]","[60, 120, 180, 240, 300, 360]","[60, 120, 240, 480, 900, 900]","[60, 120, 240, 480, 960, 1920]"], 2, "The pause doubles with each delivery up to a cap of 15 minutes."],
  ["o", `def fits(event, pattern):
    return all(event.get(k) in allowed for k, allowed in pattern.items())

p = {"type": ["paid", "refunded"], "country": ["DE"]}
print(fits({"type": "paid", "country": "DE"}, p), fits({"type": "paid", "country": "CH"}, p), fits({"type": "refunded"}, p), fits({"type": "x"}, {}))`, ["True False False True","True True False False","True False True True","True False False False"], 0, "AND between the fields, OR within a list. An empty pattern in this little model fits everything."],
  ["o", `sent = []
def fifo_send(body, dedup, now, seen={}):
    if dedup in seen and now - seen[dedup] < 300: return
    seen[dedup] = now
    sent.append(body)

for now in (0, 100, 299, 300, 700): fifo_send("order 81", "81-paid", now)
print(len(sent))`, ["1","3","5","2"], 1, "Accepted at 0, at 300 and at 700. The window is only five minutes long."],
  ["o", `from collections import defaultdict
queue = [("A", 1), ("A", 2), ("B", 1), ("A", 3), ("C", 1)]
busy, batch = set(), []
for group, n in queue:                    # one message per group, three workers
    if group not in busy and len(batch) < 3:
        busy.add(group); batch.append((group, n))
print(batch)`, ["[('A', 1), ('A', 2), ('B', 1)]","[('A', 1), ('A', 2), ('A', 3)]","[('A', 1), ('B', 1)]","[('A', 1), ('B', 1), ('C', 1)]"], 3, "While A1 is in work, the other messages of A wait. Other groups go on."],
  ["o", `entries = ["o1", "o2", "o3"]
answer = {"FailedEntryCount": 1, "Entries": [{"EventId": "x"}, {"ErrorCode": "ThrottlingException"}, {"EventId": "y"}]}
print([e for e, r in zip(entries, answer["Entries"]) if "ErrorCode" in r])`, ["['o1', 'o3']","[]","['o2']","['ThrottlingException']"], 2, "The results stand at the same position as the entries of the request."],
  ["o", `work, visibility = 20, 60
late = [n for n in range(1, 11) if n * work > visibility]     # ten messages one after another
print(late[0], len(late))`, ["4 7","3 8","4 6","10 1"], 0, "The clock runs for all ten from receiving on. From the fourth on the work ends too late."],
  ["o", `day = 24 * 3600
print(day // 1, day // 20, round(day / 20 / day * 100))`, ["86400 4320 20","1440 72 5","86400 4320 5","86400 1728000 5"], 2, "One question per second against one every 20 seconds: five per cent of the requests."],
  ["o", `deliveries, dlq = 0, []
def deliver(message, max_receives=3):
    global deliveries
    received = 0
    while True:
        if received >= max_receives:
            dlq.append(message); return
        received += 1; deliveries += 1
        if message != "poison": return

for m in ("a", "poison", "b"): deliver(m)
print(deliveries, dlq)`, ["3 ['poison']","5 ['poison']","6 ['poison']","5 []"], 1, "One attempt each for a and b, three for the poison, then it is moved out of the way."],
  ["t", "Describe the life of a message in SQS.", "The sender stores it with send_message. A worker receives it, preferably with long polling and in batches; from now on it is invisible for the visibility timeout, and the worker holds a receipt handle. When the work is done, it deletes the message with this handle. If it crashes or takes too long, the message becomes visible again and is received by another worker, so its receive count grows. After the configured number of receives SQS moves it to the dead-letter queue. If nobody deletes it, it disappears after the retention period, four days by default and 14 at most. Hence the work can happen more than once."],
  ["t", "How do you make a consumer idempotent?", "First I check whether the operation can be formulated so that repeating does no harm, for example setting a state or writing to a fixed key. If not, I derive a key from the content of the message, such as the order number and the kind of work. Before working I store it with a condition that it does not exist yet; whoever succeeds does the work, then marks it as done, possibly with the result. An entry in progress expires after a short time, so a crash does not block for ever. If the work is a change in a database, I write the key in the same transaction, which closes the remaining gap. For external calls I pass the key on as an idempotency key."],
  ["t", "How do you choose the visibility timeout?", "It has to be longer than the slowest normal processing, including the time that messages of a batch wait for their turn, because the clock starts for all at receiving. If it is too short, several workers do the same work; if it is too long, a message waits unnecessarily after a crash. For Lambda AWS recommends six times the function time limit. When the duration varies strongly, I choose a short one and extend it regularly while working by change_message_visibility. With the same call I implement growing pauses between attempts. In addition the consumer is idempotent, so a wrong estimate has no bad consequences."],
  ["t", "Explain partial batch responses for Lambda with SQS.", "Lambda reads messages in batches and calls the function once for each. By default success means that all are deleted, and an exception means that none is, so one bad message causes the good ones to be repeated and in the end to land in the dead-letter queue. If I switch on ReportBatchItemFailures, I catch errors per record and return a list batchItemFailures with the ids of the failed messages. Lambda deletes the others. An empty list means complete success. With FIFO queues I must stop at the first error and report this and all following messages, so that the order stays right. Powertools offers a BatchProcessor for it."],
  ["t", "Compare SQS, SNS and EventBridge.", "SQS is a queue: it stores messages until one consumer has processed and deleted them; it decouples and buffers. SNS distributes a message immediately to all subscribers, with very high throughput and simple filters, but it does not keep messages for later. EventBridge distributes as well, but by rules that look into the content; it also receives events of AWS services and partners, has an archive with replay and a scheduler, and is somewhat slower. I usually combine them: a distributor in front, and behind it a queue with a dead-letter queue for each receiver, so that every receiver can fail and catch up on its own."],
  ["t", "When do you use a FIFO queue, and what does it cost you?", "When the order of messages about the same object matters and cannot be repaired by version numbers, for example bookings of an account. The message group id determines what has to stay in order; I choose the smallest sensible unit, such as the account, since only different groups are processed in parallel. The price is lower throughput than with a standard queue, and that a failing message holds up its whole group until it reaches the dead-letter queue. The deduplication prevents double sending within five minutes, but not double processing after a crash. So idempotent work is needed here too. Often a standard queue with versions is enough."],
  ["t", "Your dead-letter queue contains 500 messages in the morning. What do you do?", "First I look at a few messages and at the logs with their ids to see whether it is one cause or several. I distinguish data errors, such as a missing field, from passing faults, such as a database that was down. In the second case I can send all back by redrive as soon as the cause is gone. For data errors I repair the consumer or the producer first, add a test with one of these messages, deploy, and then send them back, slowly, so that they do not overload anything. Since the consumer is idempotent, messages that were half processed do no harm. I check that the retention is long enough, and why the alarm did not come earlier."],
  ["t", "How do you make sure that an event is sent if and only if the order was stored?", "A database transaction and a call to a messaging service cannot be combined, so one of the two can happen alone if the process crashes in between. I use the outbox pattern: the event is written into a table in the same transaction as the order, and a separate process reads this table, sends the event and marks it as sent. If it crashes after sending, the event goes out twice, therefore consumers are idempotent. With DynamoDB the stream of the table takes over the role of the outbox and passes changes on to Lambda or EventBridge Pipes. After sending batches I check the failed entries, since the call itself reports success."],
  ["t", "Which metrics and alarms do you set up for a queue-based system?", "The most important one is the age of the oldest message, because it shows directly how far processing lags behind; the alarm lies at the delay that the business can accept. For the dead-letter queue the alarm is more than zero. In addition I watch the number of visible messages and of messages in progress, the rate of errors and the duration of the workers, and throttling. The length of the queue alone I use only for scaling, divided by the number of workers. For tracing I send a correlation id in each message and write it into every log line, so that the way of an order can be followed through all services."],
  ["t", "How do you shut down a worker that reads from SQS without damage?", "On SIGTERM I only set a flag. The loop finishes the messages it has already received, deletes them and does not ask for new ones. For this the platform must grant enough time, longer than a batch takes, for example 60 to 120 seconds on ECS. If the time is not sufficient, I return the messages not yet begun with change_message_visibility to zero, so that others can take them at once. Even if the process is killed hard, nothing is lost, since undeleted messages reappear after the visibility timeout. Long polling should not delay the end: a wait of at most 20 seconds has to be included in the calculation."],
  ["c", "A queue with a clock", "Write the class `Queue(visibility=30, max_receives=3)`. `send(body)` stores a message. `receive(now)` returns `(body, ticket)` of the oldest visible message, or None; it becomes invisible until `now + visibility` (at exactly this time it is visible again). A message that has already been received `max_receives` times and would be handed out again goes into the list `dead` instead, and the next one is looked at. `delete(ticket)` removes the message and returns True, but only with the ticket of its last delivery, otherwise False. `extend(ticket, until)` sets the end of the invisibility and returns True or False in the same way. `len(queue)` counts all messages that are neither deleted nor dead.", `class Queue:
    def __init__(self, visibility=30, max_receives=3):
        self.items, self.dead = [], []
    def send(self, body): self.items.append(body)
    def receive(self, now): return (self.items.pop(0), 1) if self.items else None
    def delete(self, ticket): return True
    def extend(self, ticket, until): return True
    def __len__(self): return len(self.items)`, `q = Queue(visibility=30, max_receives=2)
assert q.receive(0) is None and len(q) == 0
q.send("a"); q.send("b")
a, ta = q.receive(0)
assert a == "a" and len(q) == 2, "received is not deleted"
b, tb = q.receive(1); assert b == "b" and q.receive(2) is None
assert q.delete(tb) is True and q.delete(tb) is False and len(q) == 1
assert q.receive(29) is None
a2, ta2 = q.receive(30); assert a2 == "a" and ta2 != ta
assert q.delete(ta) is False, "the old ticket is worth nothing"
assert q.extend(ta2, 100) is True and q.extend(ta, 500) is False
assert q.receive(99) is None
q.send("c")
c, tc = q.receive(100)
assert c == "c" and q.dead == ["a"] and len(q) == 1, "a was received twice already"
assert q.delete(ta2) is False and q.delete(tc) is True and len(q) == 0`, `from itertools import count

class Queue:
    def __init__(self, visibility=30, max_receives=3):
        self.visibility, self.max_receives = visibility, max_receives
        self.items, self.dead, self.tickets = [], [], count(1)

    def send(self, body):
        self.items.append({"body": body, "visible": float("-inf"), "received": 0, "ticket": None})

    def receive(self, now):
        for m in list(self.items):
            if m["visible"] > now:
                continue
            if m["received"] >= self.max_receives:
                self.items.remove(m)
                self.dead.append(m["body"])
                continue
            m["received"] += 1
            m["visible"], m["ticket"] = now + self.visibility, next(self.tickets)
            return m["body"], m["ticket"]
        return None

    def _find(self, ticket):
        return next((m for m in self.items if ticket is not None and m["ticket"] == ticket), None)

    def delete(self, ticket):
        m = self._find(ticket)
        if m is None:
            return False
        self.items.remove(m)
        return True

    def extend(self, ticket, until):
        m = self._find(ticket)
        if m is None:
            return False
        m["visible"] = until
        return True

    def __len__(self):
        return len(self.items)`],
  ["c", "Partial failures, also in order", "Write `handle_batch(event, process, fifo=False)`. Each record in `event[\"Records\"]` has `messageId` and `body` (JSON text). Call `process(data)` for each and return `{\"batchItemFailures\": [{\"itemIdentifier\": id}, …]}` with those that raised an `Exception`; a body that is not JSON counts as failed as well. With `fifo=True` each record also has `record[\"attributes\"][\"MessageGroupId\"]`: after a failure in a group the following records of the same group are not processed but reported too, while other groups go on. The order of the list is that of the batch.", `def handle_batch(event, process, fifo=False):
    for record in event["Records"]:
        process(record["body"])
    return {"batchItemFailures": []}`, `import json
def rec(id, data, group=None):
    r = {"messageId": id, "body": data if isinstance(data, str) else json.dumps(data)}
    if group: r["attributes"] = {"MessageGroupId": group}
    return r
seen = []
def process(data):
    seen.append(data["n"])
    if data["n"] < 0: raise ValueError("negative")
ids = lambda answer: [f["itemIdentifier"] for f in answer["batchItemFailures"]]
assert handle_batch({"Records": []}, process) == {"batchItemFailures": []}
ev = {"Records": [rec("m1", {"n": 1}), rec("m2", {"n": -2}), rec("m3", "no json"), rec("m4", {"n": 4}), rec("m5", {})]}
assert ids(handle_batch(ev, process)) == ["m2", "m3", "m5"] and seen == [1, -2, 4]
seen.clear()
ev = {"Records": [rec("a1", {"n": 1}, "A"), rec("b1", {"n": -1}, "B"), rec("a2", {"n": 2}, "A"), rec("b2", {"n": 3}, "B"), rec("c1", {"n": 4}, "C"), rec("b3", {"n": 5}, "B")]}
assert ids(handle_batch(ev, process, fifo=True)) == ["b1", "b2", "b3"] and seen == [1, -1, 2, 4], seen
def stop(data): raise KeyboardInterrupt
try: handle_batch({"Records": [rec("x", {})]}, stop)
except KeyboardInterrupt: pass
else: raise AssertionError("only Exception is caught")`, `import json

def handle_batch(event, process, fifo=False):
    failed, blocked = [], set()
    for record in event["Records"]:
        group = record["attributes"]["MessageGroupId"] if fifo else None
        if group is None or group not in blocked:
            try:
                process(json.loads(record["body"]))
                continue
            except Exception:
                if fifo:
                    blocked.add(group)
        failed.append({"itemIdentifier": record["messageId"]})
    return {"batchItemFailures": failed}`],
  ["c", "Only once", "Write the class `Once(seconds, keep)` with a dict `rows` as its table. `run(key, now, work)` calls `work()` at most once per key and returns its result. State “busy” until `now + seconds`: a second `run` in this time raises `Busy`; after it the work may be done again (the first worker has crashed). When `work()` succeeds, the result is stored until `now + keep`, and further calls return the stored result (also when it is None). If `work()` raises, the entry is removed and the exception goes on. An entry is valid as long as `now` is smaller than its end.", `class Busy(Exception): pass

class Once:
    def __init__(self, seconds, keep):
        self.rows = {}
    def run(self, key, now, work):
        return work()`, `o = Once(seconds=60, keep=1000)
calls = []
def bill(): calls.append(1); return f"bill {len(calls)}"
assert o.run("81", 0, bill) == "bill 1" and o.run("81", 5, bill) == "bill 1" and len(calls) == 1
assert o.run("82", 5, bill) == "bill 2"
assert o.run("81", 1000, bill) == "bill 3", "forgotten after keep seconds"
def nested():
    try: o.run("90", 59, bill)
    except Busy: return "was busy"
assert o.run("90", 0, nested) == "was busy" and len(calls) == 3
def fails(): raise ValueError("no paper")
for _ in range(2):
    try: o.run("91", 0, fails)
    except ValueError: pass
    else: raise AssertionError("the error must go on")
assert o.run("91", 1, bill) == "bill 4", "after an error at once again"
none = []
assert o.run("92", 0, lambda: none.append(1)) is None and o.run("92", 1, lambda: none.append(1)) is None and len(none) == 1
def crash(): raise SystemExit
def late(): return o.run("93", 60, bill)
assert o.run("93", 0, late) == "bill 5", "60 seconds later the entry has expired"`, `class Busy(Exception): pass

class Once:
    def __init__(self, seconds, keep):
        self.seconds, self.keep, self.rows = seconds, keep, {}

    def run(self, key, now, work):
        row = self.rows.get(key)
        if row and now < row["end"]:
            if row["state"] == "busy":
                raise Busy(key)
            return row["result"]
        self.rows[key] = {"state": "busy", "end": now + self.seconds}
        try:
            result = work()
        except BaseException:
            self.rows.pop(key, None)
            raise
        self.rows[key] = {"state": "done", "end": now + self.keep, "result": result}
        return result`],
],
/* == end sqs-eventbridge-python == */
/* == aws-testing-python == */
'aws-testing-python': [
  ["m", "Which part of a handler should have most of the tests?", ["The decisions, pulled out as plain functions","The calls to boto3","The reading of the event","The logging"], 0, "They need no AWS, run in milliseconds and find most mistakes."],
  ["m", "What is dangerous about `MagicMock()` as a stand-in for a client?", ["It is slow","It accepts every method and every parameter, also misspelt ones","It calls the real AWS","It can only be used once"], 1, "The test is green although the call would fail in reality."],
  ["m", "What does the Stubber of botocore do?", ["It imitates S3 with a memory of its own","It records real answers","It returns prepared answers in order and compares the parameters","It starts a container"], 2, "It is part of botocore, so nothing has to be installed."],
  ["m", "For what is the Stubber especially good?", ["For long sequences over several services","For checking permissions","For measuring speed","For error paths such as throttling or a missing object"], 3, "They are hard to produce with the real service."],
  ["m", "What does moto do differently from the Stubber?", ["It keeps a state: what you store can be read afterwards","It needs an AWS account","It checks no parameters","It works only with S3"], 0, "So you test behaviour and not a list of calls."],
  ["m", "At which place does moto step in?", ["It replaces the class `dict`","Just before a request is sent, by the event `before-send`","In the DNS server","After the answer has arrived"], 1, "Checking, building and signing the request are done by the real botocore."],
  ["m", "Which decorator does moto 5 have?", ["`@mock_s3`, `@mock_sqs` and so on, one per service","`@fake_cloud`","`@mock_aws` for all services","`@moto`"], 2, "The single ones were removed with version 5."],
  ["m", "Why set `AWS_ACCESS_KEY_ID=testing` for all tests?", ["moto demands this value","It makes the tests faster","Otherwise boto3 cannot be imported","If a mock is forgotten, the call fails instead of changing your real account"], 3, "A safety net, active for every test by an autouse fixture."],
  ["m", "A module creates `s3 = boto3.client(\"s3\")` at the top. What has to be observed in tests with moto?", ["Import it only inside the mock or its fixture","Nothing","The client must be a resource","The module must be deleted afterwards"], 0, "A client created before the mock may go to the real AWS."],
  ["m", "What does moto NOT check unless you ask for it?", ["The names of parameters","Permissions","Whether a bucket exists","Whether a table has a key"], 1, "Neither does it know throttling or the delay of an index."],
  ["m", "What is an emulator such as LocalStack good for, compared with moto?", ["It is cheaper","It knows all limits of AWS","Programs in several languages and tools can use it over HTTP","It needs no memory"], 2, "`AWS_ENDPOINT_URL` leads all of them there."],
  ["m", "What changed with LocalStack in March 2026?", ["It was closed","It became part of AWS","It supports only Python now","One image for all, which needs an account and an auth token"], 3, "The community version is no longer maintained. Check the terms for your pipeline."],
  ["m", "Which mistake does `sam local invoke` find?", ["A package that was built for the wrong operating system","A missing trigger","A missing permission of the role","Too few environments"], 0, "The function runs in a container like the real runtime."],
  ["m", "How does a test in the real cloud wait for a result?", ["With sleep(10)","It asks at short distances until it is there or a time limit is over","It listens at the bucket","It calls the function a second time"], 1, "A fixed pause is either too short or wasted."],
  ["m", "Why does each pull request get a stack of its own?", ["Because AWS demands it","To pay less","Tests do not disturb each other, and everything can be deleted afterwards","So that nobody needs permissions"], 2, "Names with a random part help in addition."],
  ["m", "What applies in IAM if no statement fits?", ["It is allowed","AWS asks the administrator","It depends on the region","It is forbidden"], 3, "Implicit deny: whatever is not allowed is forbidden."],
  ["m", "Allow and Deny both fit. Who wins?", ["Deny, always","The one that comes first","The one that is more precise","Allow"], 0, "That is how you protect something even from generous permissions."],
  ["m", "`s3:ListBucket` is allowed on `arn:aws:s3:::lab/*`. What happens when listing?", ["It works","AccessDenied, because this action concerns the bucket itself","Only folders are listed","Only the first page is returned"], 1, "Right would be `arn:aws:s3:::lab` without a slash and star."],
  ["m", "What does least privilege mean?", ["As few users as possible","Permissions only for administrators","A program may do only the actions it needs, on the resources it needs","Every permission ends after an hour"], 2, "A break-in then costs one room and not the house."],
  ["m", "Why must cloud tests run with the role of the function?", ["Otherwise they are slower","Administrators may not run tests","So that the logs are complete","With administrator rights a missing permission is not noticed"], 3, "The test would be green and the function broken."],
  ["o", `from unittest.mock import MagicMock
class Table:
    def put_item(self, Item): pass

free, strict = MagicMock(), MagicMock(spec=Table)
free.putt_item(Itm=1)
try: strict.putt_item(Item=1)
except AttributeError: print(free.putt_item.called, "AttributeError")`, ["True AttributeError","False AttributeError","True True","AttributeError AttributeError"], 0, "With spec the mock knows at least the names of the methods, but not their parameters."],
  ["o", `def allowed(statements, action):
    hits = [s["Effect"] for s in statements if action in s["Action"]]
    return "Allow" in hits and "Deny" not in hits

p = [{"Effect": "Allow", "Action": ["get", "put", "delete"]}, {"Effect": "Deny", "Action": ["delete"]}]
print(allowed(p, "get"), allowed(p, "delete"), allowed(p, "list"), allowed(p[::-1], "delete"))`, ["True True False True","True False True False","True False False False","True False False True"], 2, "Deny wins in any order, and what nobody mentions is forbidden."],
  ["o", `import re
def matches(pattern, text):
    return re.fullmatch(re.escape(pattern).replace(r"\\*", ".*").replace(r"\\?", "."), text) is not None

print(matches("lab/*", "lab"), matches("lab/*", "lab/a/b.jpg"), matches("lab*", "labor/x"), matches("lab/?.jpg", "lab/10.jpg"))`, ["True True True False","False False True False","False True False True","False True True False"], 3, "The star goes across slashes. `lab*` also matches foreign buckets that begin with lab."],
  ["o", `answers = [("get", 1), ("put", 2)]
def call(name):
    wanted, value = answers.pop(0)
    if wanted != name: raise AssertionError(f"{name} instead of {wanted}")
    return value

result = [call("get")]
try: call("get")
except AssertionError as error: result.append(str(error))
print(result, len(answers))`, ["[1, 'get instead of put'] 0","[1, 1] 1","[1, 'get instead of put'] 1","[1, 'put instead of get'] 0"], 0, "A stub compares the calls with the prepared order."],
  ["o", `import os
def credentials(env): return env.get("AWS_ACCESS_KEY_ID", "the real key from the file")
def with_fixture(test):
    env = dict(AWS_ACCESS_KEY_ID="testing")
    return test(env)

print(credentials({}), "|", with_fixture(credentials))`, ["testing | testing","the real key from the file | testing","the real key from the file | the real key from the file","None | testing"], 1, "Environment variables come before the files in the chain, so the fixture protects your account."],
  ["o", `clock = [0]
def eventually(check, timeout, every):
    tries = 0
    while clock[0] <= timeout:
        tries += 1
        if check(): return tries
        clock[0] += every
    return "timeout"

a = eventually(lambda: clock[0] >= 11, 30, 2)
clock[0] = 0
print(a, eventually(lambda: False, 30, 10))`, ["6 timeout","11 timeout","7 timeout","7 4"], 2, "Asked at 0, 2, 4 … 12. The file is there at 11, so the seventh question finds it."],
  ["o", `class FakeS3:
    def __init__(self): self.d = {}
    def put_object(self, Bucket, Key, Body): self.d[Bucket, Key] = Body
    def list_objects_v2(self, Bucket): return {"KeyCount": sum(b == Bucket for b, _ in self.d)}

s3 = FakeS3()
for key in ("a.webp", "a.webp", "b.webp"): s3.put_object(Bucket="previews", Key=key, Body=b"")
print(s3.list_objects_v2(Bucket="previews")["KeyCount"], s3.list_objects_v2(Bucket="other")["KeyCount"])`, ["3 0","2 2","3 3","2 0"], 3, "A stand-in with a state shows the behaviour: the same key twice is one object."],
  ["o", `def findings(policy):
    return [a for s in policy if s["Effect"] == "Allow" for a in s["Action"] if a.endswith("*")]

policy = [{"Effect": "Allow", "Action": ["s3:GetObject", "sqs:*"]}, {"Effect": "Deny", "Action": ["s3:*"]}]
print(findings(policy))`, ["['sqs:*']","['sqs:*', 's3:*']","['s3:*']","[]"], 0, "A wildcard in a Deny is no danger, it only forbids more."],
  ["o", `def price(photos, frames):                 # logic without AWS
    total = photos * 20 + frames * 1500
    return total * 90 // 100 if photos >= 100 else total

print(price(99, 0), price(100, 0), price(100, 1))`, ["1980 2000 3500","1980 1800 3150","1782 1800 3150","1980 1800 3300"], 1, "Such functions are tested without a stand-in: at the edge, above and below it."],
  ["o", `tests = {"logic": (300, 0.005), "moto": (40, 0.1), "cloud": (10, 12)}
seconds = {name: n * each for name, (n, each) in tests.items()}
print({k: round(v, 1) for k, v in seconds.items()}, max(seconds, key=seconds.get))`, ["{'logic': 1.5, 'moto': 4.0, 'cloud': 12} cloud","{'logic': 15.0, 'moto': 4.0, 'cloud': 120} cloud","{'logic': 1.5, 'moto': 4.0, 'cloud': 120} cloud","{'logic': 1.5, 'moto': 0.4, 'cloud': 120} moto"], 2, "Ten tests in the cloud take twenty times as long as 340 others. So take few."],
  ["o", `def needs(action, resource):
    kind = "bucket" if action == "s3:ListBucket" else "object"
    return kind == ("object" if "/" in resource else "bucket")

print([needs(a, r) for a, r in [("s3:ListBucket", "lab"), ("s3:ListBucket", "lab/*"), ("s3:GetObject", "lab"), ("s3:GetObject", "lab/*")]])`, ["[True, True, True, True]","[False, True, True, False]","[True, False, True, True]","[True, False, False, True]"], 3, "Listing concerns the bucket, reading its objects."],
  ["o", `import uuid
stacks = {f"lab-pr-{n}" for n in (481, 482, 481)}
keys = {f"test/{uuid.uuid4()}.jpg" for _ in range(100)}
print(len(stacks), len(keys))`, ["2 100","3 100","2 1","3 1"], 0, "One stack per pull request, and random names for each test, so nothing collides."],
  ["t", "How do you test a Lambda function that reads from S3 and writes to DynamoDB?", "I separate three parts. The decisions are plain functions that I test without any stand-in, with many cases. The thin layer that reads and writes gets its clients handed in, and I test it with moto: put a file into an imitated bucket, call the handler with a stored example event, and look at the table; then call it again to check that a double does no harm. For error paths such as throttling I use the Stubber. Finally one or two tests run in a temporary stack in a test account: upload a file, ask until the item appears. They show whether trigger, packaging and permissions are right, which no imitation can prove."],
  ["t", "Compare the Stubber, moto and LocalStack.", "The Stubber belongs to botocore, returns prepared answers in a fixed order and compares the parameters. It suits single calls and error cases, but I have to know what AWS would answer. moto imitates many services in the memory of the Python process and keeps state, so I can check behaviour over several calls; it is quick and suits most tests. LocalStack is a server in a container that offers the interface over HTTP, so programs in other languages, Terraform and real Lambda containers can take part; it is slower and has needed an account and a token since March 2026. None of the three proves that permissions are right."],
  ["t", "How do you prevent tests from touching the real AWS?", "An autouse fixture sets invented values for access key, secret and session token, sets a region and removes the profile, for every test that is not explicitly marked as a cloud test. Since environment variables come before the files in the credential chain, a forgotten mock ends in an error instead of a change. Clients are created inside the mock, and modules with global clients are imported only there, or better, receive the client as an argument. In the pipeline the unit test job has no credentials at all. Cloud tests run in a separate job with a role in a separate test account without customer data, so that even a mistake there does little harm."],
  ["t", "Explain how IAM decides whether a call is allowed.", "For each call AWS collects the policies that apply: on the role or user, on the resource, and limits such as permission boundaries and organisation policies. At the start everything is denied. If any applicable statement with Deny matches action, resource and conditions, the call is refused, no matter what else is written. Otherwise there must be a matching Allow, and the limits from above must permit it too. Within an account an Allow on the identity or on the resource is generally enough; across accounts both sides have to allow it. The order of statements plays no role. In the end a missing Allow is the most frequent cause of AccessDenied, not a Deny."],
  ["t", "What does least privilege mean in practice, and how do you arrive at such a policy?", "Every program gets a role of its own that allows only the needed actions on named resources, for example GetObject on one bucket and PutItem on one table. I start with nothing and add what the error messages of the tests name, instead of beginning with a wildcard and planning to reduce it later, which never happens. Ready templates in SAM or CDK grants help. IAM Access Analyzer suggests policies from what was really used and reports unused rights. A test in the pipeline refuses wildcards for actions and resources in templates. The benefit shows in an incident: a hole in one function gives access to one bucket and not to the whole account."],
  ["t", "A function gets AccessDenied although “the policy allows it”. How do you search?", "I read the message carefully, since it names the principal, the action and the resource. First I check whether the principal is the role I expect, with get_caller_identity. Then whether the resource fits exactly: ListBucket needs the bucket, GetObject the objects below it, an index is a resource of its own. After that I look for a Deny in the bucket policy, a permission boundary or an organisation policy, and for an encryption key that needs kms:Decrypt. With S3 a missing ListBucket permission turns a missing file into 403 instead of 404. The policy simulator helps to try it out, and CloudTrail shows the call. Finally I add a cloud test for this path."],
  ["t", "What are the limits of tests with moto?", "moto shows whether my code fits an imitation of AWS. It does not check permissions by default, does not throttle, hardly knows quotas, updates indexes immediately and shows no network errors or cold starts. Rare operations are missing or simplified, and complicated expressions may be evaluated differently. So a green test means that parameters, sequence and logic are plausible, not that the system works in the cloud. I therefore supplement it with some tests in a real stack for every path through the system, and with Stubber tests for errors. If an incident shows a difference between moto and AWS, I write a cloud test for it."],
  ["t", "How do you organise integration tests in a real AWS account?", "Every branch or pull request gets a stack of its own with the number in its name, in an account that is separated from production and has a budget alarm. The pipeline builds it with the same template as production, runs a few tests, one for every important path, and deletes it, also after a failure. A nightly job removes forgotten stacks. The tests use random names and do not depend on each other, and wait for results by asking repeatedly with a time limit. Permissions are checked because the functions run with their real roles. To save time I update a long-lived stack for my own development with sam sync."],
  ["t", "Why is a bare MagicMock a bad stand-in for a boto3 client?", "It fulfils every wish: any method exists, any parameter is accepted, and every result is again a mock that can be compared and iterated in surprising ways. So misspelt operations, wrong parameters and wrong assumptions about the answer remain undiscovered, and the test only repeats how the code was written. If I change the implementation, the test breaks although the behaviour is the same. The Stubber checks parameters and answers against the real service model, moto additionally keeps state. If I need a stand-in of my own, I write a small class with a dict and the few methods that I use, and test it with the same tests as the real one."],
  ["t", "When do you use SAM, and what does it not replace?", "SAM describes functions, triggers, tables and permissions in a short template that becomes CloudFormation. I use sam build to package dependencies for the right platform, and sam local invoke to run the function in a container like the real runtime with a stored event; that finds packaging errors and problems with paths. With sam sync I bring changes to my own stack within seconds, which I use most. It does not replace unit tests, because starting a container is slow, and local running does not check triggers and permissions, since the local function uses my own credentials. Alternatives for the description are CDK, Terraform and the Serverless Framework."],
  ["c", "Decide like IAM", "Write `decide(statements, action, resource)`. A statement is a dict with `Effect` (\"Allow\" or \"Deny\"), `Action` and `Resource`, each a text or a list. `*` stands for any number of characters (also none, also `/`), `?` for exactly one; all other characters are taken literally, also `.` and `[`. Actions are compared without regard to case, resources with it. Return \"deny\" if a Deny fits, \"allow\" if at least one Allow and no Deny fits, otherwise \"default\".", `def decide(statements, action, resource):
    for s in statements:
        if s["Action"] == action:
            return s["Effect"].lower()
    return "default"`, `A = lambda a, r: {"Effect": "Allow", "Action": a, "Resource": r}
D = lambda a, r: {"Effect": "Deny", "Action": a, "Resource": r}
assert decide([], "s3:GetObject", "x") == "default"
s = [A(["s3:Get*", "s3:PutObject"], "lab/*")]
assert decide(s, "s3:GetObject", "lab/anna/1.jpg") == "allow", "the star goes across slashes"
assert decide(s, "S3:getobject", "lab/1.jpg") == "allow", "actions without regard to case"
assert decide(s, "s3:GetObject", "LAB/1.jpg") == "default", "resources exactly"
assert decide(s, "s3:GetObject", "lab") == "default" and decide(s, "s3:DeleteObject", "lab/1") == "default"
both = [A("s3:*", "*"), D("s3:Delete*", ["lab/*", "old/*"])]
assert decide(both, "s3:DeleteObject", "old/1") == "deny" and decide(both[::-1], "s3:DeleteObject", "old/1") == "deny"
assert decide(both, "s3:DeleteObject", "tmp/1") == "allow"
assert decide([A("sqs:*", "queue-?")], "sqs:Send", "queue-1") == "allow"
assert decide([A("sqs:*", "queue-?")], "sqs:Send", "queue-10") == "default"
assert decide([A("*", "a.b")], "x:y", "aXb") == "default", "a dot is a dot"
assert decide([A("*", "a[1]*")], "x:y", "a[1]z") == "allow" and decide([A("*", "a[1]*")], "x:y", "a1z") == "default"`, `import re

def decide(statements, action, resource):
    def listed(value):
        return [value] if isinstance(value, str) else value

    def fits(patterns, text, flags=0):
        for pattern in listed(patterns):
            regex = "".join(".*" if c == "*" else "." if c == "?" else re.escape(c) for c in pattern)
            if re.fullmatch(regex, text, flags | re.DOTALL):
                return True
        return False

    effects = {s["Effect"] for s in statements
               if fits(s["Action"], action, re.IGNORECASE) and fits(s["Resource"], resource)}
    return "deny" if "Deny" in effects else "allow" if "Allow" in effects else "default"`],
  ["c", "A bucket for tests", "Write `FakeS3` with the methods `put_object(Bucket, Key, Body, IfNoneMatch=None)`, `get_object(Bucket, Key)`, `delete_object(Bucket, Key)` and `list_objects_v2(Bucket, Prefix=\"\", MaxKeys=1000, ContinuationToken=None)`. Buckets are given when creating: `FakeS3(\"lab\")`. Errors are `ClientError(code)` with `error.response[\"Error\"][\"Code\"]`: `NoSuchBucket`, `NoSuchKey`, and `PreconditionFailed` for `IfNoneMatch=\"*\"` with an existing key. `get_object` returns `{\"Body\": io.BytesIO}`. Deleting a missing key is no error. The list is sorted by key and contains `KeyCount`, `IsTruncated`, `Contents` (`Key`, `Size`; missing if empty) and `NextContinuationToken` if there is more.", `import io
class ClientError(Exception):
    def __init__(self, code):
        super().__init__(code)
        self.response = {"Error": {"Code": code}}

class FakeS3:
    def __init__(self, *buckets): self.data = {}
    def put_object(self, Bucket, Key, Body, IfNoneMatch=None): self.data[Key] = Body
    def get_object(self, Bucket, Key): return {"Body": io.BytesIO(self.data[Key])}
    def delete_object(self, Bucket, Key): del self.data[Key]
    def list_objects_v2(self, Bucket, Prefix="", MaxKeys=1000, ContinuationToken=None): return {"Contents": []}`, `def code(fn, **k):
    try: fn(**k)
    except ClientError as error: return error.response["Error"]["Code"]
s3 = FakeS3("lab", "other")
assert code(s3.put_object, Bucket="no", Key="a", Body=b"") == "NoSuchBucket" and code(s3.list_objects_v2, Bucket="no") == "NoSuchBucket"
assert code(s3.get_object, Bucket="lab", Key="a") == "NoSuchKey"
empty = s3.list_objects_v2(Bucket="lab")
assert empty["KeyCount"] == 0 and "Contents" not in empty and empty["IsTruncated"] is False
for k in ("b/2", "a/1", "b/10", "b/1", "c"): s3.put_object(Bucket="lab", Key=k, Body=b"x" * len(k))
s3.put_object(Bucket="lab", Key="c", Body=b"new")
assert s3.get_object(Bucket="lab", Key="c")["Body"].read() == b"new"
assert code(s3.put_object, Bucket="lab", Key="c", Body=b"", IfNoneMatch="*") == "PreconditionFailed"
s3.put_object(Bucket="lab", Key="d", Body=b"1", IfNoneMatch="*"); assert s3.get_object(Bucket="lab", Key="d")["Body"].read() == b"1"
keys, token, pages = [], None, 0
while True:
    page = s3.list_objects_v2(Bucket="lab", Prefix="b/", MaxKeys=2, ContinuationToken=token); pages += 1
    keys += [(o["Key"], o["Size"]) for o in page["Contents"]]
    assert page["IsTruncated"] is ("NextContinuationToken" in page) and page["KeyCount"] == len(page["Contents"])
    if not page["IsTruncated"]: break
    token = page["NextContinuationToken"]
assert keys == [("b/1", 3), ("b/10", 4), ("b/2", 3)] and pages == 2
assert s3.list_objects_v2(Bucket="other")["KeyCount"] == 0
s3.delete_object(Bucket="lab", Key="c"); s3.delete_object(Bucket="lab", Key="c")
assert code(s3.get_object, Bucket="lab", Key="c") == "NoSuchKey" and code(s3.delete_object, Bucket="no", Key="c") == "NoSuchBucket"`, `import io
class ClientError(Exception):
    def __init__(self, code):
        super().__init__(code)
        self.response = {"Error": {"Code": code}}

class FakeS3:
    def __init__(self, *buckets):
        self.buckets = {name: {} for name in buckets}

    def _bucket(self, name):
        if name not in self.buckets:
            raise ClientError("NoSuchBucket")
        return self.buckets[name]

    def put_object(self, Bucket, Key, Body, IfNoneMatch=None):
        bucket = self._bucket(Bucket)
        if IfNoneMatch == "*" and Key in bucket:
            raise ClientError("PreconditionFailed")
        bucket[Key] = bytes(Body)
        return {}

    def get_object(self, Bucket, Key):
        bucket = self._bucket(Bucket)
        if Key not in bucket:
            raise ClientError("NoSuchKey")
        return {"Body": io.BytesIO(bucket[Key])}

    def delete_object(self, Bucket, Key):
        self._bucket(Bucket).pop(Key, None)
        return {}

    def list_objects_v2(self, Bucket, Prefix="", MaxKeys=1000, ContinuationToken=None):
        bucket = self._bucket(Bucket)
        keys = [k for k in sorted(bucket) if k.startswith(Prefix) and (ContinuationToken is None or k > ContinuationToken)]
        page = keys[:MaxKeys]
        answer = {"KeyCount": len(page), "IsTruncated": len(keys) > len(page)}
        if page:
            answer["Contents"] = [{"Key": k, "Size": len(bucket[k])} for k in page]
        if answer["IsTruncated"]:
            answer["NextContinuationToken"] = page[-1]
        return answer`],
  ["c", "Ask until it is there", "Write `eventually(check, timeout, every, clock, sleep)`. Call `check()` at once and then after each `sleep(every)`, until it returns something true, and return this. If `check` raises an `Exception`, it counts as “not yet”. When `clock() - start >= timeout` after an unsuccessful check, give up: raise the last exception of `check` if the last check ended with one, otherwise `TimeoutError`. Never sleep beyond the end: the last pause is shortened to the remaining time, and after it there is one last check.", `def eventually(check, timeout, every, clock, sleep):
    sleep(timeout)
    return check()`, `class Time:
    def __init__(self): self.now, self.pauses = 100.0, []
    def clock(self): return self.now
    def sleep(self, s): self.pauses.append(s); self.now += s
def run(check, timeout=10, every=4):
    t = Time(); t.calls = 0
    def counted(): t.calls += 1; return check(t)
    try: return eventually(counted, timeout, every, t.clock, t.sleep), t
    except Exception as error: return error, t
got, t = run(lambda t: "at once"); assert got == "at once" and t.pauses == []
got, t = run(lambda t: t.now >= 107 and "file"); assert got == "file" and t.pauses == [4, 4] and t.calls == 3
got, t = run(lambda t: t.now >= 110 and "just"); assert got == "just" and t.pauses == [4, 4, 2], t.pauses
got, t = run(lambda t: None); assert type(got) is TimeoutError and t.pauses == [4, 4, 2] and t.calls == 4
def missing(t):
    if t.now < 105: raise KeyError("404")
    return "there"
got, t = run(missing); assert got == "there"
def always(t): raise KeyError(t.calls)
got, t = run(always); assert type(got) is KeyError and got.args == (4,), "the last error"
def mixed(t):
    if t.calls == 1: raise KeyError("404")
got, t = run(mixed); assert type(got) is TimeoutError, "the last check raised nothing"`, `def eventually(check, timeout, every, clock, sleep):
    end = clock() + timeout
    while True:
        last = None
        try:
            result = check()
            if result:
                return result
        except Exception as error:
            last = error
        left = end - clock()
        if left <= 0:
            raise last or TimeoutError(f"not within {timeout} s")
        sleep(min(every, left))`],
],
/* == end aws-testing-python == */
};
