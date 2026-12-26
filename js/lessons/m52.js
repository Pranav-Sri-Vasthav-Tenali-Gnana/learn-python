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
/* == lambda-python == */
'lambda-python': lesson({
  min: 38,
  learn: ["Write a handler and read its event and context","Explain what is kept between two calls and what is not","Say what makes a cold start slow, and what helps","Use SnapStart without copying secrets and random numbers","Pack dependencies into a ZIP, a layer or an image","Choose memory, time limit and concurrency by reasons"],
  met: ["Input", "Operation", "Result"],
  boxes: [["ev","The event","bell","a photo has arrived"],["env","The environment","box","memory, CPU, /tmp"],["fn","The handler","code","handler(event, context)"],["out","The outside","db","S3, database"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "A photo arrives", h: "Who makes the thumbnail?", 
      p: ["Every photo that a customer uploads to the lab needs a small preview. A server that waits for photos would be possible, but on a Tuesday morning there are three, and on the Saturday of a wedding 3,400 within an hour. One machine is bored on Tuesday and overloaded on Saturday. So you would need several machines, something that adds and removes them, updates for the operating system, and somebody who is woken up when one dies.",
          "**AWS Lambda** turns it around: you hand over a Python function, and AWS runs it when something happens. If 200 photos come at the same time, up to 200 copies run next to each other; if none comes, none runs, and you pay nothing. You no longer see a server, but it is still there, and it has habits: the first call is slower, global variables survive, sometimes a call comes twice, and after 15 minutes everything is over. This lesson makes the habits visible."],
      c: ["key","You write a function, AWS runs as many copies as there are events, and you pay per millisecond. The machine below it still has habits."], on: ["ev"], o: {"mem":{"l":"A photo arrives","c":["3 photos on Tuesday, 3,400 on Saturday","one call of the function per photo","0 to 200 copies, without a server of your own"],"hl":[2]}},
      f: [["ev","mem","good","one call of the function per photo"]], note: "def handler(event, context): make_thumbnail(event)", m: ["3 photos on Tuesday, 3,400 on Saturday","one call of the function per photo","0 to 200 copies, without a server of your own"], hub: [["java","aws-compute"]] },
    { tag: "CONCEPT", n: "The handler", h: "What does the function get and return?", 
      p: ["A Lambda function is an ordinary Python function with two parameters. The name is up to you and is entered in the settings as `module.function`, for example `thumbs.handler`. **event** is a dict made from JSON, and each source has its own shape: S3 sends `Records` with bucket and key, API Gateway sends path, headers and body, a scheduled call sends almost nothing. **context** is an object about this one call: `aws_request_id` for the logs and `get_remaining_time_in_millis()` for the time that is left.",
          "What you return is turned into JSON. `datetime`, `Decimal` and `set` therefore lead to a `Runtime.MarshalError`. If somebody is waiting for the answer, as with API Gateway, they get it; with S3 events nobody reads it. If the function raises an exception, the call counts as failed, and what happens then depends on the source. The handler has to be a normal function: with `async def` Lambda would receive a coroutine and never run it. If you want asyncio, call `asyncio.run(main(event))` in the handler."],
      c: ["key","`handler(event, context)`: event is a dict whose shape the source decides, and the result must be JSON."], on: ["fn"], o: {"mem":{"l":"The handler","c":["{\"Records\": [{\"s3\": {…}}]}","handler(event, context)","{\"thumbnails\": 1}"],"hl":[2]}},
      f: [["fn","mem","good","handler(event, context)"]], note: "key = event[\"Records\"][0][\"s3\"][\"object\"][\"key\"]", m: ["{\"Records\": [{\"s3\": {…}}]}","handler(event, context)","{\"thumbnails\": 1}"] },
    { tag: "THEORY", n: "The environment", h: "What happens at the first call?", 
      p: ["For the first event Lambda builds an **environment**: a tiny virtual machine with your memory and a directory `/tmp`. It loads your code, starts Python and imports your module; everything at module level runs now. This is the **init** phase. Then it calls the handler. Afterwards the environment is not deleted but *frozen*: no CPU, but the memory stays. If another event comes within some minutes, it thaws the environment and calls only the handler. The first kind is called a **cold start**, the second a warm one.",
          "One environment works on **one** event at a time. If two events come at the same time, a second environment is built, with its own init and its own variables. So “global” means: per environment, not for the whole function. From this follows the most important rule for writing: what is expensive and the same for all, such as clients, connections, configuration and models, belongs to module level. What belongs to one event stays in the handler. With that alone most warm calls save some hundred milliseconds."],
      c: ["key","Module level runs once per environment, the handler for each event. One environment handles one event at a time."], on: ["env"], o: {"mem":{"l":"The environment","c":["5 events one after another","one environment","1 × init, 5 × handler"],"hl":[2]}},
      f: [["env","mem","good","one environment"]], note: "s3 = boto3.client(\"s3\")          # module level: once per environment", m: ["5 events one after another","one environment","1 × init, 5 × handler"] },
    { tag: "PROBLEM", n: "What stays", h: "Whose photo is this?", 
      p: ["The memory survives, and that can bite. Somebody writes `results = []` at module level and appends to it in the handler. In the test it works, since each test starts anew. In operation the second customer gets the thumbnails of the first one too, and the list grows until the memory is full. The same happens with a default value `def handler(event, context, seen=[])`, with a cache without a limit, and with files in `/tmp`, which stay as well and fill the 512 MB that are included.",
          "The opposite mistake is to **rely** on it. A counter in a global variable counts per environment and vanishes at any time without warning; what has to last belongs into a database. And work that goes on in the background after `return` is frozen in the middle of a sentence: a thread that still sends a mail goes to sleep and wakes up, perhaps, at the next event. So finish everything before you return. Python’s `atexit` is no help either, since an environment is usually removed without a farewell."],
      c: ["warn","Global state is a cache that you may lose, never a memory that you may need. And nothing about one customer belongs into it."], bad: ["env"], o: {"mem":{"l":"What stays","c":["results = [] at module level","the second event lands in the same environment","the thumbnails of both customers"],"hl":[2]}},
      f: [["env","mem","bad","the second event lands in the same environment"]], note: "def handler(event, context):  results = []   # new for each event", m: ["results = [] at module level","the second event lands in the same environment","the thumbnails of both customers"] },
    { tag: "THEORY", n: "Cold starts", h: "Where do two seconds go?", 
      p: ["A cold start has two parts. AWS fetches the package and starts the machine; you see little of it. Then Python imports, and that part is yours. `import pandas` reads hundreds of files and can cost a second or more, `boto3` with one client a few hundred milliseconds. Measure it with `python -X importtime -c \"import thumbs\"`; the log line `REPORT` of Lambda shows the whole as `Init Duration`. The module “Imports & Packaging” explains why imports are slow, and here you pay for it: since August 2025 the init phase is billed for ZIP packages as well.",
          "What helps, in this order: throw out what you do not need; import large packages inside the function that needs them, if only few events do; give more memory, because then there is more CPU at the start too. Only then come the paid ways: **provisioned concurrency** keeps a number of environments ready all the time, and SnapStart, the next step. And ask first whether it matters. With steady traffic often fewer than one call in a hundred is cold, and nobody waits for a thumbnail."],
      c: ["key","You pay for what you import. Remove, import later, more memory, and only then SnapStart or provisioned concurrency."], on: ["env"], o: {"mem":{"l":"Cold starts","c":["handler needs 40 ms, import pandas 1,500 ms","cold: 1,540 ms, warm: 40 ms","the package decides, not your code"],"hl":[2]}},
      f: [["env","mem","good","cold: 1,540 ms, warm: 40 ms"]], note: "REPORT … Duration: 41.02 ms  Billed Duration: 1583 ms  Init Duration: 1541.55 ms", m: ["handler needs 40 ms, import pandas 1,500 ms","cold: 1,540 ms, warm: 40 ms","the package decides, not your code"] },
    { tag: "CONCEPT", n: "SnapStart", h: "Can the start be photographed?", 
      p: ["With **SnapStart** (Python 3.12 and newer) Lambda runs the init phase once, when you *publish a version*. It takes a picture of the whole memory and starts every new environment from this picture instead of importing again. Two seconds become a few hundred milliseconds. In Python you pay for keeping the picture and for each restore. It works only with published versions and aliases, and not together with provisioned concurrency, EFS or more than 512 MB in `/tmp`.",
          "The catch: **all copies are twins.** What was calculated before the picture is the same in each: an id made by `uuid4()` at module level, a random generator with its seed, a time stamp, an open connection that has long been closed on the other side, credentials that expire. So make such things in the handler, or in a hook: the managed runtime brings `snapshot_restore_py` with the decorators `@register_before_snapshot` and `@register_after_restore`. Before the picture you close connections, after the restore you open new ones and seed again."],
      c: ["key","SnapStart starts from a picture of the memory. Everything unique, random or connected has to be made after the restore."], on: ["env"], o: {"mem":{"l":"SnapStart","c":["INSTANCE_ID = uuid4() at module level","200 environments from one picture","200 times the same id"],"hl":[2]}},
      f: [["env","mem","good","200 environments from one picture"]], note: "@register_after_restore  def fresh(): random.seed(); connect()", m: ["INSTANCE_ID = uuid4() at module level","200 environments from one picture","200 times the same id"] },
    { tag: "CONCEPT", n: "Packing", h: "How do the dependencies get there?", 
      p: ["The runtime contains Python, the standard library and a version of boto3. Everything else you bring along. **ZIP**: code and packages in one file, unpacked at most 250 MB. **Layer**: a ZIP with a directory `python/` that several functions can share, up to five of them, and it counts towards the 250 MB. **Container image**: up to 10 GB, built with a Dockerfile, right for large libraries. Among the runtimes is Python 3.14, and since November 2026 also 3.15.",
          "The classic error appears only at the first call: `Unable to import module 'thumbs': cannot import name '_imaging' from 'PIL'`. Pillow contains compiled code, and you built the package on Windows or a Mac. It has to be the one for Linux and for the right processor: `pip install --platform manylinux2014_x86_64 --only-binary=:all: --target package pillow`, or `aarch64` for the cheaper Graviton machines. `sam build --use-container` does it for you. And pack boto3 yourself with a fixed version, since otherwise it changes under your feet when AWS updates the runtime."],
      c: ["key","ZIP up to 250 MB unpacked, layers for what is shared, image up to 10 GB. Compiled packages must be those for Linux and the right processor."], on: ["fn"], o: {"mem":{"l":"Packing","c":["Pillow installed on Windows, uploaded as a ZIP","first call","Unable to import module: no Linux library"],"hl":[2]}},
      f: [["fn","mem","good","first call"]], note: "pip install --platform manylinux2014_aarch64 --only-binary=:all: --target package pillow", m: ["Pillow installed on Windows, uploaded as a ZIP","first call","Unable to import module: no Linux library"] },
    { tag: "CONCEPT", n: "Memory is CPU", h: "Why is more memory sometimes cheaper?", 
      p: ["You set only one number, the memory, from 128 MB to 10,240 MB. The processor grows with it: at 1,769 MB you get one full core, at 128 MB about a fourteenth of it. You pay for memory times time. So a function that calculates runs twice as fast with twice the memory and costs the same, and you get the shorter waiting time for free. Above one core plain Python has nothing more to gain, because one thread uses only one core, unless a library such as Pillow or NumPy works in threads of its own.",
          "A function that mostly *waits*, for a database or an API, gets no faster by more memory, only more expensive. So measure: the open tool *AWS Lambda Power Tuning* calls your function with several sizes and draws the curve. The line `REPORT` also shows `Max Memory Used`. If it comes close to the limit, the process is killed in the middle, and in the log stands `Runtime exited with error: signal: killed`, without a traceback. So leave some air above it."],
      c: ["key","Memory also buys processor time. If it calculates, more is faster for the same price; if it waits, more is only more expensive."], on: ["env"], o: {"mem":{"l":"Memory is CPU","c":["1 s of calculation at 512 MB, then at 1,024 MB","0.5 GB·s, 0.5 GB·s","the same price, half the time"],"hl":[2]}},
      f: [["env","mem","good","0.5 GB·s, 0.5 GB·s"]], note: "price ≈ requests × $0.20 / million + GB × seconds × $0.0000166667", m: ["1 s of calculation at 512 MB, then at 1,024 MB","0.5 GB·s, 0.5 GB·s","the same price, half the time"] },
    { tag: "CONCEPT", n: "Failing", h: "Who tries again after an error?", 
      p: ["It depends on who calls. **Synchronous** (API Gateway, `invoke`): the caller gets the error and has to decide. **Asynchronous** (S3, SNS, EventBridge): Lambda puts the event into a queue of its own, answers at once, and after an error it tries twice more, after one and then two minutes. If that fails too, the event is *gone*, unless you have set a destination or a dead-letter queue for it. **From a queue or a stream** (SQS, Kinesis): Lambda fetches batches itself, and what happens to a batch is the topic of a later lesson.",
          "Set a **time limit**. The default is 3 seconds, the maximum 15 minutes. When it is reached, the process is stopped at once, no `finally` runs, and in the log stands `Task timed out`. So the time limits of your calls must be shorter than that of the function, so that you see a proper error. For longer lists ask `context.get_remaining_time_in_millis()` in the loop, and stop in good time with a mark of how far you came. And repeated events mean: the function has to be **idempotent**."],
      c: ["key","Asynchronous events are tried three times in all and are then lost, unless you set a destination. After the time limit no `finally` runs."], on: ["ev"], o: {"mem":{"l":"Failing","c":["S3 event, the function raises","3 attempts, then nothing","without an on-failure destination the photo stays without a preview"],"hl":[2]}},
      f: [["ev","mem","good","3 attempts, then nothing"]], note: "if context.get_remaining_time_in_millis() < 5_000: return save_progress(done)", m: ["S3 event, the function raises","3 attempts, then nothing","without an on-failure destination the photo stays without a preview"] },
    { tag: "PROBLEM", n: "The endless loop", h: "Why does the bill show a million calls?", 
      p: ["The function reads `photo.jpg` from the bucket and writes `photo-small.jpg` back into the **same** bucket. The new file triggers the function, which makes `photo-small-small.jpg` out of it, and so on, day and night. AWS recognises some such circles and stops them, but do not rely on that. Write into another bucket, or restrict the trigger to a prefix such as `uploads/` and write to `previews/`. As a brake set a reserved concurrency for the function and an alarm on the costs.",
          "Two more traps lie in the S3 event. The key is **URL-encoded**: the photo `Anna & Tom.jpg` arrives as `Anna+%26+Tom.jpg`, and whoever uses it directly gets `NoSuchKey`, but only for names with blanks or special characters. `urllib.parse.unquote_plus` repairs it. And the event can come twice, or late, when the photo has been deleted. So derive the name of the result from the name of the source: the second run then overwrites the same file with the same content, and no harm is done."],
      c: ["warn","Never write where your own trigger listens. Decode the key. Expect each event twice."], bad: ["ev"], o: {"mem":{"l":"The endless loop","c":["key \"Anna+%26+Tom.jpg\"","unquote_plus(key)","\"Anna & Tom.jpg\""],"hl":[2]}},
      f: [["ev","mem","bad","unquote_plus(key)"]], note: "key = unquote_plus(record[\"s3\"][\"object\"][\"key\"])", m: ["key \"Anna+%26+Tom.jpg\"","unquote_plus(key)","\"Anna & Tom.jpg\""] },
    { tag: "CONCEPT", n: "Too many at once", h: "Why does the database go down?", 
      p: ["Lambda grows faster than anything behind it. On Saturday 900 environments run at the same time, and each has opened its own connection to PostgreSQL, which allows 100. A pool inside the function is no help, since an environment works on only one event at a time, so a single connection is enough for it. What helps is a proxy in between, such as **RDS Proxy** or PgBouncer, which shares few real connections among many functions, or a database that is made for it, like DynamoDB.",
          "Or you slow down on purpose. An account may run 1,000 environments per region at first, for **all** functions together. **Reserved concurrency** cuts a part of it for one function, and that has two effects: nobody else can take it away, and the function itself never gets beyond it. With 50 the database is safe. Asynchronous events then wait in the queue of Lambda, while synchronous callers get the error 429. If events should wait in an orderly way, put an SQS queue in front."],
      c: ["key","The number of environments is the number of connections. Limit it with reserved concurrency, a proxy or a queue."], on: ["out"], o: {"mem":{"l":"Too many at once","c":["900 events at the same time, database allows 100","900 connections","“too many clients already”"],"hl":[2]}},
      f: [["out","mem","good","900 connections"]], note: "aws lambda put-function-concurrency --function-name thumbs --reserved-concurrent-executions 50", m: ["900 events at the same time, database allows 100","900 connections","“too many clients already”"] },
    { tag: "CONCEPT", n: "Powertools", h: "What do you not have to write yourself?", 
      p: ["Every function needs the same things: logs as JSON with the request id, metrics, traces, checked input. **Powertools for AWS Lambda** is the open library for this, installed as `aws-lambda-powertools` or as a ready layer from AWS. `Logger` writes one JSON line per message and adds the function name, the request id and whether it was a cold start. `Metrics` writes the numbers into the log in a format that CloudWatch turns into metrics, so there is no extra call. `Tracer` draws the path through X-Ray.",
          "Further parts: `event_source` turns the dict into an object with attributes, so that `event.records` replaces the chain of brackets, `parser` checks it with Pydantic, `APIGatewayRestResolver` gives you routes as in Flask, `BatchProcessor` handles partial failures, and `idempotent` stores results under a key in DynamoDB. Version 3 needs Python 3.10 or newer. Each import costs start time, so take only what you use. The program `thumbs.py` shows the core of it without a library: the JSON line, the metric and the decorator are about twenty lines."],
      c: ["key","Powertools: Logger, Metrics, Tracer, typed events, batches, idempotency. Take what you need, not everything."], on: ["fn"], o: {"mem":{"l":"Powertools","c":["print(\"done\")","logger.info(\"done\", extra={…})","a JSON line with request id and cold_start, searchable"],"hl":[2]}},
      f: [["fn","mem","good","logger.info(\"done\", extra={…})"]], note: "@logger.inject_lambda_context  @metrics.log_metrics(capture_cold_start_metric=True)", m: ["print(\"done\")","logger.info(\"done\", extra={…})","a JSON line with request id and cold_start, searchable"] },
    { tag: "TRADE-OFF", n: "Fit or not", h: "When is Lambda the wrong place?", 
      p: ["Lambda fits work that comes in pieces: events, small APIs with uneven traffic, jobs of a few minutes, glue between services. It does not fit work beyond 15 minutes, open WebSocket connections in your own process, GPUs, or a load that is high all day and night, because then a container that is always busy is cheaper. A rule of thumb for the price: if the function would run more than about half of the day without a pause, calculate a container on ECS or Fargate against it.",
          "For long processes made of steps, “order, wait for payment, print, send”, do not let a function wait. Step Functions keeps the state outside, and since December 2025 there are **durable functions**: the Python code calls `context.step(…)` and `context.wait(…)`, Lambda stores each result, ends the function while it waits, and later replays it. Whatever you choose: keep the logic in plain functions without `event` and `context`. Then the handler is a thin shell, your tests need no AWS, and moving to a container costs an afternoon."],
      c: ["key","Good for uneven, short, independent pieces. Bad for long, steady or connected work. Keep the logic out of the handler."], on: ["env"], o: {"mem":{"l":"Fit or not","c":["50 requests per second, day and night, 200 ms each","about 10 environments busy all the time","a container is cheaper"],"hl":[2]}},
      f: [["env","mem","good","about 10 environments busy all the time"]], note: "def handler(event, context): return to_json(make_preview(parse(event)))   # the shell", m: ["50 requests per second, day and night, 200 ms each","about 10 environments busy all the time","a container is cheaper"] },
    { tag: "RECAP", n: "The rules", h: "What do you take along?", 
      p: ["Create clients at module level and keep everything about one event inside the handler. Global state is a cache, not a memory. Import little, since cold starts are mostly imports. With SnapStart make ids, random numbers and connections after the restore. Choose memory by measuring, a time limit longer than those of your calls, and a reserved concurrency that your database survives. Expect every event twice, decode the key, and never write to where your own trigger listens.",
          "On the Saturday of the next wedding 3,400 photos come within an hour. Up to 50 environments work side by side, each photo takes 0.8 seconds with 1 GB, and the whole day costs about five cents. On Sunday nothing runs. Two previews are missing, since their photos were broken, and they lie in the queue for failures, where somebody can look at them. Now the customers want to see their pictures and upload new ones, directly from the browser. How that works without sending a gigabyte through your function is shown by the next lesson."],
      c: ["key","Module level once, handler per event, idempotent, limited, and the logic outside. Then Lambda is boring, as it should be."], on: ["fn"], o: {"mem":{"l":"The rules","c":["3,400 photos × 0.8 s × 1 GB","2,720 GB·s","about 5 cents"],"hl":[2]}},
      f: [["fn","mem","good","2,720 GB·s"]], note: "init (once) → handler → handler → … → gone without a farewell", m: ["3,400 photos × 0.8 s × 1 GB","2,720 GB·s","about 5 cents"],
      table: [["Limit","Value","What follows"],["Time","15 minutes","long work: steps, containers"],["Memory","128 MB to 10 GB","one core at 1,769 MB"],["ZIP unpacked","250 MB","larger: image up to 10 GB"],["Concurrency","1,000 per region at first","reserve a part"],["Asynchronous errors","3 attempts","set a destination"]] },
  ],
  code: { title: 'PYTHON', name: "runtime.py", src: `"""A tiny Lambda: what runs once, what runs for each event, and what stays."""
SOURCE = '''
print("   init: loading the model")
results, calls = [], 0

def handler(event, context):
    global calls
    calls += 1
    results.append(event["photo"])                      # the mistake: lives as long as the environment
    own = [event["photo"]]                              # right: new for each event
    return {"environment": context["name"], "calls": calls, "results": list(results), "own": own}
'''

class Environment:
    def __init__(self, name):
        self.name, self.busy_until, self.module = name, 0, {}
        exec(SOURCE, self.module)                       # the import: only once

class Lambda:
    def __init__(self, limit=1000, init=2.0, run=0.5):
        self.environments, self.limit, self.init, self.run = [], limit, init, run

    def invoke(self, now, photo):
        free = next((e for e in self.environments if e.busy_until <= now), None)
        cold = free is None
        if cold:
            if len(self.environments) == self.limit: return "429 throttled"
            free = Environment(f"env{len(self.environments) + 1}")
            self.environments.append(free)
        took = self.run + (self.init if cold else 0)
        free.busy_until = now + took
        answer = free.module["handler"]({"photo": photo}, {"name": free.name})
        return f"{'cold' if cold else 'warm'} {took} s  {answer}"

print("one after another: one environment")
aws = Lambda()
for now, photo in [(0, "anna"), (10, "tom"), (20, "lea")]: print(aws.invoke(now, photo))
print("at the same time: one environment each, and at most two")
aws = Lambda(limit=2)
for photo in ("anna", "tom", "lea"): print(aws.invoke(0, photo))
print("later the first one is free again")
print(aws.invoke(60, "ben"))`, out: `one after another: one environment
   init: loading the model
cold 2.5 s  {'environment': 'env1', 'calls': 1, 'results': ['anna'], 'own': ['anna']}
warm 0.5 s  {'environment': 'env1', 'calls': 2, 'results': ['anna', 'tom'], 'own': ['tom']}
warm 0.5 s  {'environment': 'env1', 'calls': 3, 'results': ['anna', 'tom', 'lea'], 'own': ['lea']}
at the same time: one environment each, and at most two
   init: loading the model
cold 2.5 s  {'environment': 'env1', 'calls': 1, 'results': ['anna'], 'own': ['anna']}
   init: loading the model
cold 2.5 s  {'environment': 'env2', 'calls': 1, 'results': ['tom'], 'own': ['tom']}
429 throttled
later the first one is free again
warm 0.5 s  {'environment': 'env1', 'calls': 2, 'results': ['anna', 'ben'], 'own': ['ben']}
` },
  codes: [{ title: 'PYTHON', name: "snapshot.py", src: `"""SnapStart: every environment is a copy of one picture. What is a twin, and what is not?"""
import copy, random

class Module:
    """What your module has in its memory after the init phase."""
    def __init__(self, rng):
        self.rng = rng                                  # a generator with its seed
        self.instance_id = rng.getrandbits(64)          # “unique”, made at module level
        self.connection = "open"
        self.after_restore = []

    def handler(self):
        if self.connection != "open": raise ConnectionError("server closed the connection")
        return self.instance_id, self.rng.getrandbits(64)

def start(n, picture):
    """n new environments, all from the same picture."""
    copies = []
    for _ in range(n):
        module = copy.deepcopy(picture)
        module.connection = "dead"                      # nobody was at the other end for hours
        for hook in module.after_restore: hook(module)
        copies.append(module)
    return copies

picture = Module(random.Random(2026))
try: start(1, picture)[0].handler()
except ConnectionError as error: print("without a hook:", error)

picture.after_restore = [lambda m: setattr(m, "connection", "open")]
answers = [m.handler() for m in start(200, picture)]
print("200 environments, different ids:", len({a for a, _ in answers}), " different random numbers:", len({b for _, b in answers}))

def fresh(module):
    module.connection = "open"
    module.rng = random.SystemRandom()                  # asks the operating system, has no seed to copy
    module.instance_id = module.rng.getrandbits(64)
picture.after_restore = [fresh]
answers = [m.handler() for m in start(200, picture)]
print("with a hook after the restore:  ", len({a for a, _ in answers}), "                          ", len({b for _, b in answers}))`, out: `without a hook: server closed the connection
200 environments, different ids: 1  different random numbers: 1
with a hook after the restore:   200                            200
` }, { title: 'PYTHON', name: "thumbs.py", src: `"""The handler as a thin shell, the logic without AWS, and the core of Powertools in a few lines."""
import functools, json
from pathlib import PurePosixPath
from urllib.parse import unquote_plus

COLD = True
def logged(function):
    """One JSON line per call, with a metric in the embedded format of CloudWatch."""
    @functools.wraps(function)
    def handler(event, context):
        global COLD
        line = {"function": "thumbs", "request_id": context.aws_request_id, "cold_start": COLD}
        COLD = False
        try:
            result = function(event, context)
            line |= {"level": "INFO", "made": result["made"], "skipped": result["skipped"],
                     "_aws": {"CloudWatchMetrics": [{"Namespace": "lab", "Dimensions": [["function"]], "Metrics": [{"Name": "made"}]}]}}
            return result
        except Exception as error:
            line |= {"level": "ERROR", "error": repr(error)}
            raise                                       # Lambda has to see the failure
        finally:
            print(json.dumps(line))
    return handler

def preview_of(key):
    """uploads/anna/1.jpg -> previews/anna/1.webp; None for what is not ours."""
    path = PurePosixPath(key)
    if path.parts[0] != "uploads" or path.suffix.lower() not in {".jpg", ".png"}: return None
    return str(PurePosixPath("previews", *path.parts[1:]).with_suffix(".webp"))

STORE = {"uploads/Anna & Tom/1.jpg": b"x" * 5000, "uploads/lea/2.PNG": b"y" * 3000}

@logged
def handler(event, context):
    made = skipped = 0
    for record in event["Records"]:
        if context.get_remaining_time_in_millis() < 1000: raise TimeoutError("not enough time left")
        key = unquote_plus(record["s3"]["object"]["key"])
        target = preview_of(key)
        if target is None or key not in STORE:          # our own previews, or deleted meanwhile
            skipped += 1
            continue
        STORE[target] = STORE[key][:100]                # the same event twice: the same result
        made += 1
    return {"made": made, "skipped": skipped}

class Context:
    def __init__(self, id, left=30_000): self.aws_request_id, self.left = id, left
    def get_remaining_time_in_millis(self): return self.left

def s3_event(*keys): return {"Records": [{"s3": {"object": {"key": k}}} for k in keys]}

photos = s3_event("uploads/Anna+%26+Tom/1.jpg", "uploads/lea/2.PNG")
print(handler(photos, Context("r1")))
print(handler(photos, Context("r2")), "files:", len(STORE))
print(handler(s3_event("previews/lea/2.webp", "uploads/gone.jpg"), Context("r3")))
try: handler(photos, Context("r4", left=200))
except TimeoutError: print("Lambda will try again")
print(sorted(STORE)[:2])`, out: `{"function": "thumbs", "request_id": "r1", "cold_start": true, "level": "INFO", "made": 2, "skipped": 0, "_aws": {"CloudWatchMetrics": [{"Namespace": "lab", "Dimensions": [["function"]], "Metrics": [{"Name": "made"}]}]}}
{'made': 2, 'skipped': 0}
{"function": "thumbs", "request_id": "r2", "cold_start": false, "level": "INFO", "made": 2, "skipped": 0, "_aws": {"CloudWatchMetrics": [{"Namespace": "lab", "Dimensions": [["function"]], "Metrics": [{"Name": "made"}]}]}}
{'made': 2, 'skipped': 0} files: 4
{"function": "thumbs", "request_id": "r3", "cold_start": false, "level": "INFO", "made": 0, "skipped": 2, "_aws": {"CloudWatchMetrics": [{"Namespace": "lab", "Dimensions": [["function"]], "Metrics": [{"Name": "made"}]}]}}
{'made': 0, 'skipped': 2}
{"function": "thumbs", "request_id": "r4", "cold_start": false, "level": "ERROR", "error": "TimeoutError('not enough time left')"}
Lambda will try again
['previews/Anna & Tom/1.webp', 'previews/lea/2.webp']
` }, { title: 'PYTHON', name: "powertools.py", norun: true, src: `import io, random
import boto3
from aws_lambda_powertools import Logger, Metrics
from aws_lambda_powertools.metrics import MetricUnit
from aws_lambda_powertools.utilities.data_classes import S3Event, event_source
from aws_lambda_powertools.utilities.typing import LambdaContext
from PIL import Image                                         # from a layer, built for Linux
from snapshot_restore_py import register_after_restore, register_before_snapshot

logger = Logger(service="thumbs")
metrics = Metrics(namespace="lab", service="thumbs")
s3 = boto3.client("s3")                                       # once per environment, or once in the picture

@register_before_snapshot
def before():
    logger.info("the picture is taken now")                   # close connections to databases here

@register_after_restore
def after():
    random.seed()                                             # otherwise all copies draw the same numbers

@logger.inject_lambda_context
@metrics.log_metrics(capture_cold_start_metric=True)
@event_source(data_class=S3Event)
def handler(event: S3Event, context: LambdaContext) -> dict:
    for record in event.records:
        key = record.s3.get_object.key                        # already decoded
        photo = s3.get_object(Bucket=event.bucket_name, Key=key)["Body"].read()
        with Image.open(io.BytesIO(photo)) as image:
            image.thumbnail((400, 400))
            out = io.BytesIO()
            image.convert("RGB").save(out, "WEBP")
        s3.put_object(Bucket="lab-previews", Key=key, Body=out.getvalue(), ContentType="image/webp")
        metrics.add_metric(name="previews", unit=MetricUnit.Count, value=1)
        logger.info("done", extra={"key": key, "bytes": len(photo)})
    return {"previews": len(list(event.records))}` }],
  quiz: [["Where do you create the boto3 client?",["At module level: once per environment","In the handler: new for each event","In a layer"],0,"Module level runs in the init phase only. Warm calls find the client ready."],["200 environments start from one SnapStart picture. ID = uuid4() stands at module level. How many different ids are there?",["200","1","It depends on the region"],1,"All start from the same memory. Unique things have to be made after the restore."],["An S3 event fails three times. What happens to it?",["It waits until the function works again","S3 deletes the photo","It is lost, unless a destination or dead-letter queue is set"],2,"Asynchronous calls get two more attempts, then the event is discarded."]],
  cheat: ["`def handler(event, context)`: event = dict of the source, result = JSON. Never `async def`; `asyncio.run` inside.","Module level: once per environment (clients, configuration). Handler: everything about one event.","Global state survives, sometimes. `/tmp` too. After `return` everything is frozen.","Cold start = imports. Fewer packages, later imports, more memory, SnapStart, provisioned concurrency.","SnapStart: Python 3.12+, published versions. Ids, random numbers, connections after the restore.","Memory buys CPU: one core at 1,769 MB. Time limit up to 15 minutes, the default is 3 seconds.","S3 event: `unquote_plus(key)`, never write to where your trigger listens, expect doubles.","`aws-lambda-powertools`: Logger, Metrics, typed events, batches, idempotency."],
}),
/* == end lambda-python == */
/* == s3-dynamodb-python == */
's3-dynamodb-python': lesson({
  min: 40,
  learn: ["Let browsers load files directly by presigned addresses","Upload large files in parts and clean up what was left","Prevent lost updates with conditions in S3 and DynamoDB","Design keys in DynamoDB from the questions you will ask","Read and write items with the right types","Put several kinds of items into one table, and know when not to"],
  met: ["Input", "Operation", "Result"],
  boxes: [["br","The browser","user","Anna uploads photos"],["api","Our API","server","decides who may"],["s3","S3","folder","the photos"],["ddb","DynamoDB","db","albums and orders"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "Two gigabytes", h: "Does every photo have to pass through us?", 
      p: ["Anna wants to upload 400 wedding photos, about two gigabytes. The simple way: the browser sends each photo to our API, the API writes it into S3. So every byte travels twice, a worker is busy for minutes, and with Lambda it does not work at all, since a request there may have at most 6 MB. For looking at the photos it is the same in the other direction. Our program does nothing with the bytes; it only stands in the way.",
          "What the API really has to do is to **decide**: is this Anna, and does the album belong to her? Then it hands her a permit for exactly one file and a few minutes, and the browser speaks to S3 directly. The files go into **S3**, which can store anything but answer hardly any question. “Which albums does Anna have, newest first?” is answered by **DynamoDB**, a key-value database without a server. This lesson shows both, and one idea that they share: writing under a *condition*."],
      c: ["key","The API decides, S3 carries the bytes, DynamoDB answers the questions."], on: ["br"], o: {"mem":{"l":"Two gigabytes","c":["400 photos, 2 GB","through the API: every byte twice","with a permit: directly into S3"],"hl":[2]}},
      f: [["br","mem","good","through the API: every byte twice"]], note: "POST /albums/7/photos → {\"upload_url\": \"https://lab-photos.s3…&X-Amz-Signature=…\"}", m: ["400 photos, 2 GB","through the API: every byte twice","with a permit: directly into S3"], hub: [["java","aws-data"]] },
    { tag: "CONCEPT", n: "Objects and keys", h: "What is S3, and what is it not?", 
      p: ["S3 is a huge dict: a **key** such as `uploads/anna/1.jpg` leads to an **object**, that is bytes with a few metadata. There are no folders. The slash is a character like any other, and the console only draws folders from it; that is why “renaming a folder” means copying every object. An object cannot be changed in part either, only written anew as a whole. It may be up to 50 TB large since December 2025, but one single `put_object` takes at most 5 GB.",
          "Since 2020 S3 is strongly consistent: after a successful write everybody sees the new object at once, also in lists. If two write the same key at the same time, the last one wins, silently. Name keys so that nobody has to guess and nothing collides: `uploads/{customer_id}/{uuid}.jpg`, and never take the file name of the user as it is. Set `ContentType`, or else the browser downloads the photo instead of showing it. And let a **lifecycle rule** delete or move old files, instead of a program of your own."],
      c: ["key","Key → bytes. No folders, no partial changes, the last writer wins. Your own names, never those of the user."], on: ["s3"], o: {"mem":{"l":"Objects and keys","c":["rename the folder uploads/ to photos/","S3 knows no folders","copy and delete each of 3,400 objects"],"hl":[2]}},
      f: [["s3","mem","good","S3 knows no folders"]], note: "s3.put_object(Bucket=B, Key=f\"uploads/{user}/{uuid4()}.jpg\", Body=data, ContentType=\"image/jpeg\")", m: ["rename the folder uploads/ to photos/","S3 knows no folders","copy and delete each of 3,400 objects"] },
    { tag: "CONCEPT", n: "Presigned links", h: "How does Anna see a private photo?", 
      p: ["The bucket is private, and it stays private. A **presigned URL** is an address that contains a signature: our program calculates it with its own credentials, over the method, bucket, key, headers and an expiry time. `s3.generate_presigned_url(\"get_object\", Params={\"Bucket\": B, \"Key\": key}, ExpiresIn=300)` returns such an address, and it does so **without a call to AWS**, purely by calculation. Whoever has the address may do exactly this one thing until the time is over. If they change a letter of the key, the signature does not fit any more.",
          "Three consequences. First: you get an address for a photo that does not exist too, and even without having the right to it; the error appears only when somebody opens it. Second: the address is a key in itself. Whoever finds it in a chat or a log can use it, so keep the time short. Third: seven days are the maximum, but if you sign with the temporary credentials of a role, as on Lambda, the address dies **together with them**, often after a few hours or less. For large numbers of viewers, CloudFront with signed cookies is the better way."],
      c: ["key","Presigning is calculation, no call. The address is valid for one operation, one key and a short time, and for anybody who holds it."], on: ["api"], o: {"mem":{"l":"Presigned links","c":["ExpiresIn = 7 days, signed by a role","credentials end after an hour","403 ExpiredToken after an hour"],"hl":[2]}},
      f: [["api","mem","good","credentials end after an hour"]], note: "s3.generate_presigned_url(\"get_object\", Params={\"Bucket\": B, \"Key\": key}, ExpiresIn=300)", m: ["ExpiresIn = 7 days, signed by a role","credentials end after an hour","403 ExpiredToken after an hour"] },
    { tag: "PROBLEM", n: "Upload links", h: "What may a stranger send us?", 
      p: ["The same works for uploading, with `\"put_object\"`. But a PUT address says nothing about the **size**: whoever receives it for a photo can send 5 GB, again and again, and you pay for the storage. If you include `ContentType` in the parameters, it is signed too, and the browser must send exactly this header, otherwise it gets `SignatureDoesNotMatch`. That is the most frequent error with uploads. The second is CORS: the bucket has to allow the origin of your page, or the browser refuses.",
          "`generate_presigned_post` can do more. It signs a **policy** with conditions: the key must begin with `uploads/anna/`, the type with `image/`, and `[\"content-length-range\", 1, 20_000_000]` limits the size, checked by S3 itself. The content is checked by nobody. A file with the type `image/jpeg` can be anything. So let uploads land in a separate prefix, check them there after the S3 event, by opening and writing them anew, and only then move them to where others can see them. The module “Security Engineering in Python” continues this."],
      c: ["warn","A PUT address limits neither size nor content. Use the POST policy with content-length-range, and check the file afterwards."], bad: ["br"], o: {"mem":{"l":"Upload links","c":["presigned PUT for a photo","somebody sends 5 GB","S3 accepts it, and you pay"],"hl":[2]}},
      f: [["br","mem","bad","somebody sends 5 GB"]], note: "Conditions=[[\"content-length-range\", 1, 20_000_000], [\"starts-with\", \"$Content-Type\", \"image/\"]]", m: ["presigned PUT for a photo","somebody sends 5 GB","S3 accepts it, and you pay"] },
    { tag: "CONCEPT", n: "In parts", h: "How do 40 GB survive a broken line?", 
      p: ["The wedding film has 40 GB. If the line breaks after 39, a simple upload begins again from zero. With a **multipart upload** you open an upload, send numbered parts of 5 MB to 5 GB, at most 10,000, in any order and next to each other, and close it with the list of numbers and ETags. If a part fails, only this one is repeated. `s3.upload_file(name, B, key)` does it all by itself from 8 MB on, with ten threads; `TransferConfig` changes the numbers. For a stream of unknown length use `upload_fileobj`.",
          "Two things remain. If a program dies in the middle, the parts stay, **invisible** in normal lists, and cost money every month. A lifecycle rule `AbortIncompleteMultipartUpload` after some days belongs into every bucket. And the `ETag` of such an object is no longer the MD5 of the file, but a hash of the hashes with the number of parts at the end, `…-3`. For comparisons use the checksums of S3 instead: `ChecksumAlgorithm=\"SHA256\"`. Newer versions of boto3 send a checksum along anyway."],
      c: ["key","`upload_file` splits, repeats and works in parallel. Against forgotten parts: a lifecycle rule in every bucket."], on: ["s3"], o: {"mem":{"l":"In parts","c":["40 GB in 5,000 parts of 8 MB, part 4,711 fails","repeat this part","8 MB instead of 40 GB"],"hl":[2]}},
      f: [["s3","mem","good","repeat this part"]], note: "s3.upload_file(\"film.mp4\", B, key, Config=TransferConfig(multipart_chunksize=64 * 1024**2, max_concurrency=16))", m: ["40 GB in 5,000 parts of 8 MB, part 4,711 fails","repeat this part","8 MB instead of 40 GB"] },
    { tag: "CONCEPT", n: "Conditions in S3", h: "Two write the same file. Who wins?", 
      p: ["Two workers update `albums/7/index.json`. Both read version A, both add a photo, both write. The second one overwrites the first, and a photo is missing: a **lost update**. For a long time S3 could not prevent it, and people built locks in a database. Since the end of 2024 there are conditions for writing. `put_object(…, IfNoneMatch=\"*\")` writes only if the key does not exist yet. `put_object(…, IfMatch=etag)` writes only if the object still has the ETag that you have read.",
          "If the condition is not met, S3 answers `412 PreconditionFailed`, and nothing was written. Then you read again, apply your change to the new state, and try once more. If two conditional writes run into each other at the very same moment, a `409 ConditionalRequestConflict` is possible, and the remedy is the same. `IfNoneMatch=\"*\"` also makes a repeated job harmless: the second run sees that the result is there. This pattern is called **optimistic locking**, and in the next database you will meet it again."],
      c: ["key","`IfNoneMatch=\"*\"`: only if it is new. `IfMatch=etag`: only if nobody was faster. 412: read again and repeat."], on: ["s3"], o: {"mem":{"l":"Conditions in S3","c":["A and B read ETag \"a1\", A writes first","B writes with IfMatch=\"a1\"","412, no photo is lost"],"hl":[2]}},
      f: [["s3","mem","good","B writes with IfMatch=\"a1\""]], note: "s3.put_object(Bucket=B, Key=key, Body=new, IfMatch=old[\"ETag\"])", m: ["A and B read ETag \"a1\", A writes first","B writes with IfMatch=\"a1\"","412, no photo is lost"] },
    { tag: "THEORY", n: "Two keys", h: "How does DynamoDB find an item?", 
      p: ["A table in DynamoDB contains **items**, which are dicts of up to 400 KB. Only the key is fixed. The **partition key** (PK) decides by a hash on which partition the item lies, so that a table with a billion items answers as fast as one with a thousand. The optional **sort key** (SK) orders the items with the same PK. Both together are unique. If PK is the customer and SK the date, all orders of a customer lie next to each other, sorted by date.",
          "So there are cheap questions and expensive ones. `get_item` with the full key: one item, a few milliseconds. `query` with one PK and a condition on the SK, `begins_with`, `between` or `<`: neighbouring items in order, forwards or backwards. Everything else is a `scan`, which reads the whole table. By default reading is *eventually consistent*: right after writing you may still see the old state for a moment. With `ConsistentRead=True` you always see the newest, for twice the price, but not on global indexes."],
      c: ["key","PK says where, SK says in which order. Cheap are only get_item and query on one PK."], on: ["ddb"], o: {"mem":{"l":"Two keys","c":["PK = \"USER#anna\", SK begins_with \"ORDER#2026\"","one query, no search","Anna’s orders of 2026, in order"],"hl":[2]}},
      f: [["ddb","mem","good","one query, no search"]], note: "KeyConditionExpression=\"PK = :p AND begins_with(SK, :s)\"", m: ["PK = \"USER#anna\", SK begins_with \"ORDER#2026\"","one query, no search","Anna’s orders of 2026, in order"] },
    { tag: "PROBLEM", n: "Questions first", h: "Why is the filter no help?", 
      p: ["In SQL you design tables and ask later. In DynamoDB it is the other way round: first write down **every question** the application will ask, then choose the keys so that each becomes a `get_item` or a `query`. If a question is forgotten, there is no `JOIN` and no spontaneous `WHERE` to save you. Beginners then reach for `FilterExpression`, and it seems to work. But the filter works *after* reading: a scan with a filter reads a million items, pays for a million, and throws away 999,990.",
          "You also notice it by strange pages. Each call reads at most 1 MB, and only then comes the filter. So a page can contain two items or none, although more follow, and `Limit=10` means “read ten”, not “give me ten”. As in the last lesson, only a missing `LastEvaluatedKey` says that it is over. If your questions change every week, if you need reports, sums and joins, then take PostgreSQL. DynamoDB is good when the questions are known and the load is large or uneven."],
      c: ["warn","A filter saves network, not reading and not money. The question has to be in the key."], bad: ["ddb"], o: {"mem":{"l":"Questions first","c":["scan with FilterExpression status = \"open\"","1,000,000 items are read","10 come back, 1,000,000 are paid for"],"hl":[2]}},
      f: [["ddb","mem","bad","1,000,000 items are read"]], note: "1. list the questions   2. choose PK and SK   3. write code", m: ["scan with FilterExpression status = \"open\"","1,000,000 items are read","10 come back, 1,000,000 are paid for"] },
    { tag: "CONCEPT", n: "Types", h: "Why does it refuse my price?", 
      p: ["There are two ways to speak to DynamoDB. The **client** wants the type of each value: `{\"price\": {\"N\": \"12.90\"}, \"name\": {\"S\": \"Anna\"}}`. The resource `boto3.resource(\"dynamodb\").Table(\"lab\")` does it for you and takes normal dicts. That is why it is still popular, although resources get no new features. For the client the helpers `TypeSerializer` and `TypeDeserializer` in `boto3.dynamodb.types` do the same. But a `float` is refused: `TypeError: Float types are not supported. Use Decimal types instead.`",
          "Numbers have up to 38 digits and must not be rounded secretly, so use `Decimal(\"12.90\")`, with the text and not `Decimal(12.9)`. When reading, every number comes back as `Decimal`, which `json.dumps` cannot write: convert it at the edge, or let Pydantic do it. Names such as `name`, `status` or `date` are **reserved words**, more than 500 of them. In expressions you therefore write `#s` and give the real name in `ExpressionAttributeNames`. Values are always given as `:v`, which also protects against injection."],
      c: ["key","Decimal instead of float, `#name` for names, `:value` for values."], on: ["ddb"], o: {"mem":{"l":"Types","c":["put_item(Item={\"price\": 12.9})","Float types are not supported","Decimal(\"12.90\")"],"hl":[2]}},
      f: [["ddb","mem","good","Float types are not supported"]], note: "UpdateExpression=\"SET #s = :new\", ExpressionAttributeNames={\"#s\": \"status\"}, …", m: ["put_item(Item={\"price\": 12.9})","Float types are not supported","Decimal(\"12.90\")"] },
    { tag: "CONCEPT", n: "Conditions in DynamoDB", h: "How are two orders for the last frame prevented?", 
      p: ["One picture frame is left, and two customers order it at the same second. Both processes read `stock = 1`, both write 0, and one customer waits in vain. Never read, calculate and write back. `update_item` calculates **in the database**: `SET stock = stock - :one`, and a `ConditionExpression` allows it only if `stock >= :one`. The check and the change are one step that nothing can slip into. The second customer gets the error `ConditionalCheckFailedException`, and this is no breakdown but an answer: sold out.",
          "The same tool solves more. `attribute_not_exists(PK)` with `put_item` creates only what is new; without it `put_item` silently replaces the whole item. For larger changes give the item a `version`: read it, change it, write under the condition `version = :old` and increase it. That is `IfMatch` from S3 again. If several items must change together, `transact_write_items` takes up to 100 of them, all or nothing, at twice the price. `ReturnValues=\"ALL_NEW\"` gives you the new state without another call."],
      c: ["key","Let the database calculate and check in one step. ConditionalCheckFailedException is an answer, not a breakdown."], on: ["ddb"], o: {"mem":{"l":"Conditions in DynamoDB","c":["stock = 1, two orders at the same time","SET stock = stock - 1 IF stock >= 1","one succeeds, one is told “sold out”"],"hl":[2]}},
      f: [["ddb","mem","good","SET stock = stock - 1 IF stock >= 1"]], note: "ConditionExpression=\"attribute_not_exists(PK)\"   # create, never overwrite", m: ["stock = 1, two orders at the same time","SET stock = stock - 1 IF stock >= 1","one succeeds, one is told “sold out”"] },
    { tag: "CONCEPT", n: "One table", h: "Why do albums and orders share a table?", 
      p: ["The page of a customer shows the profile, the albums and the last orders. In SQL that is three tables and a join. DynamoDB has no join, but it can deliver neighbours in one query. So put different kinds of items under the same PK: `USER#anna` with the sort keys `PROFILE`, `ALBUM#7` and `ORDER#2026-06-20#81`. One query on `USER#anna` returns the whole page. The attributes are called neutrally `PK` and `SK`, since they mean something else for each kind. This is **single-table design**.",
          "It is quick and cheap for known questions, but hard to read, hard to change, and tools for reports are helpless. So do not do it out of principle. If the items are never read together, separate tables are clearer, and they cost nothing extra. A good middle way: one table per service, in which only that lies together what is read together. Write the keys in one place in your code, in small functions such as `order_key(user, day, number)`, and never build them by hand in ten places."],
      c: ["key","Put under one PK what is read together. If it is never read together, it does not need the same table."], on: ["ddb"], o: {"mem":{"l":"One table","c":["profile, albums and orders of Anna","query PK = \"USER#anna\"","the whole page with one call"],"hl":[2]}},
      f: [["ddb","mem","good","query PK = \"USER#anna\""]], note: "PK=USER#anna  SK=PROFILE · ALBUM#7 · ORDER#2026-06-20#81", m: ["profile, albums and orders of Anna","query PK = \"USER#anna\"","the whole page with one call"] },
    { tag: "CONCEPT", n: "A second view", h: "How do you find all open orders?", 
      p: ["The table is sorted by customer, but the workshop asks: “Which orders are open, oldest first?” For this there is the **global secondary index** (GSI): a copy of the table with other keys, which DynamoDB maintains by itself. An item appears in it only if it has the key attributes of the index. This is a gift: give only *open* orders the attribute `open_since`, remove it when they are finished, and the index contains exactly the open ones. That is called a **sparse index**.",
          "For a long time you had to glue values together, such as `GSI1SK = \"OPEN#2026-06-20#81\"`. Since November 2025 the key of an index may consist of several attributes, up to four for the partition and four for the sorting, so many of these artificial columns are superfluous in new tables. Remember: an index is always eventually consistent, costs storage and writes of its own, and you choose what is copied into it (`KEYS_ONLY`, `INCLUDE`, `ALL`). Twenty per table are possible at first, but two or three are normal."],
      c: ["key","A GSI is a copy with other keys, a moment behind. What lacks the key attributes is not in it, and that is useful."], on: ["ddb"], o: {"mem":{"l":"A second view","c":["100,000 orders, 12 are open","index on open_since, only open ones have it","the query reads 12"],"hl":[2]}},
      f: [["ddb","mem","good","index on open_since, only open ones have it"]], note: "UpdateExpression=\"SET #s = :done REMOVE open_since\"", m: ["100,000 orders, 12 are open","index on open_since, only open ones have it","the query reads 12"] },
    { tag: "PROBLEM", n: "Hot keys and leftovers", h: "Why is one key slow?", 
      p: ["A partition can manage about 1,000 writes and 3,000 reads per second. If the PK is the **date**, all writes of a day go to one partition, and `ProvisionedThroughputExceededException` or `ThrottlingException` appears while the rest of the table sleeps. Choose a PK with many different values, such as the customer or the album. If a single one is still too hot, for example a counter of all likes, spread it over `LIKES#0` to `LIKES#9`, write to one at random, and add up all ten when reading.",
          "A second trap is quiet. `batch_write_item` takes 25 items, `batch_get_item` 100, and both may answer with **success** and still leave some out: they stand in `UnprocessedItems`. Whoever does not look loses data without an error. The `batch_writer()` of the resource repeats them for you. And finally: items can delete themselves. If an attribute with a time in seconds is declared as **TTL**, DynamoDB removes the item after it, free of charge, but often hours later. So still check the time when you read."],
      c: ["warn","Many different partition keys. And after a batch always look at UnprocessedItems."], bad: ["ddb"], o: {"mem":{"l":"Hot keys and leftovers","c":["batch_write_item with 25 items, status 200","UnprocessedItems contains 3","three orders are lost if nobody looks"],"hl":[2]}},
      f: [["ddb","mem","bad","UnprocessedItems contains 3"]], note: "while left := client.batch_write_item(RequestItems=left)[\"UnprocessedItems\"]: pause()", m: ["batch_write_item with 25 items, status 200","UnprocessedItems contains 3","three orders are lost if nobody looks"] },
    { tag: "RECAP", n: "The rules", h: "What do you take along?", 
      p: ["The API decides and signs, and the browser speaks to S3. Links are short-lived, uploads are limited by a POST policy and checked afterwards, large files go in parts, and a lifecycle rule removes the leftovers. In DynamoDB write down the questions first, then the keys. Put together what is read together, and give other questions an index. Use `Decimal`, and look at `UnprocessedItems`. In both services a condition prevents that two overwrite each other, and a failed condition is a normal answer.",
          "Anna uploads her 400 photos in three minutes, directly from the browser, and our API has sent her 400 small answers and no photo. She then orders the last frame a tenth of a second after somebody else and reads “sold out” instead of waiting for weeks. Her order for prints has to go to the workshop, to the bill and to the shipping, though, and one of them is always just being restarted. So a call is not enough; it needs a queue that can wait. That is the next lesson."],
      c: ["key","Sign short, upload in parts, ask by key, write under a condition."], on: ["api"], o: {"mem":{"l":"The rules","c":["400 photos, one frame, two buyers","presigned POST, condition on stock","three minutes, one buyer, one honest answer"],"hl":[2]}},
      f: [["api","mem","good","presigned POST, condition on stock"]], note: "decide → sign → browser ↔ S3 · questions → keys → query", m: ["400 photos, one frame, two buyers","presigned POST, condition on stock","three minutes, one buyer, one honest answer"],
      table: [["Task","S3","DynamoDB"],["Only if it is new","IfNoneMatch=\"*\"","attribute_not_exists(PK)"],["Only if unchanged","IfMatch=etag","version = :old"],["Refused with","412 PreconditionFailed","ConditionalCheckFailedException"],["Largest piece","50 TB, 5 GB per put","400 KB per item"],["Clean up","lifecycle rule","TTL attribute"]] },
  ],
  code: { title: 'PYTHON', name: "links.py", lib: "botocore 1.36", src: `"""Presigned addresses are pure calculation: no network, not even a bucket is needed."""
import base64, json
from urllib.parse import parse_qs, urlsplit
import botocore.session
from botocore.config import Config

s3 = botocore.session.Session().create_client(
    "s3", region_name="eu-central-1", config=Config(signature_version="s3v4", s3={"addressing_style": "virtual"}),
    aws_access_key_id="AKIAEXAMPLEEXAMPLE00", aws_secret_access_key="example-not-real")

def look(url):
    parts, query = urlsplit(url), parse_qs(urlsplit(url).query)
    print(f"{parts.netloc}{parts.path}  valid for {query['X-Amz-Expires'][0]} s, signed headers: {query['X-Amz-SignedHeaders'][0]}")
    return query["X-Amz-Signature"][0]

get = lambda key: s3.generate_presigned_url("get_object", Params={"Bucket": "lab-photos", "Key": key}, ExpiresIn=300)
a, b = look(get("uploads/anna/1.jpg")), look(get("uploads/tom/1.jpg"))
print("the same signature for another photo:", a == b, "· length", len(a))

look(s3.generate_presigned_url("put_object", ExpiresIn=300,
     Params={"Bucket": "lab-photos", "Key": "uploads/anna/2.jpg", "ContentType": "image/jpeg"}))

post = s3.generate_presigned_post("lab-photos", "uploads/anna/\${filename}", ExpiresIn=300,
     Fields={"Content-Type": "image/jpeg"},
     Conditions=[["content-length-range", 1, 20_000_000], ["starts-with", "$Content-Type", "image/"]])
policy = json.loads(base64.b64decode(post["fields"]["policy"]))
print(post["url"])
for condition in policy["conditions"]:
    if isinstance(condition, list) or "bucket" in condition: print("  S3 will check:", condition)`, out: `lab-photos.s3.eu-central-1.amazonaws.com/uploads/anna/1.jpg  valid for 300 s, signed headers: host
lab-photos.s3.eu-central-1.amazonaws.com/uploads/tom/1.jpg  valid for 300 s, signed headers: host
the same signature for another photo: False · length 64
lab-photos.s3.eu-central-1.amazonaws.com/uploads/anna/2.jpg  valid for 300 s, signed headers: content-type;host
https://lab-photos.s3.eu-central-1.amazonaws.com/
  S3 will check: ['content-length-range', 1, 20000000]
  S3 will check: ['starts-with', '$Content-Type', 'image/']
  S3 will check: {'bucket': 'lab-photos'}
  S3 will check: ['starts-with', '$key', 'uploads/anna/']
` },
  codes: [{ title: 'PYTHON', name: "table.py", src: `"""A table with partition key and sort key, small enough to see what is read and what is refused."""
import bisect
from decimal import Decimal

class ConditionFailed(Exception): pass

class Table:
    def __init__(self): self.partitions, self.read = {}, 0

    def get(self, pk, sk):
        self.read += 1
        return next((i for k, i in self.partitions.get(pk, []) if k == sk), None)

    def put(self, pk, sk, item, condition=lambda old: True):
        """Check and write are one step."""
        rows, old = self.partitions.setdefault(pk, []), self.get(pk, sk)
        if not condition(old): raise ConditionFailed(f"{pk} {sk}")
        for value in item.values():
            if isinstance(value, float): raise TypeError("Float types are not supported. Use Decimal types instead.")
        if old is not None: rows[:] = [(k, i) for k, i in rows if k != sk]
        bisect.insort(rows, (sk, item), key=lambda row: row[0])

    def query(self, pk, prefix="", backwards=False):
        hits = [(k, i) for k, i in self.partitions.get(pk, []) if k.startswith(prefix)]
        self.read += len(hits)                                # only the neighbours are read
        return hits[::-1] if backwards else hits

    def scan(self, wanted):
        rows = [(k, i) for part in self.partitions.values() for k, i in part]
        self.read += len(rows)                                # everything is read, then filtered
        return [(k, i) for k, i in rows if wanted(i)]

lab = Table()
for n in range(1000):
    lab.put(f"USER#{n}", "PROFILE", {"name": f"customer {n}"})
    for order in range(3): lab.put(f"USER#{n}", f"ORDER#2026-0{order + 4}", {"status": "open" if n == order == 2 else "done"})
lab.put("USER#2", "ALBUM#7", {"title": "Wedding"})

def reads(what, call):
    lab.read = 0
    print(f"{what:34} {len(call()):2} found, {lab.read:5} read")

reads("query: the page of one customer", lambda: lab.query("USER#2"))
reads("query: the orders, newest first", lambda: lab.query("USER#2", "ORDER#", backwards=True))
reads("scan with a filter: open orders", lambda: lab.scan(lambda i: i.get("status") == "open"))
print([k for k, _ in lab.query("USER#2")])

lab.put("FRAME#oak", "STOCK", {"left": 1})
def order(customer):
    """Read, then write under the condition that nothing has changed since."""
    seen = lab.get("FRAME#oak", "STOCK")
    def write():
        lab.put("FRAME#oak", "STOCK", {"left": seen["left"] - 1}, condition=lambda old: old["left"] == seen["left"] and old["left"] >= 1)
        return f"{customer} gets the frame"
    return write
anna, tom = order("Anna"), order("Tom")                       # both have read left = 1
print(tom())
try: print(anna())
except ConditionFailed: print("Anna: sold out. In stock:", lab.get("FRAME#oak", "STOCK")["left"])

try: lab.put("USER#2", "PROFILE", {"name": "somebody else"}, condition=lambda old: old is None)
except ConditionFailed as error: print("already there:", error)
try: lab.put("FRAME#oak", "PRICE", {"price": 12.9})
except TypeError as error: print(error)
print(Decimal("12.90") * 3, 12.9 * 3)`, out: `query: the page of one customer     5 found,     5 read
query: the orders, newest first     3 found,     3 read
scan with a filter: open orders     1 found,  4001 read
['ALBUM#7', 'ORDER#2026-04', 'ORDER#2026-05', 'ORDER#2026-06', 'PROFILE']
Tom gets the frame
Anna: sold out. In stock: 0
already there: USER#2 PROFILE
Float types are not supported. Use Decimal types instead.
38.70 38.7
` }, { title: 'PYTHON', name: "parts.py", src: `"""A bucket that knows multipart uploads and conditions."""
import hashlib

class Refused(Exception): pass
md5 = lambda data: hashlib.md5(data, usedforsecurity=False)

class Bucket:
    def __init__(self, broken=()): self.objects, self.open, self.broken, self.sent = {}, {}, set(broken), 0

    def put(self, key, data, if_match=None, if_none_match=None):
        old = self.objects.get(key)
        if if_none_match == "*" and old: raise Refused("412 PreconditionFailed: it exists")
        if if_match and (not old or old[1] != if_match): raise Refused("412 PreconditionFailed: it was changed")
        self.objects[key] = data, md5(data).hexdigest()
        return self.objects[key][1]

    def create(self, key): self.open[key] = {}
    def part(self, key, number, data):
        self.sent += len(data)
        if number in self.broken:
            self.broken.discard(number)                       # fails once
            raise ConnectionError(f"part {number}")
        self.open[key][number] = data
        return md5(data).hexdigest()
    def complete(self, key, etags):
        parts = self.open.pop(key)
        data = b"".join(parts[n] for n in sorted(etags))
        etag = md5(b"".join(bytes.fromhex(etags[n]) for n in sorted(etags))).hexdigest() + f"-{len(etags)}"
        self.objects[key] = data, etag

def upload(bucket, key, data, size):
    bucket.create(key)
    etags = {}
    for number, start in enumerate(range(0, len(data), size), 1):
        for attempt in range(3):
            try: etags[number] = bucket.part(key, number, data[start:start + size]); break
            except ConnectionError as error: print("   repeat only", error)
    bucket.complete(key, etags)

film = bytes(range(256)) * 400                                # 102,400 bytes
bucket = Bucket(broken={3})
upload(bucket, "film.mp4", film, 30_000)
data, etag = bucket.objects["film.mp4"]
print("complete:", data == film, "· sent", bucket.sent, "instead of", 2 * len(film), "bytes")
print("ETag ends with", etag[-2:], "· is it the MD5 of the file?", etag == md5(film).hexdigest())
bucket.create("forgotten.mp4"); bucket.part("forgotten.mp4", 1, film)
print("visible:", list(bucket.objects), "· paid for as well:", list(bucket.open))

first = bucket.put("index.json", b"[1]", if_none_match="*")
bucket.put("index.json", b"[1, 2]", if_match=first)           # worker A was faster
for condition in ({"if_match": first}, {"if_none_match": "*"}):
    try: bucket.put("index.json", b"[1, 3]", **condition)      # worker B still knows the old state
    except Refused as error: print("worker B:", error)
print(bucket.objects["index.json"][0])`, out: `   repeat only part 3
complete: True · sent 132400 instead of 204800 bytes
ETag ends with -4 · is it the MD5 of the file? False
visible: ['film.mp4'] · paid for as well: ['forgotten.mp4']
worker B: 412 PreconditionFailed: it was changed
worker B: 412 PreconditionFailed: it exists
b'[1, 2]'
` }, { title: 'PYTHON', name: "albums.py", norun: true, src: `import uuid
from decimal import Decimal
import boto3
from boto3.dynamodb.conditions import Key
from botocore.config import Config
from botocore.exceptions import ClientError

s3 = boto3.client("s3", region_name="eu-central-1", config=Config(signature_version="s3v4"))
table = boto3.resource("dynamodb").Table("lab")

def upload_form(user: str, album: str) -> dict:
    """The API has checked before that the album belongs to the user."""
    return s3.generate_presigned_post(
        "lab-uploads", f"uploads/{user}/{album}/{uuid.uuid4()}.jpg", ExpiresIn=300,
        Fields={"Content-Type": "image/jpeg"},
        Conditions=[{"Content-Type": "image/jpeg"}, ["content-length-range", 1, 20_000_000]])

def page_of(user: str) -> dict:
    """Profile, albums and orders with one query (follow LastEvaluatedKey for more than 1 MB)."""
    page = {"PROFILE": [], "ALBUM": [], "ORDER": []}
    for item in table.query(KeyConditionExpression=Key("PK").eq(f"USER#{user}"))["Items"]:
        page[item["SK"].split("#")[0]].append(item)
    return page

def take_frame(frame: str, customer: str) -> bool:
    try:
        table.update_item(
            Key={"PK": f"FRAME#{frame}", "SK": "STOCK"},
            UpdateExpression="SET #left = #left - :one, last_buyer = :who",
            ConditionExpression="#left >= :one",
            ExpressionAttributeNames={"#left": "left"},
            ExpressionAttributeValues={":one": 1, ":who": customer})
        return True
    except ClientError as error:
        if error.response["Error"]["Code"] == "ConditionalCheckFailedException":
            return False                                       # sold out: an answer, not a breakdown
        raise

def open_orders():
    """The sparse index contains only orders that have the attribute open_since."""
    pages = boto3.client("dynamodb").get_paginator("query").paginate(
        TableName="lab", IndexName="open-orders", KeyConditionExpression="shop = :s",
        ExpressionAttributeValues={":s": {"S": "berlin"}})
    for page in pages:
        yield from page["Items"]

def new_order(user, day, number, total: Decimal):
    table.put_item(Item={"PK": f"USER#{user}", "SK": f"ORDER#{day}#{number}", "total": total, "shop": "berlin", "open_since": day},
                   ConditionExpression="attribute_not_exists(PK)")` }],
  quiz: [["What does generate_presigned_url send to AWS?",["The name of the bucket","Nothing, it only calculates","The credentials"],1,"That is why you get an address even for a photo that does not exist."],["A scan with a FilterExpression returns 10 of 1,000,000 items. How many do you pay for?",["10","None, filters are free","1,000,000"],2,"The filter works after reading. The question has to be in the key or in an index."],["Two workers read an item and both write back a changed version. How do you prevent a lost update?",["With a condition on the version that was read","By writing faster","With ConsistentRead=True"],0,"The second one gets ConditionalCheckFailedException, reads again and repeats. Consistent reading alone does not help."]],
  cheat: ["Look: `generate_presigned_url(\"get_object\", Params={...}, ExpiresIn=300)`: calculated, short-lived, whoever has it may use it.","Upload: `generate_presigned_post` with `[\"content-length-range\", 1, 20_000_000]`. Check the file afterwards.","Large files: `upload_file` splits by itself. Lifecycle rule `AbortIncompleteMultipartUpload` in every bucket.","S3 conditions: `IfNoneMatch=\"*\"` (new), `IfMatch=etag` (unchanged). 412: read again, repeat.","DynamoDB: questions first. `get_item` and `query` on one PK are cheap, `scan` reads everything, filters save nothing.","`Decimal(\"12.90\")`, `#name`, `:value`. New only: `attribute_not_exists(PK)`.","`SET stock = stock - :n` with `ConditionExpression=\"stock >= :n\"`: check and change in one step.","Other questions: GSI, sparse if possible. After batches look at `UnprocessedItems`. PK with many values."],
}),
/* == end s3-dynamodb-python == */
/* == sqs-eventbridge-python == */
'sqs-eventbridge-python': lesson({
  min: 38,
  learn: ["Explain what happens to a message between receiving and deleting","Choose the visibility timeout and extend it for long work","Report single failures of a batch instead of repeating all of it","Make a consumer idempotent with a key and a table","Distribute an event with SNS or EventBridge","Decide between standard and FIFO, SQS, SNS and EventBridge"],
  met: ["Input", "Operation", "Result"],
  boxes: [["shop","The shop","server","order 81 is paid"],["bus","The distributor","globe","SNS or EventBridge"],["q","The queue","inbox","SQS, one per receiver"],["work","The worker","gear","printing, billing, shipping"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "One order, three jobs", h: "What if the workshop is just being restarted?", 
      p: ["Anna has paid for order 81. Now the workshop has to print, the office has to write a bill, and the shipping has to reserve a parcel. The shop could call all three one after another. But then Anna waits for three answers, and if the workshop is just being restarted, her whole order fails, although she has paid. If the shop catches the error and goes on, nobody ever prints. And next month a fourth receiver wants to know about orders too, and the shop must be changed again.",
          "Between them belongs something that **keeps** the message until the receiver has time. AWS has three services for it. **SQS** is a queue: a message waits until one worker has done it. **SNS** is a loudspeaker: one message goes to many receivers at once. **EventBridge** is a switchboard: rules look into the event and decide where it goes. They are used together, and all of them share one property that your Python code has to deal with: a message can come twice."],
      c: ["key","SQS keeps, SNS spreads, EventBridge sorts by content. And each of them can deliver twice."], on: ["shop"], o: {"mem":{"l":"One order, three jobs","c":["order 81, the workshop is down for five minutes","direct call: error, queue: the message waits","printed five minutes later"],"hl":[2]}},
      f: [["shop","mem","good","direct call: error, queue: the message waits"]], note: "shop → EventBridge / SNS → one queue per receiver → worker", m: ["order 81, the workshop is down for five minutes","direct call: error, queue: the message waits","printed five minutes later"], hub: [["java","aws-messaging"]] },
    { tag: "THEORY", n: "Receive and delete", h: "Why is a message not gone after reading?", 
      p: ["A worker calls `receive_message`. SQS does not remove the message, it only makes it **invisible** for the others, 30 seconds by default. Along with it comes a `ReceiptHandle`, a kind of ticket. When the work is done, the worker calls `delete_message` with this ticket, and only then the message is gone. If the worker crashes in the middle, nobody deletes. The time runs out, the message becomes visible again, and another worker takes it. So nothing gets lost, without anybody noticing the crash.",
          "This explains the order in which you write it: receive, work, **then** delete. Whoever deletes first loses the message in a crash. Whoever forgets to delete does the work again every 30 seconds. The ticket belongs to this one delivery: if the message has been handed out again in the meantime, the old one is worth nothing. By the way, a queue is not called by anybody. Your worker asks, or Lambda asks for you and calls your function with a batch."],
      c: ["key","Receive makes it invisible, delete makes it gone. In between a crash is harmless."], on: ["q"], o: {"mem":{"l":"Receive and delete","c":["the worker crashes after 10 s, visibility 30 s","nobody deletes","after 30 s another worker receives it"],"hl":[2]}},
      f: [["q","mem","good","nobody deletes"]], note: "receive_message → do the work → delete_message(ReceiptHandle=…)", m: ["the worker crashes after 10 s, visibility 30 s","nobody deletes","after 30 s another worker receives it"] },
    { tag: "CONCEPT", n: "Asking politely", h: "How often should a worker ask?", 
      p: ["An empty queue answers at once with nothing. A loop without a pause therefore makes many requests per second, day and night, and you pay for each. With **long polling** the question waits at the queue: `WaitTimeSeconds=20` holds the connection open for up to 20 seconds and answers as soon as something arrives. So it is cheaper *and* quicker than asking every second. There is no reason for the default 0, so set the 20 at the queue itself as well.",
          "Take several at once: `MaxNumberOfMessages=10` is the maximum, and `delete_message_batch` and `send_message_batch` take ten too. A batch counts as one request (each 64 KB of it). But a batch call can succeed in part: the answer contains `Successful` and `Failed`, and the status is 200 in both cases. So look at `Failed`. In the answer to receiving, the key `Messages` is missing if there is none, as you know it from S3, so write `.get(\"Messages\", [])`. And the read timeout of your client must be longer than 20 seconds."],
      c: ["key","`WaitTimeSeconds=20` and batches of ten. After each batch call look at `Failed`."], on: ["work"], o: {"mem":{"l":"Asking politely","c":["empty queue, asked without a pause","86,400 requests per day at one per second, long polling: 4,320","the same speed for a twentieth of the price"],"hl":[2]}},
      f: [["work","mem","good","86,400 requests per day at one per second, long polling: 4,320"]], note: "sqs.receive_message(QueueUrl=URL, MaxNumberOfMessages=10, WaitTimeSeconds=20)", m: ["empty queue, asked without a pause","86,400 requests per day at one per second, long polling: 4,320","the same speed for a twentieth of the price"] },
    { tag: "PROBLEM", n: "Twice", h: "Why does Anna get two bills?", 
      p: ["The office worker writes the bill, sends it, and crashes before `delete_message`. After 30 seconds the message comes back, and Anna gets a second bill. Or the work took 40 seconds for once: after 30 a second worker received the same message, and both write. Or nothing at all went wrong, and SQS delivered twice, since it stores each message on several machines and one of them missed the deletion. Standard queues promise **at least once**, and nothing more.",
          "You cannot prevent this from outside. Even a perfect queue could not know whether the worker had sent the bill before it crashed. So the *work* must be such that a second time does no harm. That is called **idempotent**. Some things are so by nature: “set the state to paid” or “write the preview to this key”. Others are not: “send a mail”, “add 10”, “create a parcel”. Those need a memory of what has been done, and the next step shows how it is built."],
      c: ["warn","At least once means: sometimes twice. The queue cannot prevent it, only your code can."], bad: ["work"], o: {"mem":{"l":"Twice","c":["bill sent, crash before the deletion","the message becomes visible again","the second bill"],"hl":[2]}},
      f: [["work","mem","bad","the message becomes visible again"]], note: "idempotent(f): f(x) twice has the same effect as once", m: ["bill sent, crash before the deletion","the message becomes visible again","the second bill"] },
    { tag: "SOLUTION", n: "The memory", h: "How does the worker know that it is done?", 
      p: ["Each order has a key that is the same in both deliveries. Take one from the **content**, such as `bill#81`, and not the `MessageId`, because if the shop itself sends the order twice, there are two message ids. Before working, the worker writes this key into a table with the condition “only if it does not exist”. If that succeeds, it is the first and works. If not, it looks at the entry: *done* means skip and delete, *in progress* means another one is just at it, so leave the message alone for now.",
          "Here is the delicate point: the worker can crash after writing the key. Then “in progress” would stand there for ever, and nobody would write the bill. So this entry gets an expiry time a little longer than the work takes. With the result “done” it is kept for some days. If the work itself is a change in the same database, it is easier: put the key and the change into **one transaction**. `@idempotent_function` of Powertools does exactly this with a DynamoDB table."],
      c: ["key","A key from the content, written under a condition; in progress with a short expiry, done with a long one."], on: ["work"], o: {"mem":{"l":"The memory","c":["order 81 comes twice","put bill#81 if it does not exist","the second delivery is skipped"],"hl":[2]}},
      f: [["work","mem","good","put bill#81 if it does not exist"]], note: "table.put_item(Item={\"PK\": \"bill#81\", \"state\": \"busy\", …}, ConditionExpression=\"attribute_not_exists(PK) OR expires < :now\")", m: ["order 81 comes twice","put bill#81 if it does not exist","the second delivery is skipped"] },
    { tag: "CONCEPT", n: "How long invisible?", h: "What if the work takes longer?", 
      p: ["The **visibility timeout** is a bet on how long the work takes. Too short: a second worker begins while the first is still busy. Too long: after a crash everybody waits for a long time until the message comes back. Choose it a good deal longer than the slowest normal run, for example two minutes for a print job of 20 seconds. If Lambda reads the queue, AWS recommends at least six times the time limit of the function. The upper limit is 12 hours.",
          "If the duration varies strongly, extend while working: `change_message_visibility(…, VisibilityTimeout=60)` every 30 seconds, like a heartbeat from a second thread. As long as the worker lives, the message stays hidden; if it dies, it comes back within a minute. The same call with `0` returns a message at once, and with a growing number you build pauses between attempts, because SQS itself knows no backoff. With batches of ten remember that the clock runs for **all** from receiving on, also for the tenth, which has to wait for nine others."],
      c: ["key","Longer than the slowest normal run. For uncertain durations a heartbeat with `change_message_visibility`."], on: ["q"], o: {"mem":{"l":"How long invisible?","c":["10 messages of 20 s each, visibility 60 s","the fourth begins at 60 s","from here on others receive them as well"],"hl":[2]}},
      f: [["q","mem","good","the fourth begins at 60 s"]], note: "sqs.change_message_visibility(QueueUrl=URL, ReceiptHandle=handle, VisibilityTimeout=60)", m: ["10 messages of 20 s each, visibility 60 s","the fourth begins at 60 s","from here on others receive them as well"] },
    { tag: "PROBLEM", n: "Poison", h: "What does one broken message do?", 
      p: ["Order 82 has no address, because of a bug in the shop. The worker raises a `KeyError`, the message comes back, the worker raises again, every 30 seconds, for four days, since that is how long SQS keeps messages by default. Such a message is called *poison*. A few hundred of them, and your workers do nothing else. So every queue gets a second one, the **dead-letter queue** (DLQ), and a rule: after `maxReceiveCount` deliveries, for example five, SQS moves the message there.",
          "In the DLQ it waits for a human. That works only if somebody notices, so set an alarm on “more than 0 messages”. Look at the message, repair the bug, and send all back with *redrive*, by the console or `start_message_move_task`. Note that the retention goes on counting from the first sending in standard queues: give the DLQ the maximum of 14 days, or the messages vanish shortly after they arrive. And distinguish in your code: a database that is down is worth repeating, a missing address never gets better."],
      c: ["warn","No queue without a DLQ, no DLQ without an alarm. Retention of the DLQ: 14 days."], bad: ["q"], o: {"mem":{"l":"Poison","c":["order 82 without an address","5 deliveries, 5 × KeyError","into the dead-letter queue, the others go on"],"hl":[2]}},
      f: [["q","mem","bad","5 deliveries, 5 × KeyError"]], note: "RedrivePolicy={\"deadLetterTargetArn\": DLQ_ARN, \"maxReceiveCount\": \"5\"}", m: ["order 82 without an address","5 deliveries, 5 × KeyError","into the dead-letter queue, the others go on"] },
    { tag: "PROBLEM", n: "Batches in Lambda", h: "Why are nine good orders repeated?", 
      p: ["If Lambda reads the queue, your function receives `event[\"Records\"]` with up to ten messages (up to 10,000 with a waiting window). If the function returns normally, Lambda deletes all of them. If it raises, Lambda deletes **none**. So one broken order lets nine good ones come back, and they are processed again and again, until all ten end in the DLQ together. Catching the exception and going on is worse, for then the broken order is deleted and lost.",
          "The solution is called **partial batch response**. Switch on `ReportBatchItemFailures` for the connection, catch the errors one by one, and return the ids of the failed ones: `{\"batchItemFailures\": [{\"itemIdentifier\": message_id}]}`. Lambda deletes the rest. An empty list means that all went well. Careful with typing errors: if the answer contains an id that does not exist or a wrong key, the whole batch counts as failed. And if the setting is not switched on, your nice list is ignored, and everything is deleted. `BatchProcessor` of Powertools writes this for you."],
      c: ["warn","Without ReportBatchItemFailures there is only all or nothing. With it you return the failed ids, and only they come back."], bad: ["work"], o: {"mem":{"l":"Batches in Lambda","c":["10 orders, number 4 is broken","{\"batchItemFailures\": [{\"itemIdentifier\": \"m4\"}]}","nine deleted, one comes back"],"hl":[2]}},
      f: [["work","mem","bad","{\"batchItemFailures\": [{\"itemIdentifier\": \"m4\"}]}"]], note: "return {\"batchItemFailures\": [{\"itemIdentifier\": id} for id in failed]}", m: ["10 orders, number 4 is broken","{\"batchItemFailures\": [{\"itemIdentifier\": \"m4\"}]}","nine deleted, one comes back"] },
    { tag: "CONCEPT", n: "SNS", h: "How do three receivers get one order?", 
      p: ["A queue is for **one** kind of receiver: what the workshop deletes, the office never sees. So the shop publishes the order once to an SNS **topic**, and each receiver has a queue of its own that is subscribed to the topic. SNS puts a copy into each. This is called *fan-out*. The workshop can be down for an hour while the bills go on, and a fourth receiver subscribes without the shop learning about it. Always put a queue in between, since SNS itself does not keep anything for long.",
          "Two details that cost everybody an hour. Without `RawMessageDelivery` the body in the queue is an **envelope**: JSON whose field `Message` contains your JSON as a text, so you have to call `json.loads` twice. And the queue has to allow the topic to write into it, by a policy; if it is missing, nothing arrives, and there is no error in your program. With a *filter policy* a receiver gets only what it wants, for example only orders with `{\"country\": [\"DE\", \"AT\"]}`."],
      c: ["key","Publish once, one queue per receiver. Switch on raw delivery, and allow the topic to write to the queue."], on: ["bus"], o: {"mem":{"l":"SNS","c":["sns.publish(order 81)","three subscribed queues","three copies, each with its own fate"],"hl":[2]}},
      f: [["bus","mem","good","three subscribed queues"]], note: "order = json.loads(json.loads(record[\"body\"])[\"Message\"])   # without raw delivery", m: ["sns.publish(order 81)","three subscribed queues","three copies, each with its own fate"] },
    { tag: "CONCEPT", n: "EventBridge", h: "Who decides where an event goes?", 
      p: ["**EventBridge** receives events with a fixed frame: `Source` (“lab.shop”), `DetailType` (“OrderPaid”) and `Detail`, your data as JSON. **Rules** describe by a pattern which events they want, and name up to five targets: a queue, a function, a step function, an address outside. A pattern looks like the event itself, only that each value is a list of allowed ones: `{\"source\": [\"lab.shop\"], \"detail\": {\"total\": [{\"numeric\": [\">\", 100]}]}}`. Several fields must all fit, and within a list one is enough.",
          "In addition AWS itself reports there: a file has arrived in S3, a machine was stopped, a build failed. And the *Scheduler* calls something at fixed times, a cron without a server, with time zones. Compared with SNS it is slower, half a second is normal, and has limits per region, but it can filter by content much better and store events in an *archive*, from which you can replay them. If a target is not reachable, it tries for 24 hours with growing pauses, up to 185 times; after that the event is lost, unless the rule has a DLQ."],
      c: ["key","Rules look into the event. Pattern: all fields must fit, one value per list is enough. Give each rule a DLQ."], on: ["bus"], o: {"mem":{"l":"EventBridge","c":["{\"detail\": {\"total\": [{\"numeric\": [\">\", 100]}]}}","order with total 250","the rule fits, its targets are called"],"hl":[2]}},
      f: [["bus","mem","good","order with total 250"]], note: "events.put_events(Entries=[{\"Source\": \"lab.shop\", \"DetailType\": \"OrderPaid\", \"Detail\": json.dumps(order)}])", m: ["{\"detail\": {\"total\": [{\"numeric\": [\">\", 100]}]}}","order with total 250","the rule fits, its targets are called"] },
    { tag: "PROBLEM", n: "Success with failures", h: "Which events were never sent?", 
      p: ["`put_events` takes up to ten entries and answers with status 200, even if the bus has refused three of them. The number stands in `FailedEntryCount`, and in `Entries` there is an `ErrorCode` at the same position as in your request. `send_message_batch` has its `Failed`, `publish_batch` too. You already know this from `UnprocessedItems` in DynamoDB. A batch call in AWS never raises for single entries, so the check belongs in a small function that everybody uses.",
          "The second gap lies before the call. The shop stores the order and then sends the event. Between the two it can crash: paid, but nobody prints. The remedy is the **outbox**: the event is stored in the same transaction as the order, and a separate process sends it. With DynamoDB you get this for free: *DynamoDB Streams* reports every change of the table, and EventBridge Pipes or a function passes it on. The lesson “Webhooks” builds an outbox step by step, and here it is exactly the same."],
      c: ["warn","Look at `FailedEntryCount` after every `put_events`. And store the event together with the change, not after it."], bad: ["shop"], o: {"mem":{"l":"Success with failures","c":["put_events with 10 entries, status 200","FailedEntryCount: 3","three orders that nobody prints"],"hl":[2]}},
      f: [["shop","mem","bad","FailedEntryCount: 3"]], note: "failed = [e for e, r in zip(entries, answer[\"Entries\"]) if \"ErrorCode\" in r]", m: ["put_events with 10 entries, status 200","FailedEntryCount: 3","three orders that nobody prints"] },
    { tag: "CONCEPT", n: "FIFO", h: "When does the order matter?", 
      p: ["A standard queue delivers *roughly* in order. “Paid” can overtake “ordered”, and “cancelled” can overtake “paid”. Often a version number in the event is enough, as with webhooks. If the order has to be right, there is the **FIFO queue**, whose name ends in `.fifo`. Each message carries a `MessageGroupId`, for example the order number. Within one group the order is strict: while a message is being worked on, nothing else of this group is handed out. Different groups run next to each other.",
          "So the group decides about the speed. One group for everything means one worker, no matter how many you start. And a poison message blocks its group until it lands in the DLQ. A FIFO queue also removes doubles: messages with the same `MessageDeduplicationId` within five minutes are accepted only once. But this concerns only the **sending**. If your worker crashes before deleting, the message comes again here too, and so your work must be idempotent all the same. In a standard queue the `MessageGroupId` has another meaning: since 2025 it makes the queue *fair*, so that one large customer does not hold up the others."],
      c: ["key","FIFO: strict order per MessageGroupId, no double sending for five minutes. The consumer still has to be idempotent."], on: ["q"], o: {"mem":{"l":"FIFO","c":["1,000 orders, group = \"all\"","one message at a time","group = order number: many side by side"],"hl":[2]}},
      f: [["q","mem","good","one message at a time"]], note: "sqs.send_message(QueueUrl=URL, MessageBody=b, MessageGroupId=\"order-81\", MessageDeduplicationId=\"81-paid\")", m: ["1,000 orders, group = \"all\"","one message at a time","group = order number: many side by side"] },
    { tag: "TRADE-OFF", n: "Which one?", h: "What do you take when?", 
      p: ["One receiver that does work: **SQS** alone. Several receivers of the same message with a high rate: **SNS** with one queue each. Several sources and rules by content, or events of AWS itself: **EventBridge** with one queue each. If you need to read events again from last week, or in order for hours with a very high rate, then it is a log, that is Kinesis or Kafka, see the module “Messaging & Distributed Patterns”. And if one step depends on the result of the one before, it is no event at all but a process: Step Functions.",
          "Keep messages small. Since 2025 up to 1 MB is allowed in SQS and EventBridge, but it is billed by pieces of 64 KB, and a photo does not belong in a queue. Put it into S3 and send the key; this is called *claim check*. Observe two numbers: `ApproximateAgeOfOldestMessage`, how far the workers lag behind, and the number of messages in the DLQ. The length of the queue alone says little, for 10,000 messages can be two seconds of work or two days."],
      c: ["key","One worker: SQS. Many receivers: SNS + SQS. Rules by content: EventBridge + SQS. Watch the age of the oldest message."], on: ["bus"], o: {"mem":{"l":"Which one?","c":["10,000 messages in the queue","5,000 per second or 3 per minute?","2 seconds or 2 days: look at the age"],"hl":[2]}},
      f: [["bus","mem","good","5,000 per second or 3 per minute?"]], note: "alarm: ApproximateAgeOfOldestMessage > 300 or DLQ > 0", m: ["10,000 messages in the queue","5,000 per second or 3 per minute?","2 seconds or 2 days: look at the age"] },
    { tag: "RECAP", n: "The rules", h: "What do you take along?", 
      p: ["Receive, work, delete, in this order. Ask with long polling and in batches. Make the visibility timeout longer than the work, and extend it when you do not know. Expect every message twice, and remember what is done under a key from the content. In Lambda return the failed ids instead of raising. Every queue has a DLQ, and every DLQ an alarm. Publish once, give each receiver a queue of its own, and look into the answer of each batch call, for 200 does not mean that all went well.",
          "Order 81 is paid at 18:04. The workshop is being restarted, and its message waits. The office writes the bill at once, crashes before deleting, gets the message again, finds `bill#81` in its table and does nothing. Order 82 without an address lies in the DLQ, and somebody has got a mail about it. At 18:09 the workshop is back and prints. Nobody has noticed anything, least of all Anna. One question is left: how do you test all this without an AWS account and without a bill? That is the last lesson of this module."],
      c: ["key","Wait, repeat, remember, sort out. Then a restart is no event any more."], on: ["work"], o: {"mem":{"l":"The rules","c":["restart, crash, poison message","visibility, key, DLQ","each order printed and billed once"],"hl":[2]}},
      f: [["work","mem","good","visibility, key, DLQ"]], note: "receive → known? → work → remember → delete", m: ["restart, crash, poison message","visibility, key, DLQ","each order printed and billed once"],
      table: [["Service","Task","Keeps for"],["SQS standard","one kind of worker, at least once","4 days, up to 14"],["SQS FIFO","strict order per group","4 days, up to 14"],["SNS","copies to all subscribers","hardly at all: queue behind it"],["EventBridge","rules by content, events of AWS","tries for 24 hours, archive"]] },
  ],
  code: { title: 'PYTHON', name: "queue_model.py", src: `"""SQS in forty lines, with a clock that we turn ourselves."""
from collections import deque
from itertools import count

class Queue:
    def __init__(self, visibility=30, max_receives=None, dlq=None):
        self.visibility, self.max_receives, self.dlq = visibility, max_receives, dlq
        self.messages, self.now, self.ids, self.tickets = [], 0, count(1), count(1)

    def send(self, body): self.messages.append({"body": body, "id": f"m{next(self.ids)}", "visible": 0, "received": 0, "ticket": None})

    def receive(self, n=10):
        batch = []
        for m in list(self.messages):
            if len(batch) == n: break
            if m["visible"] > self.now: continue
            if self.max_receives and m["received"] >= self.max_receives:
                self.messages.remove(m); self.dlq.send(m["body"]); continue      # poison: out of the way
            m["received"] += 1
            m["visible"], m["ticket"] = self.now + self.visibility, f"t{next(self.tickets)}"
            batch.append(dict(m))
        return batch

    def delete(self, ticket):
        """Only the newest ticket counts."""
        found = [m for m in self.messages if m["ticket"] == ticket]
        for m in found: self.messages.remove(m)
        return bool(found)

    def extend(self, ticket, seconds):
        for m in self.messages:
            if m["ticket"] == ticket: m["visible"] = self.now + seconds

print("-- a crash")
q = Queue(); q.send("order 81")
first, = q.receive()
print("others see:", q.receive())
q.now = 30                                                     # the worker has crashed, nobody deleted
again, = q.receive()
print("after 30 s:", again["body"], "for the", again["received"], "nd time")
print("old ticket deletes:", q.delete(first["ticket"]), "· new ticket:", q.delete(again["ticket"]), "· left:", len(q.messages))

print("-- work of 80 s, visibility 30 s")
for heartbeat in (False, True):
    q = Queue(); q.send("print the album")
    m, = q.receive()
    others = 0
    for q.now in range(1, 81):
        if heartbeat and q.now % 20 == 0: q.extend(m["ticket"], 30)
        others += len(q.receive())
    print("heartbeat" if heartbeat else "without  ", "→ received by others:", others, "times")

print("-- poison")
dead = Queue(); q = Queue(max_receives=3, dlq=dead)
q.send("order 82 without an address"); q.send("order 83")
done, errors = deque(), 0
for q.now in range(0, 200, 30):
    for m in q.receive():
        if "without" in m["body"]: errors += 1; continue       # KeyError: we do not delete
        done.append(m["body"]); q.delete(m["ticket"])
print("done:", list(done), "· errors:", errors, "· in the dead-letter queue:", [m["body"] for m in dead.messages])`, out: `-- a crash
others see: []
after 30 s: order 81 for the 2 nd time
old ticket deletes: False · new ticket: True · left: 0
-- work of 80 s, visibility 30 s
without   → received by others: 2 times
heartbeat → received by others: 0 times
-- poison
done: ['order 83'] · errors: 3 · in the dead-letter queue: ['order 82 without an address']
` },
  codes: [{ title: 'PYTHON', name: "batch.py", src: `"""A batch with a broken order and with doubles: three handlers in comparison."""
import json

class Busy(Exception): pass

class Memory:
    """The idempotency table: a key, a state and an expiry time."""
    def __init__(self): self.rows, self.now = {}, 0
    def start(self, key, seconds):
        row = self.rows.get(key)
        if row and row["expires"] > self.now:
            if row["state"] == "done": return False
            raise Busy(key)                                    # another worker is at it
        self.rows[key] = {"state": "busy", "expires": self.now + seconds}
        return True
    def finish(self, key, days=7): self.rows[key] = {"state": "done", "expires": self.now + days * 86400}
    def forget(self, key): self.rows.pop(key, None)            # failed: the next attempt may begin

def run(handler, bodies, rounds=3):
    """What Lambda does with the answer: delete everything, nothing, or all but the reported ones."""
    queue, bills = {f"m{i}": b for i, b in enumerate(bodies, 1)}, []
    for _ in range(rounds):
        if not queue: break
        event = {"Records": [{"messageId": i, "body": json.dumps(b)} for i, b in queue.items()]}
        try: answer = handler(event, bills) or {}
        except Exception: continue                             # nothing is deleted
        keep = {f["itemIdentifier"] for f in answer.get("batchItemFailures", [])}
        queue = {i: b for i, b in queue.items() if i in keep}
    return bills, list(queue)

def bill(order, bills): bills.append(f"{order['id']} → {order['address']}")   # KeyError without an address

def naive(event, bills):
    for record in event["Records"]: bill(json.loads(record["body"]), bills)

def partial(event, bills):
    failed = []
    for record in event["Records"]:
        try: bill(json.loads(record["body"]), bills)
        except Exception: failed.append({"itemIdentifier": record["messageId"]})
    return {"batchItemFailures": failed}

memory = Memory()
def careful(event, bills):
    failed = []
    for record in event["Records"]:
        order = json.loads(record["body"])
        key = f"bill#{order['id']}"                            # from the content, not the message id
        try:
            if memory.start(key, seconds=60):
                try: bill(order, bills)
                except Exception: memory.forget(key); raise
                memory.finish(key)
        except Exception: failed.append({"itemIdentifier": record["messageId"]})
    return {"batchItemFailures": failed}

orders = [{"id": 80, "address": "Bonn"}, {"id": 81, "address": "Rome"}, {"id": 82}, {"id": 83, "address": "Oslo"}, {"id": 81, "address": "Rome"}]
for handler in (naive, partial, careful):
    bills, left = run(handler, orders)
    print(f"{handler.__name__:8} {len(bills)} bills for 3 orders with an address, still in the queue: {left}")
print("  ", bills)
memory.rows["bill#90"] = {"state": "busy", "expires": 60}
print("in progress elsewhere:", careful({"Records": [{"messageId": "m9", "body": '{"id": 90, "address": "Kiel"}'}]}, []))
memory.now = 61                                                # that worker has crashed: its entry has expired
print("after the expiry:     ", careful({"Records": [{"messageId": "m9", "body": '{"id": 90, "address": "Kiel"}'}]}, []))`, out: `naive    6 bills for 3 orders with an address, still in the queue: ['m1', 'm2', 'm3', 'm4', 'm5']
partial  4 bills for 3 orders with an address, still in the queue: ['m3']
careful  3 bills for 3 orders with an address, still in the queue: ['m3']
   ['80 → Bonn', '81 → Rome', '83 → Oslo']
in progress elsewhere: {'batchItemFailures': [{'itemIdentifier': 'm9'}]}
after the expiry:      {'batchItemFailures': []}
` }, { title: 'PYTHON', name: "rules.py", src: `"""Event patterns as in EventBridge: all fields must fit, one value per list is enough."""
import operator

COMPARE = {">": operator.gt, ">=": operator.ge, "<": operator.lt, "<=": operator.le, "=": operator.eq}
MISSING = object()

def fits_value(value, wanted):
    if not isinstance(wanted, dict): return value is not MISSING and value == wanted
    (kind, argument), = wanted.items()
    if kind == "exists": return (value is not MISSING) == argument
    if value is MISSING: return False
    if kind == "prefix": return isinstance(value, str) and value.startswith(argument)
    if kind == "anything-but": return value not in (argument if isinstance(argument, list) else [argument])
    if kind == "numeric":
        pairs = zip(argument[::2], argument[1::2])
        return isinstance(value, (int, float)) and all(COMPARE[op](value, limit) for op, limit in pairs)
    raise ValueError(f"unknown: {kind}")

def fits(event, pattern):
    for name, wanted in pattern.items():
        value = event.get(name, MISSING) if isinstance(event, dict) else MISSING
        if isinstance(wanted, dict):
            if not fits(value if value is not MISSING else {}, wanted): return False
        else:
            values = value if isinstance(value, list) else [value]
            if not any(fits_value(v, w) for v in values for w in wanted): return False
    return True

RULES = {
    "workshop": {"source": ["lab.shop"], "detail-type": ["OrderPaid"]},
    "insurance": {"detail-type": ["OrderPaid"], "detail": {"total": [{"numeric": [">", 100, "<=", 5000]}]}},
    "customs": {"detail": {"country": [{"anything-but": ["DE", "AT"]}]}},
    "previews": {"source": ["aws.s3"], "detail": {"object": {"key": [{"prefix": "uploads/"}]}}},
    "no-mail": {"detail-type": ["OrderPaid"], "detail": {"email": [{"exists": False}]}},
}
events = [
    {"source": "lab.shop", "detail-type": "OrderPaid", "detail": {"id": 81, "total": 250, "country": "DE", "email": "anna@example.org"}},
    {"source": "lab.shop", "detail-type": "OrderPaid", "detail": {"id": 83, "total": 12, "country": "CH"}},
    {"source": "lab.shop", "detail-type": "OrderCancelled", "detail": {"id": 81}},
    {"source": "aws.s3", "detail-type": "Object Created", "detail": {"object": {"key": "uploads/anna/1.jpg"}}},
]
for event in events:
    print(f"{event['detail-type']:15}", [name for name, pattern in RULES.items() if fits(event, pattern)])`, out: `OrderPaid       ['workshop', 'insurance']
OrderPaid       ['workshop', 'customs', 'no-mail']
OrderCancelled  []
Object Created  ['previews']
` }, { title: 'PYTHON', name: "worker.py", norun: true, src: `import json, os, signal
from datetime import timedelta
import boto3
from botocore.config import Config

sqs = boto3.client("sqs", config=Config(read_timeout=30))      # longer than the 20 s of long polling
events = boto3.client("events")
URL = os.environ["QUEUE_URL"]
running = True
signal.signal(signal.SIGTERM, lambda *_: globals().update(running=False))

def work():
    """A worker of our own, for example in a container."""
    while running:                                              # after SIGTERM finish the batch, then stop
        answer = sqs.receive_message(QueueUrl=URL, MaxNumberOfMessages=10, WaitTimeSeconds=20,
                                     MessageSystemAttributeNames=["ApproximateReceiveCount"])
        for message in answer.get("Messages", []):
            try:
                handle(json.loads(message["Body"]))
            except Retry:                                       # growing pauses: SQS has none of its own
                n = int(message["Attributes"]["ApproximateReceiveCount"])
                sqs.change_message_visibility(QueueUrl=URL, ReceiptHandle=message["ReceiptHandle"],
                                              VisibilityTimeout=min(900, 30 * 2 ** n))
            else:
                sqs.delete_message(QueueUrl=URL, ReceiptHandle=message["ReceiptHandle"])

def publish(orders):
    entries = [{"Source": "lab.shop", "DetailType": "OrderPaid", "Detail": json.dumps(o), "EventBusName": "lab"} for o in orders]
    answer = events.put_events(Entries=entries)                 # at most ten
    if answer["FailedEntryCount"]:
        raise RuntimeError([(o["id"], r["ErrorCode"]) for o, r in zip(orders, answer["Entries"]) if "ErrorCode" in r])

# ---- the same as a Lambda function with Powertools ----
from aws_lambda_powertools.utilities.batch import BatchProcessor, EventType, process_partial_response
from aws_lambda_powertools.utilities.idempotency import DynamoDBPersistenceLayer, IdempotencyConfig, idempotent_function

processor = BatchProcessor(event_type=EventType.SQS)
store = DynamoDBPersistenceLayer(table_name="idempotency")
config = IdempotencyConfig(event_key_jmespath="id", expires_after_seconds=int(timedelta(days=7).total_seconds()))

@idempotent_function(data_keyword_argument="order", persistence_store=store, config=config)
def write_bill(order: dict) -> dict:
    return {"bill": create_bill(order)}

def record_handler(record):
    write_bill(order=json.loads(record.body))

def handler(event, context):
    config.register_lambda_context(context)                     # knows how much time is left
    return process_partial_response(event=event, record_handler=record_handler, processor=processor, context=context)` }],
  quiz: [["When does a worker delete a message?",["Right after receiving","After the work is done","Never, SQS does it"],1,"If it crashes in between, the message becomes visible again and nothing is lost."],["A batch of ten in Lambda: one order fails. What do you do?",["Raise the exception","Catch it and return nothing","Return its id in batchItemFailures"],2,"With ReportBatchItemFailures only this message comes back. Raising repeats all ten, swallowing loses one."],["Does a FIFO queue make an idempotent consumer superfluous?",["No, after a crash before the deletion the message comes again","Yes, it delivers exactly once","Only with batches of one"],0,"The deduplication concerns the sending. What the worker did before it crashed no queue can know."]],
  cheat: ["`receive_message(MaxNumberOfMessages=10, WaitTimeSeconds=20)` → work → `delete_message(ReceiptHandle=...)`","Visibility timeout: longer than the slowest normal run; with Lambda six times its time limit. Heartbeat: `change_message_visibility`.","At least once: idempotent by a key from the content, written under a condition, with an expiry.","Lambda: `ReportBatchItemFailures` and `{\"batchItemFailures\": [{\"itemIdentifier\": id}]}`.","Every queue: DLQ with `maxReceiveCount` about 5, retention 14 days, alarm on > 0.","Fan-out: SNS or EventBridge → one queue per receiver. `RawMessageDelivery`, queue policy.","Pattern: all fields must fit, one value of each list. `put_events`: look at `FailedEntryCount`.","FIFO: order per `MessageGroupId`. Watch `ApproximateAgeOfOldestMessage`."],
}),
/* == end sqs-eventbridge-python == */
/* == aws-testing-python == */
'aws-testing-python': lesson({
  min: 36,
  learn: ["Separate the logic from AWS, so that most tests need no cloud","Test a call with the Stubber of botocore","Use moto, and know where it differs from AWS","Say what LocalStack and SAM are good for in 2026","Write a small IAM policy and predict what it allows","Decide what has to be tested in a real account"],
  met: ["Input", "Operation", "Result"],
  boxes: [["logic","The logic","code","plain Python"],["fake","The stand-in","box","Stubber, moto, LocalStack"],["iam","Permissions","shield","IAM: who may do what"],["real","The test account","globe","the real AWS"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "All green", h: "Why does it fail in the cloud all the same?", 
      p: ["The photo lab has 240 tests, and all are green. After the deployment not a single preview appears. The log says `AccessDenied … s3:PutObject`: the role of the function may read the uploads but not write the previews. No test could have noticed it, because in all of them AWS was replaced by an object that says yes to everything. The week before it was the other way round: the tests needed the real AWS, took eleven minutes, failed when the network was slow, and somebody’s test deleted the table of a colleague.",
          "So the question is not “with or without AWS?” but **which mistake is found where**. A wrong calculation needs no cloud. A misspelt parameter is found by a stand-in in milliseconds. A missing permission is known only by the real AWS. This lesson goes from the inside to the outside: plain logic, one prepared answer, a whole imitated service, and at last a small real one. In addition it explains the thing that fails most often: IAM, the permissions."],
      c: ["key","Each kind of test finds its own kind of mistake. Permissions are found only by the real AWS."], on: ["real"], o: {"mem":{"l":"All green","c":["240 green tests with an object that always says yes","deployment","AccessDenied: s3:PutObject"],"hl":[2]}},
      f: [["real","mem","good","deployment"]], note: "logic → Stubber → moto → emulator → test account", m: ["240 green tests with an object that always says yes","deployment","AccessDenied: s3:PutObject"] },
    { tag: "CONCEPT", n: "Logic without AWS", h: "What can be tested without any stand-in?", 
      p: ["Look at a typical handler: it reads the event, fetches an item, decides something, writes something. Only the deciding is yours, and it needs no AWS. So pull it out: `price(photos, frames, today)` is a function with normal arguments and a normal result. Twenty tests for it run in a hundredth of a second, and they are the ones that find most mistakes. What remains is a thin layer that carries data back and forth, and for it a few tests are enough.",
          "For this layer **hand the client in** instead of fetching it from a global variable: `class Albums: def __init__(self, table)`. Then a test can pass something else, without `patch` and without knowing where it was imported. Be careful with `MagicMock()`: it accepts every method and every parameter, `table.putt_item(Itm=…)` as well. The test is green, and the program is wrong. The module “Testing” calls this a mock that lies. For AWS there are better stand-ins, which know what the service really looks like."],
      c: ["key","Pull the decisions out of the handler, hand the client in. And never test AWS code with a bare MagicMock."], on: ["logic"], o: {"mem":{"l":"Logic without AWS","c":["MagicMock().putt_item(Itm=1)","every name is accepted","a green test for a wrong call"],"hl":[2]}},
      f: [["logic","mem","good","every name is accepted"]], note: "def handler(event, context): return respond(decide(load(event)))   # test decide()", m: ["MagicMock().putt_item(Itm=1)","every name is accepted","a green test for a wrong call"] },
    { tag: "CONCEPT", n: "The Stubber", h: "How do you test one single call?", 
      p: ["You already know the **Stubber** from the first lesson: it belongs to botocore, and nothing has to be installed. You prepare answers in the order in which they are needed, `stub.add_response(\"get_object\", answer, expected_params)`, and errors with `add_client_error(\"get_object\", \"NoSuchKey\")`. Inside `with Stubber(client) as stub:` nothing leaves the computer. A call with other parameters raises `StubAssertionError`, and `assert_no_pending_responses()` finds calls that were never made.",
          "Its strength is that the real botocore stays in the game. It checks your parameters and *also your prepared answer* against the model of the service, so a misspelt key in the test is found as well. Its best place is the **error path**: throttling, a missing object, access denied, an empty page in the middle. Such things are hard to produce with the real service. Its weakness: you write down what AWS will answer, and if you are mistaken, the test confirms your mistake. For longer sequences it also becomes tedious."],
      c: ["key","Stubber: prepared answers, real checking of the parameters, no installation. Ideal for error paths."], on: ["fake"], o: {"mem":{"l":"The Stubber","c":["get_object with a wrong bucket name","Stubber compares with expected_params","StubAssertionError"],"hl":[2]}},
      f: [["fake","mem","good","Stubber compares with expected_params"]], note: "stub.add_client_error(\"get_object\", service_error_code=\"NoSuchKey\", http_status_code=404)", m: ["get_object with a wrong bucket name","Stubber compares with expected_params","StubAssertionError"] },
    { tag: "THEORY", n: "moto", h: "How do you imitate a whole service?", 
      p: ["**moto** is a Python library that rebuilds about two hundred AWS services in memory, more or less completely. Under the decorator `@mock_aws` you create a bucket with the normal boto3, put something into it, and it is really there for the next call. When the test is over, everything is gone. So you test the *behaviour*, “after uploading twice there is one file”, and not a list of calls. Tests stay right when you rewrite the code behind them, and thousands of them run in a minute.",
          "How does it do that? boto3 has a system of **events**, and just before a request would be sent, `before-send` asks whether somebody already has an answer. moto registers there. Everything before it is real: the parameters are checked, the request is built and signed, and the answer is parsed. The program `mini_moto.py` of this lesson does the same for three operations of DynamoDB in thirty lines. Since version 5 there is only this one decorator, and the old ones such as `@mock_s3` are gone."],
      c: ["key","moto keeps a state in memory and answers at `before-send`. Test behaviour, not calls."], on: ["fake"], o: {"mem":{"l":"moto","c":["put_object, then list_objects_v2 under @mock_aws","the answer comes from memory","the object is in the list, no network"],"hl":[2]}},
      f: [["fake","mem","good","the answer comes from memory"]], note: "@mock_aws   def test_upload(): boto3.client(\"s3\").create_bucket(Bucket=\"lab\") …", m: ["put_object, then list_objects_v2 under @mock_aws","the answer comes from memory","the object is in the list, no network"] },
    { tag: "PROBLEM", n: "Traps with moto", h: "When does a test reach the real AWS?", 
      p: ["The worst case first: a client that was created **before** the mock began, or a test in which the decorator was forgotten. Then the call goes out with the credentials of your laptop, and the test deletes something real. So let a fixture that is active for all tests set invented credentials: `monkeypatch.setenv(\"AWS_ACCESS_KEY_ID\", \"testing\")`, likewise the secret, the token and the region. Then a mistake ends in an error and not in your account. Create clients inside the fixture, and import modules with global clients only there.",
          "The second trap is trust. moto does **not** check permissions unless you ask for it. It knows no throttling, no delay of an index, no cold start, and hardly any limits. A complicated `FilterExpression` or a rare operation may behave differently from AWS, or raise `NotImplementedError`. So a green test with moto says: “My code fits my picture of AWS.” That is worth a lot, because it is quick and finds most mistakes. But the picture itself has to be checked now and then against the original."],
      c: ["warn","Invented credentials for all tests, clients only inside the mock. And moto knows no permissions, limits or delays."], bad: ["fake"], o: {"mem":{"l":"Traps with moto","c":["client created at import, mock begins later","in unlucky cases the call goes to the real AWS","invented credentials turn it into an error"],"hl":[2]}},
      f: [["fake","mem","bad","in unlucky cases the call goes to the real AWS"]], note: "@pytest.fixture(autouse=True)  def no_real_aws(monkeypatch): monkeypatch.setenv(\"AWS_ACCESS_KEY_ID\", \"testing\")", m: ["client created at import, mock begins later","in unlucky cases the call goes to the real AWS","invented credentials turn it into an error"] },
    { tag: "CONCEPT", n: "Emulators", h: "What does a container do better?", 
      p: ["moto lives inside your Python process. If your system also contains a program in Go, Terraform and the command line, all of them should see the same bucket. For that there are **emulators**: a server on your computer that speaks the interface of AWS. With `endpoint_url=\"http://localhost:4566\"` or the variable `AWS_ENDPOINT_URL` boto3 talks to it, and the code stays the same. The best known is **LocalStack**, which also really runs Lambda functions in containers and connects queues with them.",
          "A note on the state of things: since March 2026 LocalStack exists only as *one* image that needs an account and an auth token, for the free plan too, and the open community version is no longer maintained. So check the terms before you build your pipeline on it. For smaller needs there are free ways: `moto_server` offers moto over HTTP for other languages, and *DynamoDB Local* is an official container from AWS for this one service. For all emulators the same holds as for moto: they imitate, and permissions are not checked in the free versions, or only in part."],
      c: ["key","An emulator is AWS over HTTP on your computer, for several languages and tools. LocalStack needs a token since March 2026."], on: ["fake"], o: {"mem":{"l":"Emulators","c":["Python, Go and Terraform in one test","AWS_ENDPOINT_URL=http://localhost:4566","all see the same bucket"],"hl":[2]}},
      f: [["fake","mem","good","AWS_ENDPOINT_URL=http://localhost:4566"]], note: "AWS_ENDPOINT_URL=http://localhost:4566 pytest tests/integration", m: ["Python, Go and Terraform in one test","AWS_ENDPOINT_URL=http://localhost:4566","all see the same bucket"] },
    { tag: "CONCEPT", n: "SAM", h: "How do you start a function on your own computer?", 
      p: ["A Lambda function consists of more than code: memory, trigger, role, environment variables. The **AWS Serverless Application Model** (SAM) describes that in a file `template.yaml`, a shorter form of CloudFormation. `sam build` packs the code with the right packages for Linux, `sam local invoke Thumbs -e events/photo.json` runs the function in a container that corresponds to the real runtime, and `sam local start-api` offers an HTTP address. So you find packing errors such as “Unable to import module” before the first deployment.",
          "`sam local generate-event s3 put` writes example events, so that you do not have to invent them. Save some real ones as well, with names and addresses removed. But mind: the local function calls the **real** AWS with your credentials if you do not say otherwise. The most useful command is `sam sync --watch`: it brings each change into your own stack in the cloud within seconds. Many teams therefore hardly use local imitation any more, but write unit tests and try out the rest in the original."],
      c: ["key","`sam build`, `sam local invoke` for packing and runtime, `sam sync --watch` for quick trying in the cloud."], on: ["fake"], o: {"mem":{"l":"SAM","c":["Pillow for the wrong system","sam local invoke in the Linux container","the import error appears before the deployment"],"hl":[2]}},
      f: [["fake","mem","good","sam local invoke in the Linux container"]], note: "sam build --use-container && sam local invoke Thumbs -e events/photo.json", m: ["Pillow for the wrong system","sam local invoke in the Linux container","the import error appears before the deployment"] },
    { tag: "CONCEPT", n: "In the real cloud", h: "What do you test in a test account?", 
      p: ["Everything between the services: does the bucket call the function, may the function write, does the message arrive in the queue, does a broken one end in the DLQ? For this each developer and each pull request gets **a stack of its own** with a name such as `lab-pr-481`, in an account that contains no customer data. After the test it is deleted again. Serverless services cost almost nothing when they are not used, so ten stacks side by side are no problem. A few such tests are enough, one per path through the system.",
          "Such tests are of a different kind. There is no answer to wait for, but at some time a file has to appear. So never `sleep(10)`, but **ask until it is there**, with an upper limit: `eventually(lambda: exists(\"previews/1.webp\"), timeout=30)`. Each test uses names of its own with a random part, so that parallel runs do not disturb each other. And a job that runs every night deletes stacks older than a day, because sooner or later a cancelled pipeline leaves something behind."],
      c: ["key","One temporary stack per branch, few tests, one per path. Ask until the result is there, never sleep."], on: ["real"], o: {"mem":{"l":"In the real cloud","c":["upload, sleep(10), check","the cold start took 11 s","red without a mistake; asking until 30 s: green"],"hl":[2]}},
      f: [["real","mem","good","the cold start took 11 s"]], note: "eventually(lambda: s3.head_object(Bucket=B, Key=key), timeout=30, every=0.5)", m: ["upload, sleep(10), check","the cold start took 11 s","red without a mistake; asking until 30 s: green"] },
    { tag: "THEORY", n: "IAM", h: "How does AWS decide who may do what?", 
      p: ["Every call to AWS is checked: may **this principal** (your role) perform **this action** (`s3:PutObject`) on **this resource** (`arn:aws:s3:::lab-previews/a.webp`)? The answer stands in *policies*, JSON documents with statements of `Effect`, `Action`, `Resource` and optionally `Condition`. The rule is short: at the beginning everything is **forbidden**. One statement with `Allow` that fits permits it. One statement with `Deny` that fits forbids it, no matter how many allow it. The order does not matter.",
          "A `*` stands for any number of characters, across slashes too, and `?` for exactly one. Actions are compared without regard to case, resources exactly. Several kinds of policies come together: the one on the role, the one on the resource, for example on the bucket, and limits from above for whole accounts. Within one account a permission in one of the first two is mostly enough; across accounts **both** must agree. The program `policy.py` rebuilds this decision, and with it you can predict what a policy really allows."],
      c: ["key","Forbidden by default. A fitting Allow permits, a fitting Deny always wins."], on: ["iam"], o: {"mem":{"l":"IAM","c":["Allow s3:* on everything, Deny s3:DeleteObject on lab-photos/*","delete a photo","forbidden"],"hl":[2]}},
      f: [["iam","mem","good","delete a photo"]], note: "explicit deny  >  allow  >  nothing said = forbidden", m: ["Allow s3:* on everything, Deny s3:DeleteObject on lab-photos/*","delete a photo","forbidden"] },
    { tag: "PROBLEM", n: "Too much, too little", h: "Why is s3:* on * no solution?", 
      p: ["When `AccessDenied` appears on a Friday afternoon, somebody writes `\"Action\": \"s3:*\", \"Resource\": \"*\"`, and it works. From now on a hole in the preview function, say in the library that opens images, is enough to read or delete **every** bucket of the account. That is the reason for **least privilege**: a program may do exactly what it needs, so a break-in costs one room and not the house. For previews that is `s3:GetObject` on `lab-uploads/*` and `s3:PutObject` on `lab-previews/*`, nothing more.",
          "The most frequent error is the resource. `s3:ListBucket` concerns the **bucket**, `arn:aws:s3:::lab-photos`, while `s3:GetObject` concerns the **objects**, `arn:aws:s3:::lab-photos/*`. Whoever writes only one of them gets a puzzling `AccessDenied`. In DynamoDB the index is a resource of its own, `table/lab/index/*`. With encryption by a key of your own you also need `kms:Decrypt`. And be careful with `iam:PassRole` on `*`: whoever may hand any role to a new function has all the rights of that role."],
      c: ["warn","Never `*` out of impatience. The bucket and its objects are two different resources, and an index is a third."], bad: ["iam"], o: {"mem":{"l":"Too much, too little","c":["s3:ListBucket on arn:aws:s3:::lab-photos/*","list the bucket","AccessDenied: the resource has to be the bucket itself"],"hl":[2]}},
      f: [["iam","mem","bad","list the bucket"]], note: "{\"Effect\": \"Allow\", \"Action\": \"s3:PutObject\", \"Resource\": \"arn:aws:s3:::lab-previews/*\"}", m: ["s3:ListBucket on arn:aws:s3:::lab-photos/*","list the bucket","AccessDenied: the resource has to be the bucket itself"] },
    { tag: "CONCEPT", n: "Testing permissions", h: "How do you find the right policy?", 
      p: ["Begin with nothing and let the errors lead you. The message names everything: who, which action, which resource, and often which kind of policy is missing or forbids. So add exactly this one line. In the other direction **IAM Access Analyzer** helps: it reads in the logs of CloudTrail what a role has really used and suggests a policy from it, and it warns of rights that have been unused for months. In SAM there are ready templates such as `S3ReadPolicy` and `DynamoDBCrudPolicy`, tied to one bucket or table.",
          "Some things can be checked without deploying. `aws iam simulate-custom-policy` answers “allowed” or “denied” for an action and a resource. A test can read your template and refuse a `*`: that is the program `policy.py` once more, now as a guard in the pipeline. Tools such as Checkov do the same with hundreds of rules. But the last word belongs to the test in the real account, running **with the role of the function** and not with your administrator rights. With those every permission test is green."],
      c: ["key","Start from zero, add what the message names. Check templates for `*`, and test with the role of the program."], on: ["iam"], o: {"mem":{"l":"Testing permissions","c":["tests run with administrator rights","the role lacks s3:PutObject","green, and still broken in operation"],"hl":[2]}},
      f: [["iam","mem","good","the role lacks s3:PutObject"]], note: "assert not [s for s in statements if s[\"Effect\"] == \"Allow\" and \"*\" in s[\"Action\"]]", m: ["tests run with administrator rights","the role lacks s3:PutObject","green, and still broken in operation"] },
    { tag: "TRADE-OFF", n: "How many of each?", h: "Where do you put your effort?", 
      p: ["Take the mistakes of the last months and ask for each: where would it have been found first? Usually it comes out like this. **Logic**: hundreds of tests, milliseconds each. **Layer to AWS**: some dozen with moto, the Stubber for error paths. **Configuration**: a few checks of the template. **Real cloud**: five to twenty, one per path, before each release. The more a system consists of glued services and the less of its own logic, the more weight belongs to the last kind.",
          "Two temptations to avoid. The first: imitate everything locally until the imitation is a project of its own, which nobody can keep up to date. The second: test only in the cloud, since that is “real”, and wait ten minutes for a typing error. A good sign is this: you can change a line of logic and know within five seconds whether it is right, and you can change a permission and know it within two minutes. If one of the two takes longer, there the next hour of work is well spent."],
      c: ["key","Many for the logic, some with moto, few in the real cloud. Five seconds for logic, two minutes for permissions."], on: ["logic"], o: {"mem":{"l":"How many of each?","c":["a typo in a parameter, a missing permission","moto: 0.1 s, test account: 2 min","each found at the cheapest place"],"hl":[2]}},
      f: [["logic","mem","good","moto: 0.1 s, test account: 2 min"]], note: "300 × logic · 40 × moto/Stubber · 5 × template · 10 × cloud", m: ["a typo in a parameter, a missing permission","moto: 0.1 s, test account: 2 min","each found at the cheapest place"] },
    { tag: "RECAP", n: "The rules", h: "What do you take along?", 
      p: ["Pull the logic out and test it as ordinary Python. Hand clients in, use the Stubber for single answers and errors and moto for behaviour, with invented credentials for all tests. Emulators help when several languages are involved, and SAM when packing or the runtime is in question. A few tests in a temporary real stack check what no imitation knows: triggers and permissions. A policy names actions and resources one by one, for everything is forbidden unless it is allowed, and a Deny always wins.",
          "The next time the previews move to a new bucket, a developer forgets the permission. The unit tests are green, as they were then. But in the pipeline a small stack appears, a test uploads one photo, asks for thirty seconds and reports `AccessDenied: s3:PutObject on lab-pr-481-previews`. One line, a second run, green, and the stack is gone. Module finished: the lab now runs without a server. What happens when all customers come at the same time, and how you find out before they do, is the topic of the next module."],
      c: ["key","Logic without AWS, behaviour with moto, permissions in the original. And least privilege from the first day."], on: ["iam"], o: {"mem":{"l":"The rules","c":["new bucket, forgotten permission","test stack of the pull request","found after two minutes, not after two days"],"hl":[2]}},
      f: [["iam","mem","good","test stack of the pull request"]], note: "forbidden → Allow fits? → Deny fits? → decision", m: ["new bucket, forgotten permission","test stack of the pull request","found after two minutes, not after two days"],
      table: [["Kind","Finds","Does not find"],["Logic","wrong calculation","everything about AWS"],["Stubber","wrong parameters, error paths","your wrong idea of the answer"],["moto","wrong behaviour","permissions, limits, delays"],["SAM local","packing, runtime","triggers, permissions"],["Test stack","permissions, connections","rare load, rare errors"]] },
  ],
  code: { title: 'PYTHON', name: "stubbed.py", lib: "botocore 1.36", src: `"""One call, tested with the Stubber: the good case, the expected error, the unexpected one."""
import io
import botocore.session
from botocore.exceptions import ClientError
from botocore.response import StreamingBody
from botocore.stub import ANY, Stubber

def make_client():
    return botocore.session.Session().create_client(
        "s3", region_name="eu-central-1", aws_access_key_id="testing", aws_secret_access_key="testing")

def caption(s3, photo):                                        # the code under test; the client is handed in
    try:
        return s3.get_object(Bucket="lab-photos", Key=f"captions/{photo}.txt")["Body"].read().decode()
    except ClientError as error:
        if error.response["Error"]["Code"] == "NoSuchKey": return "(no caption)"
        raise

def body(text):
    data = text.encode()
    return {"Body": StreamingBody(io.BytesIO(data), len(data))}

def check(name, prepare, expected):
    s3 = make_client()
    with Stubber(s3) as stub:
        prepare(stub)
        try:
            got = caption(s3, "81")
            stub.assert_no_pending_responses()                 # every prepared answer was used
        except (ClientError, AssertionError) as error: got = type(error).__name__
    print("ok  " if got == expected else "FAIL", name, "→", got)

right = {"Bucket": "lab-photos", "Key": "captions/81.txt"}
check("there is a caption", lambda s: s.add_response("get_object", body("Anna & Tom"), right), "Anna & Tom")
check("there is none", lambda s: s.add_client_error("get_object", "NoSuchKey", http_status_code=404), "(no caption)")
check("no permission", lambda s: s.add_client_error("get_object", "AccessDenied", http_status_code=403), "ClientError")
check("the test expects another key", lambda s: s.add_response("get_object", body("x"), {"Bucket": ANY, "Key": "81.txt"}), "StubAssertionError")

try: Stubber(make_client()).add_response("get_object", {"Boddy": b""})
except Exception as error: print(type(error).__name__, "- the prepared answer is checked too")

from unittest.mock import MagicMock
table = MagicMock()
table.putt_item(Itm={"PK": 1})                                 # two typing errors, and nobody complains
print("MagicMock:", table.putt_item.called)`, out: `ok   there is a caption → Anna & Tom
ok   there is none → (no caption)
ok   no permission → ClientError
ok   the test expects another key → StubAssertionError
ParamValidationError - the prepared answer is checked too
MagicMock: True
` },
  codes: [{ title: 'PYTHON', name: "mini_moto.py", lib: "botocore 1.36", src: `"""How moto works: the real botocore, but the answer comes from memory just before sending."""
import io, json
import botocore.session
from botocore.awsrequest import AWSResponse
from botocore.exceptions import ClientError

class Raw(io.BytesIO):
    def stream(self, *args, **kwargs): yield self.read()

class FakeDynamo:
    def __init__(self): self.tables, self.requests = {}, []

    def __call__(self, request, **kwargs):                     # called instead of the network
        operation = request.headers["X-Amz-Target"].decode().split(".")[1]
        self.requests.append(operation)
        status, answer = getattr(self, operation)(json.loads(request.body))
        return AWSResponse(request.url, status, {}, Raw(json.dumps(answer).encode()))

    def CreateTable(self, p):
        self.tables[p["TableName"]] = {}
        return 200, {"TableDescription": {"TableName": p["TableName"], "TableStatus": "ACTIVE"}}

    def PutItem(self, p):
        if p["TableName"] not in self.tables: return 400, {"__type": "x#ResourceNotFoundException", "message": "Requested resource not found"}
        table, key = self.tables[p["TableName"]], p["Item"]["PK"]["S"]
        if p.get("ConditionExpression") == "attribute_not_exists(PK)" and key in table:
            return 400, {"__type": "x#ConditionalCheckFailedException", "message": "The conditional request failed"}
        table[key] = p["Item"]
        return 200, {}

    def GetItem(self, p):
        item = self.tables[p["TableName"]].get(p["Key"]["PK"]["S"])
        return 200, {"Item": item} if item else {}

def mock_dynamodb():
    client = botocore.session.Session().create_client(
        "dynamodb", region_name="eu-central-1", aws_access_key_id="testing", aws_secret_access_key="testing")
    fake = FakeDynamo()
    client.meta.events.register("before-send.dynamodb", fake)
    return client, fake

def add_album(db, number, title):                              # the code under test
    try:
        db.put_item(TableName="lab", Item={"PK": {"S": f"ALBUM#{number}"}, "title": {"S": title}},
                    ConditionExpression="attribute_not_exists(PK)")
        return "created"
    except db.exceptions.ConditionalCheckFailedException: return "exists already"

db, fake = mock_dynamodb()
try: add_album(db, 7, "Wedding")
except ClientError as error: print(error.response["Error"]["Code"])
db.create_table(TableName="lab", KeySchema=[{"AttributeName": "PK", "KeyType": "HASH"}],
                AttributeDefinitions=[{"AttributeName": "PK", "AttributeType": "S"}], BillingMode="PAY_PER_REQUEST")
print(add_album(db, 7, "Wedding"), "·", add_album(db, 7, "Party"))
print(db.get_item(TableName="lab", Key={"PK": {"S": "ALBUM#7"}})["Item"]["title"])
print("Item" in db.get_item(TableName="lab", Key={"PK": {"S": "ALBUM#8"}}), fake.requests)
try: db.put_item(TableName="lab", Itm={})
except Exception as error: print(type(error).__name__, "- before anything reaches the stand-in")`, out: `ResourceNotFoundException
created · exists already
{'S': 'Wedding'}
False ['PutItem', 'CreateTable', 'PutItem', 'PutItem', 'GetItem', 'GetItem']
ParamValidationError - before anything reaches the stand-in
` }, { title: 'PYTHON', name: "policy.py", src: `"""The decision of IAM: forbidden by default, Allow permits, Deny wins. And a guard for the pipeline."""
import re

def listed(value): return value if isinstance(value, list) else [value]

def matches(pattern, text, ignore_case=False):
    regex = "".join(".*" if c == "*" else "." if c == "?" else re.escape(c) for c in pattern)
    return re.fullmatch(regex, text, re.I | re.S if ignore_case else re.S) is not None

def decide(policy, action, resource):
    allowed = False
    for s in policy["Statement"]:
        if not any(matches(a, action, True) for a in listed(s["Action"])): continue
        if not any(matches(r, resource) for r in listed(s["Resource"])): continue
        if s["Effect"] == "Deny": return "denied by a Deny"
        allowed = True
    return "allowed" if allowed else "denied (nothing allows it)"

UP, PRE = "arn:aws:s3:::lab-uploads", "arn:aws:s3:::lab-previews"
small = {"Statement": [
    {"Effect": "Allow", "Action": "s3:GetObject", "Resource": UP + "/*"},
    {"Effect": "Allow", "Action": ["s3:PutObject"], "Resource": PRE + "/*"}]}
impatient = {"Statement": [
    {"Effect": "Allow", "Action": "s3:*", "Resource": "*"},
    {"Effect": "Deny", "Action": "s3:Delete*", "Resource": UP + "/*"}]}
mistaken = {"Statement": [{"Effect": "Allow", "Action": ["s3:ListBucket", "s3:GetObject"], "Resource": UP + "/*"}]}

for name, policy, action, resource in [
    ("small", small, "s3:GetObject", UP + "/anna/1.jpg"),
    ("small", small, "s3:PutObject", UP + "/anna/1.jpg"),
    ("impatient", impatient, "s3:GetObject", "arn:aws:s3:::salaries/2026.xlsx"),
    ("impatient", impatient, "s3:DeleteObject", UP + "/anna/1.jpg"),
    ("mistaken", mistaken, "s3:GetObject", UP + "/anna/1.jpg"),
    ("mistaken", mistaken, "s3:ListBucket", UP)]:
    print(f"{name:9} {action:16} {resource.split(':::')[1]:26} {decide(policy, action, resource)}")

def findings(policy):
    """What a test in the pipeline should refuse."""
    for n, s in enumerate(policy["Statement"], 1):
        if s["Effect"] != "Allow": continue
        for a in listed(s["Action"]):
            if a == "*" or a.endswith(":*"): yield f"statement {n}: action {a}"
        for r in listed(s["Resource"]):
            if r == "*": yield f"statement {n}: resource *"
            for a in listed(s["Action"]):
                if a == "s3:ListBucket" and r.endswith("/*"): yield f"statement {n}: {a} needs the bucket, not its objects"

for name, policy in (("small", small), ("impatient", impatient), ("mistaken", mistaken)):
    print(name, "→", list(findings(policy)) or "nothing to complain about")`, out: `small     s3:GetObject     lab-uploads/anna/1.jpg     allowed
small     s3:PutObject     lab-uploads/anna/1.jpg     denied (nothing allows it)
impatient s3:GetObject     salaries/2026.xlsx         allowed
impatient s3:DeleteObject  lab-uploads/anna/1.jpg     denied by a Deny
mistaken  s3:GetObject     lab-uploads/anna/1.jpg     allowed
mistaken  s3:ListBucket    lab-uploads                denied (nothing allows it)
small → nothing to complain about
impatient → ['statement 1: action s3:*', 'statement 1: resource *']
mistaken → ['statement 1: s3:ListBucket needs the bucket, not its objects']
` }, { title: 'PYTHON', name: "test_lab.py", norun: true, src: `# conftest.py + tests: pytest, moto 5, and one test in the real test account
import json, os, time, uuid
import boto3, pytest
from moto import mock_aws

@pytest.fixture(autouse=True)
def no_real_aws(request, monkeypatch):
    if "cloud" in request.keywords: return                      # these tests want the original
    for name in ("AWS_ACCESS_KEY_ID", "AWS_SECRET_ACCESS_KEY", "AWS_SESSION_TOKEN"):
        monkeypatch.setenv(name, "testing")
    monkeypatch.setenv("AWS_DEFAULT_REGION", "eu-central-1")
    monkeypatch.delenv("AWS_PROFILE", raising=False)

@pytest.fixture
def buckets(no_real_aws):
    with mock_aws():
        s3 = boto3.client("s3")                                 # created inside the mock
        for name in ("lab-uploads", "lab-previews"):
            s3.create_bucket(Bucket=name, CreateBucketConfiguration={"LocationConstraint": "eu-central-1"})
        yield s3

def test_second_event_changes_nothing(buckets, photo_event):
    import thumbs                                               # has a client at module level: import it only here
    buckets.put_object(Bucket="lab-uploads", Key="anna/1.jpg", Body=open("tests/photo.jpg", "rb").read())
    thumbs.handler(photo_event("anna/1.jpg"), None)
    thumbs.handler(photo_event("anna/1.jpg"), None)
    assert buckets.list_objects_v2(Bucket="lab-previews")["KeyCount"] == 1

def eventually(check, timeout=30, every=0.5):
    end = time.monotonic() + timeout
    while True:
        try:
            if result := check(): return result
        except Exception:
            if time.monotonic() > end: raise
        assert time.monotonic() < end, "it did not happen in time"
        time.sleep(every)

@pytest.mark.cloud                                              # pytest -m cloud, against the stack of this branch
def test_upload_makes_a_preview():
    s3, stack = boto3.client("s3"), os.environ["STACK"]         # for example lab-pr-481
    key = f"test/{uuid.uuid4()}.jpg"
    s3.upload_file("tests/photo.jpg", f"{stack}-uploads", key)
    assert eventually(lambda: s3.head_object(Bucket=f"{stack}-previews", Key=key))["ContentType"] == "image/webp"

def test_template_has_no_wildcards():                           # sam build && sam validate have run before
    template = json.load(open("build/template.json"))
    for name, resource in template["Resources"].items():
        for policy in resource.get("Properties", {}).get("Policies", []):
            assert not list(findings(policy.get("PolicyDocument", {"Statement": []}))), name` }],
  quiz: [["Which mistake is NOT found by a test with moto?",["A misspelt parameter","A missing permission of the role","A file that is written twice under different names"],1,"moto checks no permissions unless you ask for it. Only a test in the real account with the role of the function shows it."],["One statement allows s3:* on everything, another denies s3:DeleteObject on lab-photos/*. May a photo be deleted?",["No, a fitting Deny always wins","Yes, the first statement comes first","Yes, the wildcard is stronger"],0,"The order does not matter: explicit deny before allow, and without an allow it is forbidden."],["How does a test wait for a preview in the real cloud?",["sleep(10)","It does not wait","It asks again and again until a time limit"],2,"A fixed pause is too short on bad days and too long on good ones."]],
  cheat: ["Logic as plain functions, clients handed in. No bare `MagicMock` for AWS.","`Stubber(client)`: `add_response(op, answer, expected)`, `add_client_error(op, code)`, `assert_no_pending_responses()`.","`from moto import mock_aws`: state in memory. No permissions, limits, delays.","For all tests: `AWS_ACCESS_KEY_ID=testing`. Create clients inside the mock only.","Emulator: `AWS_ENDPOINT_URL=http://localhost:4566`. LocalStack needs an auth token since March 2026.","`sam build --use-container`, `sam local invoke Name -e event.json`, `sam sync --watch`.","IAM: forbidden → Allow fits: allowed → Deny fits: forbidden. `ListBucket` on the bucket, `GetObject` on `bucket/*`.","Cloud tests: a stack per branch, names with a random part, `eventually(check, timeout=30)`, with the role of the program."],
}),
/* == end aws-testing-python == */
};
