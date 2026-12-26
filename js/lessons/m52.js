import { lesson } from '../mk.js';

export default {
/* == boto3-deep == */
'boto3-deep': lesson({
  min: 36,
  learn: ["Say what a session, a client and a resource are","Explain where boto3 finds its credentials, and why none belong into the code","Read every page of a long answer with a paginator","Wait for a state with a waiter instead of a loop of your own","Handle ClientError by its code","Set retries, time limits and the connection pool on purpose"],
  met: ["Input", "Operation", "Result"],
  boxes: [["app","Our program","code","the photo lab"],["sess","The session","gear","credentials, region"],["cli","The client","tool","one per service"],["aws","AWS","globe","HTTPS and JSON or XML"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "3,400 photos", h: "Why does the report show only 1,000?", 
      p: ["A photo lab keeps the pictures of its customers in Amazon S3, the storage service of AWS. Every evening a small Python program lists the photos of the day and writes a bill. For months the bill is right. Then comes the wedding season, with 3,400 photos on one Saturday, and the program charges for exactly 1,000. No exception, no warning, nothing in the log. The program called `client.list_objects_v2(Bucket=\"lab-photos\")` and trusted the answer.",
          "The answer was correct too, only not complete: S3 returns at most 1,000 objects at a time and says so in a field that nobody read. This is typical of **boto3**, the official library for AWS in Python. Each call is easy, and the surprises lie around it: where do the credentials come from, what happens on an error, how often is a call repeated, how long does it wait? This lesson goes through these questions once, for all services. The next lessons then look at single ones."],
      c: ["key","boto3 is easy to call. What is around the call, pages, errors, retries and time limits, decides whether the program is right."], on: ["aws"], o: {"mem":{"l":"3,400 photos","c":["3,400 photos in the bucket","one call of list_objects_v2","1,000 photos, IsTruncated: True"],"hl":[2]}},
      f: [["aws","mem","good","one call of list_objects_v2"]], note: "len(client.list_objects_v2(Bucket=\"lab-photos\")[\"Contents\"])   # 1000", m: ["3,400 photos in the bucket","one call of list_objects_v2","1,000 photos, IsTruncated: True"] },
    { tag: "CONCEPT", n: "Session and client", h: "What are the three objects?", 
      p: ["A **session** knows who you are and where: credentials, region, profile. It sends nothing. From the session you create a **client**, one for each service: `session.client(\"s3\")`. The client has one method for each operation of the service, and it holds the open connections. If you write `boto3.client(\"s3\")` without a session, boto3 creates a hidden default session for you, which is fine for a script. Creating a client is slow, some tens of milliseconds or more, because large JSON files are read, so create it once and keep it.",
          "The third object is the **resource**: `boto3.resource(\"s3\").Bucket(\"lab-photos\")` offers objects with attributes instead of dicts. It looks nicer, but AWS adds no new features to resources any more, and there are none for new services. For new code take clients; you meet resources in older code, and above all `Table` of DynamoDB is still popular. Underneath everything lies **botocore**, which boto3 and the AWS command line share. Since April 2026 new versions need Python 3.10 or newer."],
      c: ["key","Session: who and where. Client: one service, all operations, keep it. Resource: older comfort, no longer extended."], on: ["sess"], o: {"mem":{"l":"Session and client","c":["boto3.client(\"s3\") in every function call","reads the models and opens connections again","slow: create it once at module level"],"hl":[2]}},
      f: [["sess","mem","good","reads the models and opens connections again"]], note: "s3 = boto3.Session(profile_name=\"lab\").client(\"s3\", region_name=\"eu-central-1\")", m: ["boto3.client(\"s3\") in every function call","reads the models and opens connections again","slow: create it once at module level"], hub: [["java","aws-foundations"]] },
    { tag: "THEORY", n: "Credentials", h: "Where does boto3 find the key?", 
      p: ["You pass no key, and still it works. boto3 asks a chain of places one after the other and takes the first that has something: parameters in the code, then the environment variables `AWS_ACCESS_KEY_ID` and `AWS_SECRET_ACCESS_KEY`, then roles and the sign-in described in `~/.aws/config`, then the file `~/.aws/credentials`, and at the end the machine itself, that is the container or the EC2 instance. So the same program runs on your laptop and in the cloud, unchanged.",
          "The chain also explains a classic riddle: “I changed the profile, and it still uses the old account.” An environment variable that was set a week ago wins over every file. Ask who you are with `boto3.client(\"sts\").get_caller_identity()`, which needs no permission at all. And never write a key into the code. Programs search public repositories for the letters `AKIA` without a pause, and a key that got there is used by strangers within minutes. How to keep secrets properly is a lesson of its own in the module “Security Engineering in Python”."],
      c: ["key","The first place that answers wins: code, environment, config and credentials files, then the machine. Never a key in the code."], on: ["sess"], o: {"mem":{"l":"Credentials","c":["old key in the environment, new one in the file","the chain stops at the environment","calls go to the old account"],"hl":[2]}},
      f: [["sess","mem","good","the chain stops at the environment"]], note: "boto3.client(\"sts\").get_caller_identity()[\"Arn\"]", m: ["old key in the environment, new one in the file","the chain stops at the environment","calls go to the old account"] },
    { tag: "CONCEPT", n: "Roles", h: "Why should there be no key at all?", 
      p: ["A key that starts with `AKIA` belongs to a user and is valid until somebody deletes it. If it leaks, it leaks for years. A **role** has no key of its own. Whoever may take it on asks the service STS and receives **temporary** credentials: a key that starts with `ASIA`, a secret and a session token, valid for example for an hour. On Lambda, ECS and EC2 you attach a role to the function or machine, and boto3 fetches the temporary credentials by itself and renews them before they run out.",
          "So the best key management is to have none. In the cloud: a role for each program, with only the rights it needs. On your laptop: sign in with `aws sso login`, which also gives temporary credentials. In GitHub Actions: the workflow proves its identity by OIDC and receives a role. If your program takes on a role in another account, note that credentials from a single `assume_role` call do **not** renew themselves; a profile with `role_arn` in the config file does it for you."],
      c: ["key","Roles give temporary credentials that renew themselves. Long-lived keys are the exception that needs a reason."], on: ["sess"], o: {"mem":{"l":"Roles","c":["a key leaks from a laptop","AKIA: valid until deleted, ASIA: valid for an hour","damage for years or for an hour"],"hl":[2]}},
      f: [["sess","mem","good","AKIA: valid until deleted, ASIA: valid for an hour"]], note: "[profile lab-prod]  role_arn = arn:aws:iam::111122223333:role/billing  source_profile = lab", m: ["a key leaks from a laptop","AKIA: valid until deleted, ASIA: valid for an hour","damage for years or for an hour"] },
    { tag: "CONCEPT", n: "Call and answer", h: "What is behind client.put_object?", 
      p: ["There is no Python code for `put_object`. When the client is created, botocore reads a JSON description of the service and builds the methods from it. That is why the names of parameters are written as in the AWS documentation, `Bucket` and not `bucket`, and why your editor knows nothing about them; the package `boto3-stubs` adds the types. Before anything is sent, botocore checks your parameters against the description. A wrong name raises `ParamValidationError` at once, without network.",
          "The answer is an ordinary dict. Next to the data it contains `ResponseMetadata` with the HTTP status, the number of retries and the **request id**. Write this id into the log when something fails, because AWS support asks for it first. Two traps: a key may be missing altogether when there is nothing to report, so an empty bucket has no `Contents`, and `get_object` returns in `Body` not bytes but a stream, which can be read once and holds a connection until you have read or closed it."],
      c: ["key","Methods come from a JSON model. The answer is a dict, and keys without content are missing: use `.get`."], on: ["cli"], o: {"mem":{"l":"Call and answer","c":["list an empty bucket","answer[\"Contents\"]","KeyError: 'Contents'"],"hl":[2]}},
      f: [["cli","mem","good","answer[\"Contents\"]"]], note: "for photo in answer.get(\"Contents\", []): …", m: ["list an empty bucket","answer[\"Contents\"]","KeyError: 'Contents'"] },
    { tag: "PROBLEM", n: "Errors", h: "Which exception do you catch?", 
      p: ["All answers with an error status become the same class, `botocore.exceptions.ClientError`. What happened stands in the dict `error.response[\"Error\"][\"Code\"]`: `NoSuchKey`, `AccessDenied`, `ThrottlingException`. So you catch `ClientError`, look at the code, handle the one or two cases that you expect, and let the rest go on with `raise`. For many codes the client offers classes of its own, such as `client.exceptions.NoSuchKey`, but not for all, and that is no import but an attribute of the client.",
          "The second family never got an answer from AWS: `EndpointConnectionError`, `ReadTimeoutError`, `NoCredentialsError`. They come from `BotoCoreError`, not from `ClientError`. After a read timeout you do **not** know whether the operation was carried out. A surprise in S3: `head_object` for a missing photo gives the code `404` and not `NoSuchKey`, because a HEAD answer has no body in which the name could stand. And without the right to list the bucket you get 403 instead of 404, so that nobody can guess which photos exist."],
      c: ["warn","Catch `ClientError`, compare the code, `raise` for everything else. Never `except Exception: pass`."], bad: ["cli"], o: {"mem":{"l":"Errors","c":["head_object of a missing photo","error.response[\"Error\"][\"Code\"]","\"404\", not \"NoSuchKey\""],"hl":[2]}},
      f: [["cli","mem","bad","error.response[\"Error\"][\"Code\"]"]], note: "if error.response[\"Error\"][\"Code\"] != \"404\": raise", m: ["head_object of a missing photo","error.response[\"Error\"][\"Code\"]","\"404\", not \"NoSuchKey\""] },
    { tag: "PROBLEM", n: "Pages", h: "How do you get all 3,400?", 
      p: ["Almost every operation that lists something returns pages. S3 gives at most 1,000 objects, DynamoDB at most 1 MB per query, and CloudWatch and IAM have limits of their own. An incomplete answer carries a mark for the next call, and of course each service calls it differently: `NextContinuationToken`, `LastEvaluatedKey`, `NextToken`, `Marker`. A page can even be **empty** and still not be the last one, for example with a filter in DynamoDB. So the end is decided by the missing mark and never by the number of items.",
          "The **paginator** knows all these names. `client.get_paginator(\"list_objects_v2\").paginate(Bucket=…)` returns an iterable of pages and makes the next call only when you need the page. `client.can_paginate(name)` says whether there is one. Mind the difference between the settings: `PageSize` is the size of one call, `MaxItems` the total at which you stop. And filter on the server where possible: `Prefix=\"2026-06-20/\"` sends only the photos of this Saturday, while an `if` in Python pays for the whole list."],
      c: ["warn","A list call without a paginator is a bug that waits for the 1,001st object."], bad: ["aws"], o: {"mem":{"l":"Pages","c":["3,400 photos","paginate(): four calls","1,000 + 1,000 + 1,000 + 400"],"hl":[2]}},
      f: [["aws","mem","bad","paginate(): four calls"]], note: "for page in client.get_paginator(\"list_objects_v2\").paginate(Bucket=BUCKET, Prefix=day): …", m: ["3,400 photos","paginate(): four calls","1,000 + 1,000 + 1,000 + 400"] },
    { tag: "CONCEPT", n: "Waiters", h: "How do you wait until it is ready?", 
      p: ["Many operations only start something. `create_table` answers at once, but the table can be used only some seconds later. The beginner writes `time.sleep(10)`, which is too long on good days and too short on bad ones. A **waiter** asks again and again at a fixed distance until the state is reached: `client.get_waiter(\"table_exists\").wait(TableName=\"orders\")`. The names are in the documentation of the service and in `client.waiter_names`. If the wrong state occurs, for example “creation failed”, it stops with a `WaiterError`.",
          "Each waiter has a patience of its own, for example 20 attempts at a distance of 5 seconds for S3 and 25 attempts at 20 seconds for a DynamoDB table, more than eight minutes. Set both on purpose: `WaiterConfig={\"Delay\": 2, \"MaxAttempts\": 30}`. In a Lambda function or a web request do not wait at all, since every second of waiting costs money and holds up a caller. There an event is better: S3 or EventBridge calls you when it is ready. And in S3 you need no waiter after writing: since 2020 a new object can be read at once."],
      c: ["key","Waiters ask at fixed distances until the state is there, or raise WaiterError. Set delay and attempts yourself."], on: ["cli"], o: {"mem":{"l":"Waiters","c":["create_table, then put_item at once","ResourceNotFoundException","wait for \"table_exists\" first"],"hl":[2]}},
      f: [["cli","mem","good","ResourceNotFoundException"]], note: "client.get_waiter(\"table_exists\").wait(TableName=\"orders\", WaiterConfig={\"Delay\": 2, \"MaxAttempts\": 30})", m: ["create_table, then put_item at once","ResourceNotFoundException","wait for \"table_exists\" first"] },
    { tag: "THEORY", n: "Retries", h: "How often is a call repeated?", 
      p: ["Networks fail, and services say “slow down”. So botocore repeats a call by itself after connection errors, 5xx answers and throttling, with growing random pauses. There are three modes. **legacy**, the old one, makes up to five attempts. **standard** makes three and has a *retry quota*: each repetition takes tokens from a pot of 500, and successes fill it again. If the service is really down, the pot is soon empty, and the program fails quickly instead of increasing the load. **adaptive** also slows down its own sending and is meant for special cases.",
          "Until autumn 2026 `legacy` was the default. Since botocore 1.44 of November 2026 it is **standard**, with shorter pauses after a brief failure and longer ones after throttling. So write down what you want: `Config(retries={\"mode\": \"standard\", \"max_attempts\": 4})`; `max_attempts` counts repetitions, `total_max_attempts` includes the first call. And think of the other layer: if your own code makes three attempts and botocore three each time, a service in trouble gets nine calls. Repeat in **one** place."],
      c: ["key","`standard` with its quota is the right mode and since botocore 1.44 the default. Set it explicitly, and repeat in one layer only."], on: ["cli"], o: {"mem":{"l":"Retries","c":["503 Slow Down, twice","botocore pauses and repeats","the third attempt succeeds, RetryAttempts: 2"],"hl":[2]}},
      f: [["cli","mem","good","botocore pauses and repeats"]], note: "Config(retries={\"mode\": \"standard\", \"total_max_attempts\": 5})", m: ["503 Slow Down, twice","botocore pauses and repeats","the third attempt succeeds, RetryAttempts: 2"] },
    { tag: "CONCEPT", n: "Time limits", h: "Why does the program hang for minutes?", 
      p: ["Without a setting botocore waits 60 seconds for the connection and 60 seconds for each piece of the answer. With five attempts one single call can take five minutes. For a nightly script that may be right. For a web service it is a disaster: the user has long gone, and all your workers stand still and wait for S3. So set it for the case: `Config(connect_timeout=2, read_timeout=5)` for a small query, much more for a slow report or an answer from a language model on Bedrock.",
          "The third setting is the **pool**: a client keeps at most 10 connections open, `max_pool_connections`. If 50 threads use the same client, 40 connections are opened and thrown away again and again, and in the log you read “Connection pool is full, discarding connection”. Nothing breaks, but each new connection costs a TLS handshake. Raise the number to that of your threads. In the same `Config` you can also set a proxy and `user_agent_extra`, by which you find your program in the logs of AWS."],
      c: ["key","`Config(connect_timeout, read_timeout, retries, max_pool_connections)`: four numbers that you should choose and not inherit."], on: ["cli"], o: {"mem":{"l":"Time limits","c":["read_timeout 60 s, 5 attempts","the service does not answer","the user waits 5 minutes"],"hl":[2]}},
      f: [["cli","mem","good","the service does not answer"]], note: "Config(connect_timeout=2, read_timeout=5, max_pool_connections=50)", m: ["read_timeout 60 s, 5 attempts","the service does not answer","the user waits 5 minutes"] },
    { tag: "CONCEPT", n: "Threads and async", h: "May several threads share it?", 
      p: ["A call to AWS is almost only waiting, so threads help a lot: 3,400 photos one after another at 40 milliseconds take over two minutes, with 32 threads a few seconds. **Clients** may be shared between threads. **Sessions** and **resources** may not, and `boto3.client(…)` uses the hidden default session, so create the clients in the main thread before the pool starts. For uploading and downloading files you need no pool of your own, since `upload_file` splits large files and sends the parts in threads by itself.",
          "In async code boto3 is a stranger: a call blocks the whole event loop. The simple way is `await asyncio.to_thread(client.get_object, Bucket=…, Key=…)`, which is enough for most services. For thousands of parallel calls there is `aioboto3`, a third-party package that builds on `aiobotocore`; it always follows a little behind the official version and pins botocore. After a `fork`, for example in Gunicorn with `preload`, create clients anew in each worker and do not take over the open connections of the parent."],
      c: ["key","Clients can be shared between threads, sessions and resources cannot. In asyncio use `to_thread` or aioboto3."], on: ["cli"], o: {"mem":{"l":"Threads and async","c":["3,400 calls of 40 ms each","32 threads, one client, pool of 32","136 s become about 4 s"],"hl":[2]}},
      f: [["cli","mem","good","32 threads, one client, pool of 32"]], note: "with ThreadPoolExecutor(32) as pool: sizes = list(pool.map(size_of, keys))", m: ["3,400 calls of 40 ms each","32 threads, one client, pool of 32","136 s become about 4 s"] },
    { tag: "CASE", n: "The bill again", h: "What does the finished program look like?", 
      p: ["The repaired program creates one client at the top, with time limits and retries. It lists by paginator with the prefix of the day, adds up the sizes with a generator, and so never holds more than one page in memory. A photo that vanishes between listing and reading is expected and skipped; every other error goes up, with the request id in the log. The role of the program may do exactly two things: `s3:ListBucket` on this bucket and `s3:GetObject` on its photos.",
          "Can you test this without AWS? Yes: botocore brings a **Stubber**, which gives prepared answers instead of calling, and which checks that your parameters are the expected ones. The program `pages.py` of this lesson works like this, with an invented key and without a network. For larger tests there is *moto*, which imitates whole services, and the last lesson of this module compares the ways. One more look before you start: does each call cost money? Listing does, about half a cent for 1,000 calls, so a list every second adds up."],
      c: ["key","One client with limits, a paginator with a prefix, expected errors by code, the request id in the log, a small role."], on: ["app"], o: {"mem":{"l":"The bill again","c":["Saturday, 3,400 photos","paginator, prefix, generator","the bill shows 3,400"],"hl":[2]}},
      f: [["app","mem","good","paginator, prefix, generator"]], note: "total = sum(o[\"Size\"] for page in pages for o in page.get(\"Contents\", []))", m: ["Saturday, 3,400 photos","paginator, prefix, generator","the bill shows 3,400"] },
    { tag: "RECAP", n: "The rules", h: "What do you take along?", 
      p: ["Create a client once per process, let the chain find the credentials, and use roles, so that there is no key to lose. Read lists with paginators, wait with waiters, and compare the code of a `ClientError` instead of its text. Choose time limits, retries and the size of the pool yourself, since the defaults are made for scripts and not for services. Share clients between threads, never sessions. And put the request id into the log, for it is the only thing by which AWS can find your call again.",
          "The evening after the next wedding the bill shows 5,120 photos. It took six calls instead of one, and the program ran a second longer. Somebody asks why it runs on a server at all, since it works only one minute a day and is bored for the rest. It could run just when a photo arrives, and cost nothing in between. That is the idea of Lambda, and the next lesson shows how a Python function lives there, and why its first call is slower than all the others."],
      c: ["key","One client, no keys, all pages, named errors, chosen limits. And the request id in the log."], on: ["cli"], o: {"mem":{"l":"The rules","c":["5,120 photos","six pages","a complete bill"],"hl":[2]}},
      f: [["cli","mem","good","six pages"]], note: "session → client(Config) → paginator / waiter → ClientError by code", m: ["5,120 photos","six pages","a complete bill"],
      table: [["Question","Default","Better"],["Credentials","first place that answers","a role, never a key in the code"],["Lists","one page","paginator"],["Attempts","3 (standard), 5 (legacy)","set the mode explicitly"],["Time limits","60 s and 60 s","2 s and 5 s in a web service"],["Pool","10 connections","the number of your threads"]] },
  ],
  code: { title: 'PYTHON', name: "pages.py", lib: "botocore 1.36", src: `import botocore.session
from botocore.exceptions import ClientError, ParamValidationError
from botocore.stub import Stubber

# invented keys: the Stubber answers, nothing is sent
s3 = botocore.session.Session().create_client(
    "s3", region_name="eu-central-1", aws_access_key_id="AKIAEXAMPLEEXAMPLE00", aws_secret_access_key="example-not-real")

def page(start, count, token=None):
    answer = {"Contents": [{"Key": f"photo{n}.jpg", "Size": 5} for n in range(start, start + count)], "IsTruncated": bool(token)}
    return answer | ({"NextContinuationToken": token} if token else {})

BUCKET = {"Bucket": "lab-photos"}
def prepared(calls=4):
    stub = Stubber(s3)
    pages = [(page(0, 1000, "p2"), {}), (page(1000, 1000, "p3"), {"ContinuationToken": "p2"}),
             (page(2000, 1000, "p4"), {"ContinuationToken": "p3"}), (page(3000, 400), {"ContinuationToken": "p4"})]
    for answer, expected in pages[:calls]: stub.add_response("list_objects_v2", answer, BUCKET | expected)
    return stub

with prepared(1):
    answer = s3.list_objects_v2(**BUCKET)
    print("one call: ", len(answer["Contents"]), "photos, more to come:", answer["IsTruncated"])

with prepared() as stub:
    pages = [len(p["Contents"]) for p in s3.get_paginator("list_objects_v2").paginate(**BUCKET)]
    print("paginator:", sum(pages), "photos in pages of", pages)
    stub.assert_no_pending_responses()

with prepared(2):
    some = s3.get_paginator("list_objects_v2").paginate(**BUCKET, PaginationConfig={"MaxItems": 1200})
    print("MaxItems: ", sum(len(p["Contents"]) for p in some), "photos, two calls")

with Stubber(s3) as stub:
    stub.add_response("list_objects_v2", {"IsTruncated": False}, BUCKET)
    print("empty bucket has the key Contents:", "Contents" in s3.list_objects_v2(**BUCKET))
    stub.add_client_error("head_object", "404", "Not Found", 404)
    try: s3.head_object(Bucket="lab-photos", Key="gone.jpg")
    except ClientError as error: print("missing photo:", error.response["Error"]["Code"], "·", error)

try: s3.list_objects_v2(bucket="lab-photos")
except ParamValidationError as error: print(*str(error).splitlines()[1:], sep="\\n")`, out: `one call:  1000 photos, more to come: True
paginator: 3400 photos in pages of [1000, 1000, 1000, 400]
MaxItems:  1200 photos, two calls
empty bucket has the key Contents: False
missing photo: 404 · An error occurred (404) when calling the HeadObject operation: Not Found
Missing required parameter in input: "Bucket"
Unknown parameter in input: "bucket", must be one of: Bucket, Delimiter, EncodingType, MaxKeys, Prefix, ContinuationToken, FetchOwner, StartAfter, RequestPayer, ExpectedBucketOwner, OptionalObjectAttributes
` },
  codes: [{ title: 'PYTHON', name: "retries.py", lib: "botocore 1.36", src: `import io, time
import botocore.session
from botocore.awsrequest import AWSResponse
from botocore.config import Config
from botocore.exceptions import ClientError

pauses, real_sleep = [], time.sleep
time.sleep = pauses.append                             # we only note the pauses

class Raw(io.BytesIO):
    def stream(self, *args, **kwargs): yield self.read()

def client(failures, **retries):
    """A client whose requests end in a function of ours, before anything reaches the network."""
    s3 = botocore.session.Session().create_client(
        "s3", region_name="eu-central-1", aws_access_key_id="AKIAEXAMPLEEXAMPLE00",
        aws_secret_access_key="example-not-real", config=Config(retries=retries, connect_timeout=2, read_timeout=5))
    calls = []
    def answer(request, **kwargs):
        calls.append(request.method)
        if len(calls) <= failures:
            return AWSResponse(request.url, 503, {}, Raw(b"<Error><Code>SlowDown</Code><Message>Please reduce your rate</Message></Error>"))
        return AWSResponse(request.url, 200, {}, Raw(b""))
    s3.meta.events.register("before-send.s3", answer)
    return s3, calls

for failures, settings in [(0, {"mode": "standard"}), (2, {"mode": "standard"}), (4, {"mode": "standard"}),
                           (4, {"mode": "legacy"}), (4, {"mode": "standard", "total_max_attempts": 6})]:
    s3, calls = client(failures, **settings)
    pauses.clear()
    try:
        answer = s3.delete_object(Bucket="lab-photos", Key="a.jpg")
        result = f"ok, RetryAttempts {answer['ResponseMetadata']['RetryAttempts']}"
    except ClientError as error:
        result = "failed: " + error.response["Error"]["Code"]
    print(f"{failures} failures, {str(settings):47} {len(calls)} calls, {len(pauses)} pauses: {result}")

time.sleep = real_sleep`, out: `0 failures, {'mode': 'standard'}                            1 calls, 0 pauses: ok, RetryAttempts 0
2 failures, {'mode': 'standard'}                            3 calls, 2 pauses: ok, RetryAttempts 2
4 failures, {'mode': 'standard'}                            3 calls, 2 pauses: failed: SlowDown
4 failures, {'mode': 'legacy'}                              5 calls, 4 pauses: ok, RetryAttempts 4
4 failures, {'mode': 'standard', 'total_max_attempts': 6}   5 calls, 4 pauses: ok, RetryAttempts 4
` }, { title: 'PYTHON', name: "chain.py", src: `"""The idea of the chain, the paginator and the waiter, without any library."""
from itertools import count

def find_credentials(code=None, environment={}, file={}, machine=None, profile="default"):
    places = [("code", lambda: code),
              ("environment", lambda: environment.get("AWS_ACCESS_KEY_ID")),
              ("credentials file", lambda: file.get(profile)),
              ("role of the machine", lambda: machine)]
    for name, look in places:
        if key := look(): return f"{key} from {name}"
    raise LookupError("Unable to locate credentials")

FILE = {"default": "AKIA-old", "lab": "AKIA-lab"}
print(find_credentials(file=FILE, profile="lab"))
print(find_credentials(environment={"AWS_ACCESS_KEY_ID": "AKIA-forgotten"}, file=FILE, profile="lab"))
print(find_credentials(machine="ASIA-one-hour"))
try: find_credentials()
except LookupError as error: print(error)

calls = count(1)
PHOTOS = [f"photo{n}" for n in range(3400)]
def list_objects(token=0, size=1000):
    """Like S3: at most 1,000 at a time, and a mark if there is more."""
    next(calls)
    answer = {"IsTruncated": token + size < len(PHOTOS)}
    if part := PHOTOS[token:token + size]: answer["Contents"] = part
    if answer["IsTruncated"]: answer["NextContinuationToken"] = token + size
    return answer

def paginate(operation, given="token", returned="NextContinuationToken", **arguments):
    while True:
        answer = operation(**arguments)
        yield answer
        if returned not in answer: return              # the missing mark decides, not the number of items
        arguments[given] = answer[returned]

print("one call:", len(list_objects()["Contents"]))
print("all pages:", sum(len(page.get("Contents", [])) for page in paginate(list_objects)))
print("calls so far:", next(calls) - 1)

def wait(ask, delay, attempts, sleep):
    for n in range(1, attempts + 1):
        if ask() == "ACTIVE": return n
        if n < attempts: sleep(delay)
    raise TimeoutError(f"Max attempts exceeded ({attempts})")

states, slept = iter(["CREATING", "CREATING", "ACTIVE"]), []
print("ready at attempt", wait(lambda: next(states), 2, 30, slept.append), "after", sum(slept), "s")
try: wait(lambda: "CREATING", 2, 5, slept.append)
except TimeoutError as error: print(error)`, out: `AKIA-lab from credentials file
AKIA-forgotten from environment
ASIA-one-hour from role of the machine
Unable to locate credentials
one call: 1000
all pages: 3400
calls so far: 5
ready at attempt 3 after 4 s
Max attempts exceeded (5)
` }, { title: 'PYTHON', name: "bill.py", norun: true, src: `import logging, sys
import boto3
from botocore.config import Config
from botocore.exceptions import ClientError

log = logging.getLogger("bill")
s3 = boto3.client("s3", config=Config(                  # once, at module level; the chain finds the role
    connect_timeout=2, read_timeout=10, max_pool_connections=32,
    retries={"mode": "standard", "total_max_attempts": 5}, user_agent_extra="photo-bill/2.1"))

def photos(bucket, day):
    """All photos of a day, page by page: never more than 1,000 in memory."""
    for page in s3.get_paginator("list_objects_v2").paginate(Bucket=bucket, Prefix=f"{day}/"):
        yield from page.get("Contents", [])

def customer_of(bucket, key):
    try:
        return s3.head_object(Bucket=bucket, Key=key)["Metadata"].get("customer")
    except ClientError as error:
        if error.response["Error"]["Code"] == "404":     # deleted since we listed it: expected
            return None
        log.error("head_object %s: request id %s", key, error.response["ResponseMetadata"]["RequestId"])
        raise                                            # AccessDenied and the rest are not expected

if __name__ == "__main__":
    print("running as", boto3.client("sts").get_caller_identity()["Arn"])
    count = size = 0
    for photo in photos("lab-photos", sys.argv[1]):
        count, size = count + 1, size + photo["Size"]
    print(f"{count} photos, {size / 1e9:.1f} GB")` }],
  quiz: [["list_objects_v2 returned exactly 1,000 objects. What do you conclude?",["The bucket contains 1,000 objects","Probably there are more: look at IsTruncated, or better use a paginator","The call failed in part"],1,"1,000 is the largest page. Only the missing continuation token means the end."],["Where should the credentials of a program on Lambda come from?",["From the role of the function","From a key in the code","From an encrypted file in the package"],0,"The role gives temporary credentials, and boto3 finds and renews them by itself."],["What may several threads share?",["A session","A resource such as Table","A client"],2,"Clients are safe for threads. Create them before the pool starts, since creating uses the session."]],
  cheat: ["`boto3.client(\"s3\", config=Config(...))` once per process. Session = who and where, resource = no longer extended.","Credentials: code → environment → config and credentials files → role of the machine. The first one wins.","Who am I? `boto3.client(\"sts\").get_caller_identity()[\"Arn\"]`","Lists: `client.get_paginator(op).paginate(...)`, `page.get(\"Contents\", [])`. `PageSize` per call, `MaxItems` in total.","Waiting: `client.get_waiter(\"table_exists\").wait(..., WaiterConfig={\"Delay\": 2, \"MaxAttempts\": 30})`","Errors: `except ClientError as e:` and `e.response[\"Error\"][\"Code\"]`, else `raise`. No answer at all: `BotoCoreError`.","`Config(retries={\"mode\": \"standard\", \"total_max_attempts\": 5}, connect_timeout=2, read_timeout=5, max_pool_connections=50)`","Threads: share clients, never sessions or resources. asyncio: `asyncio.to_thread(client.op, ...)`."],
}),
/* == end boto3-deep == */
};
