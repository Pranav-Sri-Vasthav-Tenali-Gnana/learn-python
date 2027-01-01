// Hand-made scenes for project P2. A step with a task shows the problem in motion and stops at the question, never at the answer.
import { sc } from './sc.js';

const scenes = {
  'Many people': sc(`w web page /v || p phone app /v || s script /v
      a <server> the service /h
      d <db> database /g
      q who is asking? /b || r two at the same time? /b`, [
    ['Three programs want the same tasks.', '-a,d,q,r'],
    ['Nobody gets the database itself. They all talk to a service.', '+a, +d, w>a, p>a, s>a'],
    ['Only the service reads and writes.', 'a>d'],
    ['Each request has to prove who sent it.', '+q, a>q'],
    ['Many of them arrive at the same moment.', '+r, w>a 1, p>a 2, s>a 3'],
    ['The service decides who may do what, and trusts nobody.', '^a, a:g'],
  ]),
  'The finished service': sc(`m <user> Maya /v || r <user> Ravi /v
      s <server> the service /g
      o >answers:4:640`, [
    ['Maya creates a task.', '-r, m>s POST /tasks, o+=201  id 1  todo  version 1'],
    ['She starts to work on it.', 'm>s PATCH /tasks/1, o+=200  id 1  doing  version 2'],
    ['Ravi asks for the same address.', '+r, r>s GET /tasks/1'],
    ['He does not learn that the task exists.', 's>r! 404, o+=404  there is no task 1'],
    ['Maya mistypes the name of a field.', 'm>s titel: typo, s>m! 422'],
    ['The answer names the field that is wrong.', 'o+=422  title: Field required, ^o'],
  ]),
  'Addresses': sc(`c <user> a client /v
      a GET /tasks/7/finish /n || b POST /finishTask?id=7 /n
      p PUT /tasks /n || d PATCH /tasks/7 /n
      t %task 7;status=doing /h`, [
    ['Task 7 is finished. The client has to say so.', '-a,b,p,d'],
    ['Four ways to write the request.', '+a, +b, +p, +d, c>a, c>b, c>p, c>d'],
    ['An address should name a thing …', '^t'],
    ['… and the method should say what happens to it.', '^a,b,p,d'],
    ['The address stays for years. Which one would you choose?', 'a:h, b:h, p:h, d:h'],
  ]),
  'The files': sc(`h HTTP /v
      a api.py /h || m main.py /n
      s schemas.py /v || r repository.py /v || k security.py /v
      d domain.py /g || p paging.py /g || b db.py /g`, [
    ['A request arrives at the outer layer.', '-s,r,k,d,p,b,m, h>a'],
    ['The api joins everything to HTTP. It calls inwards.', '+s, +r, +k, a>s, a>r, a>k'],
    ['The inner files know nothing about HTTP.', '+d, +p, +b, a>d, a>p, r>b'],
    ['Only the repository contains SQL.', '^r, r:h'],
    ['main.py reads the environment and starts the api.', 'r:v, +m, m>a'],
    ['The arrows point inwards. None comes back.', '^d,p,b'],
  ]),

  'Allowed moves': sc(`t todo /v || d doing /h || f done /g
      -
      q done → doing ? /b
      r the same request twice /n`, [
    ['A task starts as todo.', '-q,r, ^t'],
    ['It can be started, and finished.', 't>d, d>f'],
    ['It can go back, or skip a state.', 'd>t, t>f'],
    ['A finished task is opened again as todo.', 'f>t'],
    ['One move is forbidden: the team counts how often work is reopened.', '+q, f>d!'],
    ['And an answer gets lost, so a client sends “done” a second time.', '+r, r>f'],
    ['How do you write these rules so that anybody can read them?', '^t,d,f, ^q'],
  ]),
  'Settings': sc(`e %environment;DATABASE_URL=sqlite…;TOKEN_SECRET=(missing) /h
      s <server> the service starts /v
      l $status=looks healthy || u <user> Maya signs in /v
      x 500 at nine o'clock /b`, [
    ['The settings come from the environment.', '-l,u,x, e>s'],
    ['One of them is missing. The service starts anyway.', '+l, s>l, e:b'],
    ['Hours later somebody signs in for the first time.', '+u, u>s'],
    ['Only now the secret is needed.', '+x, s>x!, l:b'],
    ['The mistake was made at the start, and seen much later.', '^e, ^x'],
    ['When should the program notice it, and what should the message say?', '^s'],
  ]),

  'Tables': sc(`u %users;id=1;email=maya@example.com;password_hash=$argon2id… /v || t %tasks;id=7;owner_id=1;title=plan;status=todo;version=1 /g
      i index (owner_id; id) /h || q unique email /h
      a register maya@… /n || b register maya@… /n`, [
    ['Two tables. One row for each user.', '-t,i,q,a,b'],
    ['Each task belongs to exactly one user.', '+t, t>u owner_id'],
    ['An index for the most frequent question: the next tasks of this user.', '+i, i>t'],
    ['Two registrations arrive in the same millisecond.', '+a, +b, a>u, b>u'],
    ['Only the database can keep this rule.', '+q, u>q, b:b, a:g'],
    ['Each rule has a name, so a migration can find it later.', '^i,q'],
  ]),
  'Why async': sc(`a request A /v || b request B /v || c request C /v
      l <loop> event loop: one thread /h
      d <db> database /g
      w $waiting=0`, [
    ['Three requests and one thread.', 'a>l'],
    ['A needs the database. The thread would only wait.', 'l>d A, w=1'],
    ['With await it takes the next request instead.', 'b>l, l>d B, w=2'],
    ['And the next one.', 'c>l, l>d C, w=3'],
    ['The answers come when they are ready.', 'd>l A, w=2, a:g'],
    ['So what has become faster, and what has not?', '^d, ^l'],
  ]),
  'First migration': sc(`a 0001: users and tasks /v || b 0002: version /v
      c <> alembic upgrade head /h
      d %database;alembic_version=(empty);tables=none /n
      m <> models in db.py /g || q alembic check /g`, [
    ['Each step of the schema is a file. It knows its predecessor.', '-m,q,c, b>a after'],
    ['The database stores how far it is.', '^d'],
    ['The first step creates two tables.', '+c, c>a, a>d, d.alembic_version=0001, d.tables=users + tasks'],
    ['The second one adds a column.', 'c>b, b>d, d.alembic_version=0002, d:g'],
    ['Do the models and the migrations describe the same tables?', '+m, +q, m>q, d>q'],
    ['Alembic compares them. Nothing is missing.', 'q=check: nothing to do:g, ^q'],
  ]),
  'A new column': sc(`h id|title|version || e id|title|version
      r 1|plan|? || _
      s 2|report|? || _
      t 10000|last one|? || _
      m <> ADD COLUMN version NOT NULL /h
      p default=1 in Python /v`, [
    ['On the right a test database: the table is empty.', '-m,p'],
    ['The migration adds a column that must not be empty.', '+m, m>e, e:g'],
    ['On the left is production. The rows were written last month.', '^r,s,t'],
    ['The same migration arrives.', 'm>h!, r:b, s:b, t:b'],
    ['There is a default, but it lives in Python.', '+p, p>m!'],
    ['What should stand in the new column of these rows, and who can know it?', '^r,s,t'],
  ]),
  'Only my tasks': sc(`r <user> Ravi: signed in /v
      q GET /tasks/8 /v || c signed in? yes /g
      s SELECT … WHERE id = 8 /h
      t %task 8;owner=Maya;title=salary talk /g`, [
    ['Ravi has an account, and a good token.', '-q,c,s,t'],
    ['He changes the number in the address.', '+q, r>q'],
    ['The login is checked. It is in order.', '+c, q>c'],
    ['The task is loaded by its number.', '+s, q>s, +t, s>t'],
    ['And there it is.', 't>r! salary talk, t:b'],
    ['Nobody made a mistake that a test would show. Which question was never asked?', '^s'],
  ]),
  '403 or 404': sc(`r <user> Ravi /v
      a GET /tasks/1 /n || b GET /tasks/2 /n || c GET /tasks/3 /n
      s <server> the service /h
      n %Ravi's notes;1=?;2=?;3=? /n`, [
    ['Ravi tries the numbers one after the other.', 'r>a, r>b, r>c'],
    ['Task 1 belongs to Maya. Number 2 was never given.', 'a>s, b>s'],
    ['Suppose the service says 403 for the first one …', 's>a! 403, n.1=exists:h'],
    ['… and 404 for the second one.', 's>b 404, n.2=free:h'],
    ['He may read nothing, and his notes fill up anyway.', 'c>s, s>c! 403, n.3=exists:h, n:b'],
    ['What should the service say so that he learns nothing?', '^n'],
  ]),

  'Pages': sc(`n new! /b
      a 9 /v || b 8 /v || c 7 /v || d 6 /n || e 5 /n || f 4 /n
      o OFFSET 3 LIMIT 3 /h
      s $page 1=– || t $page 2=–`, [
    ['Newest first, three on a page.', '-n,o'],
    ['Ravi reads the first page.', 's=9 8 7, s:g, ^a,b,c'],
    ['While he reads, somebody adds a task.', '+n'],
    ['It stands first now. Everything moves down by one.', 'a=10, b=9, c=8, d=7, e=6, f=5, n>a'],
    ['Page 2: skip three, take three.', '+o, o>d, t=7 6 5'],
    ['The 7 appears twice.', 't:b, ^d, d:b'],
    ['Counting places is the problem. What could the client send instead?', '^o'],
  ]),
  'The cursor': sc(`s <server> the service /h
      a id:42 /v || b aWQ6NDI /g
      c <user> a client /v
      x "" /b || y id:-6 /b || z äöü /b`, [
    ['The page ended with task 42.', '-b,x,y,z, s>a'],
    ['The place becomes a short text that says nothing.', '+b, a>b base64'],
    ['The client keeps it and sends it back.', 'b>c, c>s aWQ6NDI'],
    ['But it comes from outside. Anybody can send anything.', '+x, c>x'],
    ['A negative number, well packed.', '+y, c>y, y>s!'],
    ['Or no base64 at all.', '+z, c>z, z>s!'],
    ['How do you read it so that only our own cursors pass?', '^x,y,z'],
  ]),
  'One more row': sc(`q <user> a client: limit 2 /v
      a 1 /v || b 2 /v || c 3 /n || d 4 /n || e 5 /n
      n %answer;items=1 and 2;next=? /h
      k SELECT count(*): reads all rows /b`, [
    ['The client wants two tasks.', '-n,k, q>a'],
    ['They are found quickly, with the index.', 'a:g, b:g, +n, a>n, b>n'],
    ['The answer should also say whether the list goes on.', '^n'],
    ['Counting would tell. It reads every row of the user.', '+k, k>a, k>c, k>e'],
    ['For a page of two rows that is a high price.', 'k:b, ^k'],
    ['You need only yes or no. What is the smallest thing you could ask for?', 'k:d, ^n'],
  ]),
  'Lost update': sc(`m <user> Maya /v || s <> a script /v
      a %copy;title=plan;version=1 /n || b %copy;title=plan;version=1 /n
      d %task 1 in the database;title=plan;version=1 /h
      o >answers:2:420`, [
    ['Both load the same task.', 'd>a, d>b, -o'],
    ['Maya writes, and says which version she has read.', 'a.title=Monday:h, a>d version 1'],
    ['It is the current one. The version grows.', 'd.title=Monday, d.version=2:g, +o, o+=200 Monday'],
    ['The script writes with its old copy.', 'b.title=Friday:h, b>d! version 1'],
    ['1 is not 2. Nothing is written.', 'o+=409 please load it again, b:b'],
    ['It loads again, and then it decides.', 'd>b, b.title=Monday, b.version=2, b:v'],
  ]),
  'Compare and write': sc(`a request A /v || b request B /v
      c if task.version == 1 /h || e if task.version == 1 /h
      d %task in the database;version=1;title=plan /n
      l $lost=nothing`, [
    ['Both loaded version 1. Both compare in Python.', '-c,e,l'],
    ['A compares: still 1. Good.', '+c, a>c, d>c 1'],
    ['Before A writes, B compares as well.', '+e, b>e, d>e 1'],
    ['Both are sure of themselves.', 'c:g, e:g'],
    ['A writes, then B writes.', 'c>d plan A, d.title=plan A, e>d! plan B, d.title=plan B:b'],
    ['The change of A is gone, although both have checked.', '+l, l=plan A:b'],
    ['There is a gap between comparing and writing. Who could do both at once?', '^c,e, ^d'],
  ]),

  'Passwords': sc(`m made-up-password /v || r made-up-password /v
      s salt 8f3a… /h || t salt c201… /h
      a <gear> Argon2id /n
      x <> argon2id, 8f3a…, Kq… /g || y <> argon2id, c201…, 7w… /g`, [
    ['Maya and Ravi have the same password by chance.', '-s,t,a,x,y'],
    ['Each gets a random salt.', '+s, +t, s>m, t>r'],
    ['Password and salt go through Argon2.', '+a, m>a, r>a'],
    ['The results differ. Nobody sees that the passwords are equal.', '+x, +y, a>x, a>y'],
    ['There is no way back.', 'x>a!, ^a'],
    ['At the login it is computed again with the stored salt.', 'x>a salt, m>a, a>x equal'],
  ]),
  'Slow on purpose': sc(`t <db> a copied table of hashes /b
      l %list of guesses;1=123456;2=qwerty;3=summer2026;…=a billion more /v
      a <> SHA-256: billions per second /h || b <> Argon2id: tens of ms each /h
      u one real login /g`, [
    ['Somebody copied the table. It holds only hashes.', '-l,a,b,u'],
    ['They have a list of common passwords.', '+l'],
    ['Each guess is hashed and compared, at home and without a limit.', '+a, l>a, a>t'],
    ['The same list with the other method.', '+b, l>b, b>t'],
    ['A real user computes only one hash per login.', '+u, u>b, u>a'],
    ['Who is hurt by the slowness, and who hardly notices it?', '^a,b'],
  ]),
  'The unknown email': sc(`x <user> somebody /b
      a maya@example.com + wrong /v || b nobody@example.com + wrong /v
      h <gear> compute the hash /h || n no user: nothing to compute /n
      s $time A=– || t $time B=–`, [
    ['Somebody tries two addresses with a wrong password.', '-h,n, x>a, x>b'],
    ['For Maya there is a hash to check.', '+h, a>h, s=about 50 ms:h'],
    ['For the other one there is none.', '+n, b>n, t=about 2 ms:h'],
    ['Both get the same words: email or password is wrong.', 'h>x 401, n>x 401'],
    ['But one answer came much earlier.', '^s,t'],
    ['What does the person with the stopwatch know now?', '^x'],
  ]),
  'Inside a token': sc(`h {"alg": "HS256"} /v || b {"sub": "7"} /v || s signature /g
      k <key> the secret: only in the service /h
      r <user> anybody /n || f {"sub": "1"} /b
      c <server> check the signature /h`, [
    ['A token has three parts.', '-k,r,f,c'],
    ['The first two can be read by anybody.', '+r, h>r, b>r'],
    ['The third one is computed from both and the secret.', '+k, h>s, b>s, k>s'],
    ['Somebody writes another user into the content.', '+f, r>f'],
    ['The service computes the signature again.', '+c, f>c, s>c, k>c'],
    ['It does not fit. The token is refused.', 'c>f! refused, c:g'],
  ]),
  'Reading a token': sc(`x <user> attacker /b
      t %token;alg=HS256;sub=7;signature=9f2c… /v
      s <server> “the header says how to check” /h
      r $you are=user 7`, [
    ['A token names its own algorithm in the header.', '-x,r, t>s'],
    ['An old library believes the header.', '^s, +r, s>r'],
    ['The attacker changes the user …', '+x, x>t, t.sub=1:b'],
    ['… and the algorithm …', 't.alg=none:b'],
    ['… and leaves the signature empty.', 't.signature=(empty):b'],
    ['“None” means: nothing to check.', 't>s, r=user 1:b, s:b'],
    ['Who may decide how a token is checked, and what else must it contain?', '^t, ^s'],
  ]),
  'Signing out': sc(`l <> stolen laptop /b || p <> Maya's phone /v
      t %token;sub=7;exp=in 28 minutes;signature=good /h
      s <server> the service /n
      d %user 7;password=old /g`, [
    ['The laptop is gone. Its browser is signed in.', '-p, l>t'],
    ['Maya changes the password on her phone.', '+p, p>s, s>d, d.password=new'],
    ['The thief opens the page.', 't>s'],
    ['The signature is good, and 28 minutes are left.', '^t, s:g'],
    ['The service lets them in.', 's>l! tasks, s:b'],
    ['The password has changed, the token has not. How could the service know?', '^d, ^t'],
  ]),

  'In and out': sc(`r %request;email=maya@…;password=short;is_admin=true /h
      s <server> endpoint /v
      u %row in users;id=1;email=maya@…;password_hash=$argon2id… /g
      a %answer;id=1;email=maya@…;password_hash=$argon2id… /b`, [
    ['A registration arrives. Look at the fields.', '-u,a, r>s'],
    ['A short password, and a field nobody asked for.', '^r'],
    ['The row is stored with the hash.', '+u, s>u'],
    ['The endpoint returns the row as it is.', 'u>s, +a, s>a'],
    ['The hash travels to the client.', '^a'],
    ['Two doors are open, one in and one out. What belongs in each of them?', '^r, ^a'],
  ]),
  'Too many fields': sc(`r %PATCH /tasks/1;version=1;owner_id=2 /h
      c own.change(1; **body) /v
      t %task 1;title=plan;owner_id=1;version=1 /g
      u <user> user 2 /n`, [
    ['A request with a field that nobody expected.', '-c,u'],
    ['In a hurry, the JSON is passed on as it is.', '+c, r>c'],
    ['owner_id is a real column.', '^t'],
    ['User 2 exists.', '+u'],
    ['The statement is ready to be sent.', 'c>t owner_id = 2, t:h'],
    ['What happens to the task, and who should have stopped this?', '^c'],
  ]),
  'Who is asking': sc(`e endpoint: own: OwnTasks /h
      o own_tasks /v
      u current_user /v || s session /v
      b bearer token /n
      t <> Tasks(session; user.id) /g`, [
    ['The endpoint says only what it needs.', '-o,u,s,b,t'],
    ['For this, FastAPI has to call own_tasks.', '+o, e>o'],
    ['That needs a session and a user.', '+u, +s, o>u, o>s'],
    ['The user needs the token, and the same session.', '+b, u>b, u>s'],
    ['Everything is there. Each part was called once.', 'b>u, s>u, u>o, s>o, u:g, s:g'],
    ['The endpoint gets a Tasks object that knows its owner.', '+t, o>t, t>e'],
  ]),
  'One request': sc(`c <user> client /v
      m middleware /h
      s session and user /v
      e endpoint /v || h error handler /n
      d <db> UPDATE … version = 1 /g`, [
    ['The request passes through several shells.', 'c>m'],
    ['Each shell calls the next one.', 'm>s, s>e'],
    ['The endpoint asks the database.', 'e>d'],
    ['No row has version 1 any more.', 'd>e! 0 rows, d:h'],
    ['Something is raised, and it travels outwards.', 'e:b'],
    ['Who sees it first, who last, and when is the transaction taken back?', '^s,h,m'],
  ]),
  'Errors as data': sc(`u %registration;email=ravi;password=hunter2 /v
      s <server> FastAPI checks /h
      a %422;loc=body.password;msg=too short;input=hunter2 /h
      l <file> proxy.log /n || b <> browser console /n`, [
    ['The password is too short. So is the email.', '-a,l,b, u>s'],
    ['FastAPI answers 422, and helps as well as it can.', '+a, s>a'],
    ['It says where, what, and what was sent.', '^a'],
    ['The answer passes other programs on its way.', '+l, +b, a>l, a>b'],
    ['Now the password stands in places you do not control.', 'l:b, b:b, a.input=hunter2:b'],
    ['Which parts does an honest client need, and which not?', '^a'],
  ]),
  'Blocking the loop': sc(`q 20 logins waiting /v || p GET /health/live /g
      l <loop> event loop: one thread /h
      k <> password check: 50 ms /b
      t $done=0 of 20 || w $health waits=0 ms`, [
    ['Nine o’clock. Twenty people sign in.', '-p,w,k, q>l'],
    ['Each check is pure computing, and it runs on the loop.', '+k, l>k, t=1 of 20'],
    ['Nothing can interrupt it. There is no await inside.', 'l:b, t=2 of 20'],
    ['Now a tiny question arrives.', '+p, +w, p>l'],
    ['It waits for the checks that stand before it.', 't=3 of 20, w=and waits …:h'],
    ['How long until it gets its answer?', '^w, ^t'],
  ]),
  'Saved, really?': sc(`c <user> client /v
      e endpoint /v
      y after yield: commit /h
      d <db> database /g
      n $client believes=–`, [
    ['The endpoint adds a task. It is not committed yet.', '-y, c>e, e>d insert'],
    ['The answer is sent.', 'e>c 201, n=task 7 exists:g'],
    ['Only then the part after yield runs.', '+y, e>y'],
    ['The connection breaks.', 'y>d! commit, d:b'],
    ['The database takes everything back.', 'y:b, d=no task 7'],
    ['What does the client believe now, and what is true?', '^n, ^d'],
  ]),

  'The test client': sc(`t a test /v
      m migrations /h || d <file> test.db /g
      s Settings(url; secret) /v || a create_app(settings) /v
      c TestClient /g`, [
    ['A test asks for a client.', '-m,d,s,a,c, ^t'],
    ['First a new, empty file is made.', '+d, t>d'],
    ['The real migrations build the tables.', '+m, m>d'],
    ['The settings point to this file. They are an argument.', '+s, d>s'],
    ['The app is the same as in production.', '+a, s>a'],
    ['The client calls it without a port.', '+c, c>a, t>c'],
    ['The next test gets a file of its own.', 'd=test.db (next):v, ^d'],
  ]),
  'What to test': sc(`d you: one account; fresh database /v
      a foreign tasks can be read /n || b second writer wins /n || c column without a migration /n
      e import is wrong /n || f POST answers 500 /n
      p production: many people; old data /h`, [
    ['On your laptop everything is clicked through once.', '-p'],
    ['Five possible mistakes are hidden in the program.', '^a,b,c,e,f'],
    ['With one account and a new database you meet some of them.', 'd>a, d>b, d>c, d>e, d>f'],
    ['Production is different.', '+p, p>a, p>b, p>c'],
    ['Some mistakes shout. Others say nothing at all.', 'a:h, b:h, c:h, e:h, f:h'],
    ['Which ones would you never notice without a test?', '^a,b,c,e,f'],
  ]),
  'The suite': sc(`u rules: moves; cursors; settings /v || s security: hashes; tokens /v
      m migrations agree with the models /v || r requests through the whole app /v
      n $tests=0 || t $failed=0
      a <> Argon2 takes most of the time /h`, [
    ['The small ones need neither a database nor HTTP.', '-s,m,r,a, u>n, n=7'],
    ['Passwords and tokens, good ones and forged ones.', '+s, s>n, n=9'],
    ['Up, down, and compared with the models.', '+m, m>n, n=11'],
    ['The rest sends real requests through every layer.', '+r, r>n, n=18:g'],
    ['Hashing is slow in tests too.', '+a, a>r'],
    ['18 tests in a few seconds, so they run after every change.', 't:g, ^n'],
  ]),

  'The log line': sc(`u <user> “it was slow around ten” /v
      r request /v || s <server> middleware /h || a %answer;status=200;X-Request-ID=3fa9… /g
      l >log:3:560
      x body; token; password /b`, [
    ['A request comes in. The middleware gives it a number.', '-u,a,x, r>s'],
    ['The answer carries the number.', '+a, s>a'],
    ['One line goes to the log.', 's>l, l+=3fa9… GET /tasks 200 12 ms'],
    ['These things never go there.', '+x, x>l!'],
    ['Other requests follow.', 'l+=81c0… GET /tasks/99 404 6 ms, l+=c7d2… GET /tasks 200 940 ms'],
    ['A report with a number leads to one line.', '+u, u>l c7d2…, ^l'],
  ]),
  'Alive or ready': sc(`p <> platform /h
      a container 1 /g || b container 2 /g || c container 3 /g
      d <db> database /g
      r $restarts=0`, [
    ['The platform asks each container: are you alive?', 'p>a, p>b, p>c'],
    ['To answer, each container asks the database.', 'a>d, b>d, c>d'],
    ['The database is away for a minute.', 'd:b, d=away'],
    ['All three say no.', 'a>p! no, b>p! no, c>p! no, a:h, b:h, c:h'],
    ['The platform has one remedy for a container that is not alive.', '^p, ^r'],
    ['What happens now, and does it help?', '^a,b,c, ^d'],
  ]),
  'The image': sc(`u uv /h || l uv.lock /v || s src /v
      b <box> stage 1: build /h
      v .venv with everything needed /g
      r <box> stage 2: what is shipped /g
      n user app; no rights /g || x tests; caches; uv /d`, [
    ['The first stage has tools.', '-v,r,n,x, u>b'],
    ['It reads the lock file and the code.', 'l>b, s>b'],
    ['The result is one folder.', '+v, b>v'],
    ['The second stage starts empty and takes only this.', '+r, v>r'],
    ['Everything else stays behind.', '+x, b:d, u:d'],
    ['The program runs as a user who may change nothing.', '+n, r>n'],
  ]),
  'Layers': sc(`a FROM python /g
      b COPY . . /g
      c uv sync: 3 minutes /g
      e you correct one letter in src /v
      t $this build=0 s`, [
    ['Three layers, all kept from the last build.', '-e,t'],
    ['You correct one letter.', '+e, +t, e>b'],
    ['FROM has not changed. It is used again.', '^a'],
    ['The copied files have changed. This layer is new …', 'b:b'],
    ['… and everything below it is built again.', 'b>c!, c:b, t=3 minutes:b'],
    ['The packages are the same as yesterday. Which order would have saved them?', '^c, ^e'],
  ]),
  'Secrets': sc(`k <key> TOKEN_SECRET /h
      a layer 1: python /g
      b layer 2: COPY .env /n
      c layer 3: RUN rm .env /n
      r <> registry /v || p <user> somebody who can pull /v`, [
    ['The image is built in layers.', '-b,c,r,p'],
    ['The file with the secret is copied in.', '+b, k>b, b:h'],
    ['The next line deletes it. The file is gone.', '+c, c:g'],
    ['The image is pushed to the registry.', '+r, a>r, b>r, c>r'],
    ['Somebody pulls it. They get all layers.', '+p, r>p'],
    ['Is the secret really gone, and would ENV have been better?', '^a,b,c'],
  ]),
  'Compose': sc(`d <db> db: PostgreSQL /n
      m migrate: runs once /n
      a <server> api /n
      h $db=starting || s $schema=none || o $api=waiting`, [
    ['Three services. Each waits for the one before.', '^d,m,a'],
    ['The database starts. Started does not mean ready.', 'd:h, h=starting:h'],
    ['The health check says: now.', 'd:g, h=healthy:g'],
    ['The migration runs once …', 'd>m, m:h, m>d, s=0002:g'],
    ['… and ends successfully.', 'm=migrate: finished:g'],
    ['Only now the api starts.', 'm>a, a:g, o=running:g'],
  ]),
  'Without a break': sc(`o old version: reads title /v || n new version: reads name /g
      t %tasks;title=plan;name=(not there) /h
      u <users> people at work /n`, [
    ['During a deployment both versions run side by side.', 'u>o, u>n'],
    ['The old one reads title. It works.', 'o>t'],
    ['The new one reads name. It fails.', 'n>t!, n:b'],
    ['So rename the column first?', 't.title=(not there), t.name=plan, n:g'],
    ['Now the old one fails.', 'o>t!, o:b'],
    ['One big step cannot work. Which small steps keep both alive?', '^o,n, ^t'],
  ]),
  'Connections': sc(`a container 1 /v || b container 2 /v || c container 3 /v || d container 4 /v
      p 2 processes each /h || q pool 5; overflow 10 /h
      g <db> PostgreSQL /g
      m $allowed=100 || n $opened at most=?`, [
    ['Four containers.', '-p,q,n'],
    ['Each runs two processes.', '+p, a>p, b>p, c>p, d>p'],
    ['Each process has an engine, and each engine a pool.', '+q, p>q'],
    ['In quiet times nobody notices how many could be opened.', 'q>g'],
    ['Then the load comes, and every pool grows to its limit.', 'q>g, g:h, +n'],
    ['How many are that, and does PostgreSQL allow it?', '^m,n'],
  ]),
  'The review': sc(`s <server> the service /g
      a <user> somebody at /login all night /n || b <> the disk breaks /n || c a merge on Friday evening /n
      q is it ready? /h`, [
    ['All tests are green.', '-a,b,c,q'],
    ['A colleague asks one question.', '+q, q>s'],
    ['Think of somebody with a list of passwords and much time.', '+a, a>s'],
    ['Think of the day the disk breaks.', '+b, b>s'],
    ['Think of somebody in a hurry.', '+c, c>s, s:h'],
    ['What is missing, and what would you do first?', '^a,b,c'],
  ]),
  'What you built': sc(`a two writers /h || b forged token /h || c foreign task /h || d failed commit /h
      s <server> the service /g
      e 409 /g || f 401 /g || g 404 /g || h 500; nothing saved /g`, [
    ['Two people write at once. One of them is told.', '-b,c,d,f,g,h, a>s, s>e'],
    ['A token is forged. The signature does not fit.', '+b, b>s, +f, s>f'],
    ['Somebody asks for a foreign task. It does not exist for them.', '+c, c>s, +g, s>g'],
    ['A commit fails. Nobody reads 201.', '+d, d>s, +h, s>h'],
    ['For each danger there is one place in the code.', '^e,f,g,h'],
    ['The next project lets a framework make many of these decisions.', '^s'],
  ]),
};

export default { 'p2-task-api': scenes };
