// Hand-made scenes for project P1. A step with a task shows the problem in motion and stops at the question, never at the answer.
import { sc } from './sc.js';

const scenes = {
  'The list': sc(`a coffee 120 /v || b Lunch 450 (team) /v || c food 1.299,50?? /v
      s the sum at the end of the month /h
      q1 is Lunch food? /b || q2 what does 1.299,50 mean? /b || q3 who was this for? /b`, [
    ['Maya notes what she spends. The note takes anything.', '-s,q1,q2,q3'],
    ['At the end of the month she wants one number per category.', '+s, a>s, b>s, c>s'],
    ['Now the questions come. Is “Lunch” the category food?', '+q1, s>q1!'],
    ['And how much is this?', '+q2, s>q2!, c:b'],
    ['Nobody remembers after four weeks.', '+q3, s>q3!'],
    ['So we ask when the line is written, not when it is added up.', '^a,b,c, s:b'],
  ]),
  'The goal': sc(`c >terminal:6:620
      f food: 750.00 /g || b books: 1299.50 /g || d <db> spend.db /v`, [
    ['The finished tool. Maya types a line …', '-f,b,d, c+=$ spend add 450 Food'],
    ['… and gets an answer with a number.', 'c+=#1  2026-12-03  450.00  food, +d, c>d 45000'],
    ['“Food” and “food” are one category.', 'c+=$ spend add 300 food, c>d 30000, +f'],
    ['Another one, with a separator in the amount.', 'c+=$ spend add 1299.50 books, c>d 129950, +b'],
    ['A typing mistake gets one clear line.', 'c+=$ spend add 12x coffee, c+=spend: not an amount: 12x, ^c'],
    ['The data stays in one file that survives a crash.', '^d'],
  ]),
  'Version one': sc(`n the note on the phone /v || t spend 1.0 /h
      a write down /n || b correct /n || c monthly totals /n || d synchronise /n || e read receipts /n`, [
    ['Everything Maya can imagine.', '-t'],
    ['The tool has to replace the note completely.', '+t, n>t'],
    ['If one daily need is missing, she opens the note again …', 't>n!'],
    ['… and then there are two lists.', 'n:b, t:b'],
    ['Each wish is work. Which of them keep the note closed?', 'n:v, t:h, ^a,b,c,d,e'],
  ]),
  'Build order': sc(`c commands of the terminal /v || l ledger: the rules /v || s store /v
      e expense /v || m amounts /v
      q can I test it today? /h`, [
    ['Five parts. Some need others.', '-q'],
    ['Begin with the commands? They call the ledger, which is missing.', 'c>l!, l:b'],
    ['The ledger needs a store and expenses.', 'l:v, l>s!, l>e!, s:b, e:b'],
    ['An expense contains an amount.', 's:v, e:v, e>m!, m:b'],
    ['Each part should be tested on the day it is written.', 'm:v, +q'],
    ['So which one comes first, and which one last?', '^c,l,s,e,m'],
  ]),
  'pyproject.toml': sc(`p <file> pyproject.toml /h
      a name; version; Python >= 3.12 /v || d dependencies: typer /g || g group dev: pytest /v || b build-system: uv_build /v
      u Maya installs spend /g || w you work on spend /v`, [
    ['One file describes the project.', '-a,d,g,b,u,w'],
    ['Who it is, and which Python it needs.', '+a, p>a'],
    ['What it needs in order to run …', '+d, p>d'],
    ['… and what only its developers need.', '+g, p>g'],
    ['The program that makes the package.', '+b, p>b'],
    ['Maya gets Typer. She does not get pytest.', '+u, d>u'],
    ['You get both.', '+w, d>w, g>w'],
  ]),
  'src layout': sc(`r %flat layout;spend/=the package;tests/=the tests || s %src layout;src/spend/=the package;tests/=the tests
      t import spend /h || u import spend /h
      i <box> installed package: one file is missing /b`, [
    ['Two ways to arrange the same files.', '-t,u,i'],
    ['The package was built wrongly: one file is missing in it.', '+i'],
    ['A test on the left imports spend. Python looks here first …', '+t, t>r'],
    ['… and finds the folder. Everything is green.', 'r:g, t:g'],
    ['On the right, nothing called spend lies in the main folder.', '+u, u>s!'],
    ['So where does the import on the right arrive, and what does that tell you?', '^u'],
  ]),
  'The command': sc(`m Maya types: spend add 450 food /v
      q ??? /h
      l spend = "spend.cli:main" /v
      c src/spend/cli.py /g || f def main() /g`, [
    ['Maya types one word. There is no file called spend.', '-l,c,f'],
    ['Somewhere this word has to become a function.', 'm>q'],
    ['The project file has one line about it.', '+l, l>q'],
    ['A module before the colon, a function after it.', '+c, +f, l>c spend.cli, l>f main'],
    ['What does the installer make out of this line?', '^q'],
  ]),
  'Floats lose money': sc(`a 0.10 /v || b 0.1000000000000000055… /h
      s $total=0.0 || o $shown=0.00
      q total == 1.00 ? /v || i $paise=0`, [
    ['Ten times 0.10. In binary this number has no end.', '-b,s,o,q,i'],
    ['So the float is the nearest one that exists, not 0.10.', '+b, a>b'],
    ['Add it up ten times.', '+s, b>s x 10, s=0.9999999999999999:b, s*210'],
    ['Rounding for the screen hides it.', '+o, s>o, o=1.00:g'],
    ['But a comparison does not round.', '+q, s>q!, q=total == 1.00 ? False:b'],
    ['Ten times 10 paise, as whole numbers: exactly 100.', '+i, i=100:g, ^i'],
  ]),
  'Storing amounts': sc(`a one amount: 1,299.50 /v
      i int: 129950 /n || d Decimal /n || f float /n || t text /n
      s add exactly /h || o sort /h || q store in SQLite /h`, [
    ['One amount, four ways to keep it.', '-s,o,q'],
    ['We add amounts up, in Python and in SQL.', '+s'],
    ['We sort them. As text, 90 comes after 1000.', '+o, t>o!'],
    ['SQLite has INTEGER, REAL, TEXT and BLOB. Nothing else.', '+q, d>q!'],
    ['We never divide them.', '^s,o,q'],
    ['Which form passes all three?', '^i,d,f,t'],
  ]),
  'Reading an amount': sc(`a 450 /v || b 1,299.50 /v || c 12.5 /v || d 1e5 /v || e 12x /v
      p parse_amount /h
      g $paise=? || r refused with a sentence /b`, [
    ['All of this can be typed.', '-p,g,r'],
    ['One function decides what it means.', '+p, a>p, +g, g=45000:g'],
    ['A separator is fine.', 'b>p, g=129950:g'],
    ['One digit after the point: is that 5 paise or 50?', 'c>p, g=?:h'],
    ['Python would happily call this a number.', 'd>p, +r, p>r!'],
    ['And 12x must not become 12. How do you tell them apart?', 'e>p, p>r!, ^p'],
  ]),
  'Showing an amount': sc(`a $paise=129950 || m // 100 and % 100 /h || o $text=?
      b $budget left=-150 || n -150 // 100 /h || q $text=?`, [
    ['Back from paise to text.', '-b,n,q'],
    ['Divide by 100: 1299 and a rest of 50.', 'a>m, m>o, o=1299.50:g'],
    ['An overspent budget is negative.', '+b, ^b'],
    ['Python rounds down: -150 // 100 is -2, the rest is +50.', '+n, b>n'],
    ['“-2.50” would be wrong by a whole rupee.', '+q, n>q, q=-2.50:b'],
    ['How do you get -1.50 out of it?', '^n,q'],
  ]),
  'The expense': sc(`t terminal /v || f CSV file /v || d database /v
      p __post_init__ checks and tidies /h
      e %Expense;amount=45000;category=food;day=2026-12-03
      x refused /b`, [
    ['Values come from three sides.', '-p,e,x'],
    ['Each of them has to pass the same gate.', '+p, t>p, f>p, d>p'],
    ['“  Food ” goes in, food comes out.', '+e, p>e'],
    ['An empty category does not get through.', '+x, f>p!, p>x!'],
    ['replace() makes a copy, and the copy passes the gate too.', 'e>p replace, p>e, e.amount=50000'],
    ['If the object exists, it is valid. Nobody has to ask again.', 'e:g, ^e'],
  ]),
  'One category': sc(`a Food /v || b food /v || c ␣␣FOOD␣ /v
      r1 Food|1 || r2 food|1 || r3 ␣␣FOOD␣|1
      g $budget for food=sees 1 of 3`, [
    ['Three entries that mean the same.', '-r1,r2,r3,g'],
    ['The report groups by text. That makes three lines.', 'a>>r1, b>>r2, c>>r3'],
    ['And the budget counts one of them.', '+g, r2>g, g:b'],
    ['Nobody typed anything wrong.', '^a,b,c'],
    ['What has to happen to the text, so that one line is left?', '^r1,r2,r3'],
  ]),
  'Our own errors': sc(`u Maya typed 12x /v || b our bug: None.day /b
      s SpendError /h || a AttributeError /h
      m main() /v
      l spend: not an amount: 12x /g || t Traceback with file and line /v`, [
    ['Two very different problems.', '-s,a,m,l,t'],
    ['One is a typing mistake, and we have a class for it.', '+s, u>s'],
    ['One is a mistake of ours.', '+a, b>a'],
    ['main() catches SpendError and prints one line.', '+m, s>m, +l, m>l'],
    ['The other one goes past it, with everything we need to repair it.', '+t, a>t'],
    ['What would you read in each case if main() caught everything?', '^m, l:h, t:h'],
  ]),
  'A month': sc(`n November /v || d December /v || j January /v
      a 1 Nov /g || b 1 Dec /h || c ? /h
      q first <= day < after /v`, [
    ['Three months side by side.', '-a,b,c,q'],
    ['November begins on its first day …', '+a, n>a'],
    ['… and ends just before the first of December.', '+b, n>b'],
    ['The same day is where December starts: no gap, no overlap.', 'd>b'],
    ['So a query only needs these two days.', '+q, a>q, b>q'],
    ['Month 12 plus one is 13. Which day comes after December?', '+c, d>c!, ^c'],
  ]),
  'The interface': sc(`l Ledger: the rules /g
      p %Store (Protocol);add_all=all or none;find=start <= day < end;remove=or NotFound
      m MemoryStore /v || s SqliteStore /v`, [
    ['The rules need something that keeps expenses.', '-p,m,s'],
    ['They say what it has to do. Not how.', '+p, l>p'],
    ['“All or none” is a promise, not a detail.', 'p.add_all=all or none:h'],
    ['A store in memory fits, because it has these methods.', '+m, m~p'],
    ['A store with SQLite fits as well.', '+s, s~p'],
    ['The ledger does not notice which one it got.', 'l>p, ^l'],
  ]),
  'All or none': sc(`g a generator: line 1; line 2; line 3 is broken /v
      a add_all /h
      r %_rows;1=-;2=-;3=-
      q what is in the store now? /h`, [
    ['An import gives its lines one by one.', '-r,q,a'],
    ['A first version stores each line at once.', '+a, +r, g>a line 1, a>r, r.1=line 1'],
    ['The next one.', 'g>a line 2, a>r, r.2=line 2'],
    ['Line 3 raises an exception.', 'g>a! line 3, a:b'],
    ['Two lines stay behind. The promise was: all or none.', 'r.1=line 1:b, r.2=line 2:b'],
    ['In which order do you have to work, so that nothing stays?', '+q, ^q'],
  ]),
  'The table': sc(`o another tool opens the file /v
      l loose: INTEGER /h || t tight: INTEGER NOT NULL CHECK STRICT /h
      a $amount='abc' || x refused /g`, [
    ['Our class checks everything. But the file can be opened by others.', '-l,t,a,x'],
    ['A normal table of SQLite gets the text abc …', "+l, o>l 'abc'"],
    ['… and stores it in an INTEGER column.', '+a, l>a, a:b, l:b'],
    ['The second table is STRICT.', "+t, o>t 'abc'"],
    ['Wrong type, negative, missing: refused.', '+x, t>x, t:g'],
    ['Two lines of defence: the class and the table.', '^t'],
  ]),
  'Values and SQL': sc(`n mum's birthday /v
      a INSERT … VALUES (' /v || b mum's birthday /h || c ') /v
      e near "s": syntax error /b
      q ? /h`, [
    ['A harmless note.', '-a,b,c,e,q'],
    ['An f-string puts it between two quotes.', '+a, +b, +c, n>b'],
    ['For SQLite the text ends here: after “mum”.', "b=mum':b"],
    ['What follows is read as SQL.', '+e, b>e!'],
    ['With other words it could delete the table.', "b='); DROP TABLE expense; --:b"],
    ['How does the value get in without becoming SQL?', '-e, +q, ^q'],
  ]),
  'find': sc(`q find(3 Dec; 31 Dec; None) /v || p find(3 Dec; 31 Dec; rent) /v
      s SELECT … WHERE day >= ? AND day < ? /g || c AND category = ? /h || o ORDER BY day; id /g
      v %values;1=2026-12-03;2=2026-12-31;3=-`, [
    ['The same method, called in two ways.', '-s,c,o,v'],
    ['The range is always there, with two values.', '+s, +v, q>s, +o'],
    ['The second question has a category.', '^p, p>s'],
    ['It needs one more piece of SQL and one more value.', '+c, p>c, v.3=rent:h'],
    ['In the first question, this piece would be wrong.', 'q>c!, v.3=-:n'],
    ['How do text and values always fit together?', '^c,v'],
  ]),
  'New versions': sc(`f <db> file of last month /v || n $user_version=1
      s1 1 table expense /g || s2 2 index on day /h || s3 3 table budget /h
      p spend 1.1 /v || e no such table: budget /b`, [
    ['Maya has data. It was written by the first version.', '-n,s1,s2,s3,p,e'],
    ['The new version asks for budgets. This file has none.', '+p, p>f!, +e'],
    ['So the program carries a list of steps.', '-e, +s1, +s2, +s3'],
    ['The file knows how many of them it has seen.', '+n, f>n, ^s1'],
    ['Step 2 runs, and the number grows.', 'n>s2, s2:g, n=2:g'],
    ['Step 3.', 'n>s3, s3:g, n=3:g'],
    ['The data stayed, and the file is up to date.', 'f:g, ^f'],
  ]),
  'migrate': sc(`f <db> file /v || n $user_version=1
      a CREATE TABLE budget /h || b user_version = 2 /h
      x crash /b || e table budget already exists /b`, [
    ['One step is missing in this file.', '-a,b,x,e'],
    ['Create the table …', '+a, a>f, a:g'],
    ['… and then the program dies.', '+x, ^x'],
    ['The number was never raised.', '+b, b:d, ^n'],
    ['At the next start the step runs again, and fails. Every time.', 'a>f!, a:b, +e'],
    ['What has to belong together, so that this cannot happen?', '-x, ^a,b'],
  ]),
  'A power cut': sc(`a 100 /v || b 200 /v || c broken /b
      t transaction /h
      m $rows inside=0 || f $rows in the file=0`, [
    ['Three rows, one block.', '-t,m,f'],
    ['with db: opens the block.', '+t, +m, +f'],
    ['The first row is written. Only the transaction sees it.', 'a>t, m=1:h'],
    ['The second.', 'b>t, m=2:h'],
    ['The third one fails.', 'c>t!, t:b'],
    ['Rollback: the two rows disappear as well.', 'm=0, t:n'],
    ['The file never saw a half import.', 'f=0:g, ^f'],
  ]),
  'Used numbers': sc(`n Maya’s note: 7 is the lunch /v
      r6 6|rent || r7 7|lunch || r8 7|shoes
      e spend edit 7 --amount 500 /h`, [
    ['Number 7 is a lunch. Maya writes that down.', '-r8,e'],
    ['She deletes it.', '-r7, ^r6'],
    ['The largest number is 6 now. A new expense arrives …', '+r8, ^r8'],
    ['… and it may be called 7 again.', 'r8:h'],
    ['Then she uses her old note.', '+e, n>e, e>r8!'],
    ['Somebody else’s shoes cost 500 now. What prevents this?', 'r81:b, ^r8'],
  ]),
  'The ledger': sc(`c terminal /v || t tests /v || w a web page; one day /d
      l Ledger /g
      s store /v || k clock /v`, [
    ['In the middle stand the rules.', '-c,t,w,s,k'],
    ['The ledger gets a store and a clock. It builds neither.', '+s, +k, s>l, k>l'],
    ['The terminal calls it.', '+c, c>l add'],
    ['“The future is refused” is decided here, not in the terminal.', 'l>k today?, l>c!'],
    ['Tests call the same class, with a store in memory.', '+t, t>l'],
    ['So could a web page. Nothing in the middle would change.', '+w, w>l, w:v'],
  ]),
  'What day is it?': sc(`d def add(day = date.today()) /h
      a program starts: 31 Dec 23:58 /v || b Maya adds a tea: 1 Jan 00:05 /v
      v $default=? || r $stored day=?`, [
    ['A default value that asks the clock.', '-a,b,v,r'],
    ['The program starts shortly before midnight.', '+a, +v'],
    ['The def line runs. Once.', 'a>d, d>v, v=31 Dec:h'],
    ['Midnight passes, and Maya adds a tea.', '+b'],
    ['Which day will be stored, and why?', '+r, b>v, ^r'],
  ]),
  'Editing': sc(`c edit 7 --amount 500 /v
      o %in the store;amount=450.00;category=food;note=lunch || n %changed;amount=500.00;category=food;note=lunch
      r rules: amount > 0; not in the future /h`, [
    ['One value was named. Three were not.', '-n,r'],
    ['The stored expense is frozen. It cannot be changed.', 'c>o!, ^o'],
    ['So there is a second object.', '+n, o>n, n.amount=500.00:h'],
    ['It has to pass the same rules as a new one.', '+r, n>r'],
    ['If it is refused, the stored one must stay as it was.', 'r>n!, o:g'],
    ['In which order do you load, change, check and store?', '^o,n,r'],
  ]),
  'Totals': sc(`e1 300|food || e2 900|rent || e3 400|food || b budget: travel 1000 /v
      r >report:4:420`, [
    ['Expenses, and a budget for travel.', '-r'],
    ['Collect them per category.', '+r, e2>r, r+=rent     900'],
    ['Two lines for food have to become one.', 'e1>r, e3>r, r+=food     300 + 400'],
    ['The largest total comes first. And if two are equal?', '^r'],
    ['Nobody travelled. Is there a line for travel?', 'b>r, r+=travel   ?'],
    ['Where do you begin, so that no line is missing?', '^e1,e2,e3,b'],
  ]),
  'The budget': sc(`b $budget food=600000
      a 450.00|food|3 Dec || c 1299.50|food|5 Dec || d 2075.25|food|9 Dec
      e 1800.00|books|7 Dec || f 990.00|food|30 Nov
      l $left=?`, [
    ['The budget for food, in paise.', '-a,c,d,e,f,l'],
    ['Three expenses for food.', '+a, +c, +d'],
    ['One for books.', '+e, ^e'],
    ['One from 30 November.', '+f, ^f'],
    ['Not all five belong to this report.', 'e>b!, f>b!'],
    ['How many paise are left?', '+l, b>l, ^l'],
  ]),
  'Typer': sc(`c hello greet maya --times 2 /v
      f def greet(name: str; times: int = 1) /h
      n $name=? || t $times=?
      o >output:2:300`, [
    ['A line from the terminal, and a function.', '-n,t,o'],
    ['name has no default, so it is an argument.', '+n, c>n maya, n=maya:g'],
    ['times has one, so it is an option.', '+t, c>t 2'],
    ['The type is int: the text becomes a number.', 't=2:g, f>t int'],
    ['Then the function is called, an ordinary function.', '+o, n>o, t>o, o+=hello maya, o+=hello maya'],
    ['The signature was the whole description.', '^f'],
  ]),
  'The first command': sc(`c budget food 6000 /v
      q text to paise /h || l ledger.set_budget /g
      o >output:1:420`, [
    ['The words of a command.', '-q,l,o'],
    ['“6000” is still text. The ledger wants paise.', '+l, c>l! 6000'],
    ['Something between them has to translate.', '+q, c>q 6000'],
    ['Then the call, without any rule in the command.', 'q>l 600000'],
    ['And one line as an answer.', '+o, l>o, o+=food: 6000.00 per month'],
    ['How do you tell Typer which function translates?', '^q'],
  ]),
  'Types at the door': sc(`a "1,299.50" /v || b "2026-12" /v || c "2026-12-03" /v
      p parse_amount /h || q Month.parse /h || r formats /h
      x int: 129950 /g || y Month(2026; 12) /g || z date /g
      box i inside: no more text /g : x y z`, [
    ['Outside everything is text.', '-p,q,r,x,y,z,i'],
    ['At the door stands a translator for each type.', '+p, +q, +r, a>p, b>q, c>r'],
    ['An amount comes out as a number of paise.', '+x, p>x'],
    ['A month as a Month, a day as a date.', '+y, +z, q>y, r>z'],
    ['Inside, a value of this type is always a good one.', '+i, ^x,y,z'],
    ['Nobody further in has to check it again.', 'x:g, y:g, z:g'],
  ]),
  'Exit codes': sc(`s spend import bank.csv && rm bank.csv /v
      i import: 41 stored; 2 not readable /h
      c $exit code=? || r rm bank.csv /h
      f <file> bank.csv /v`, [
    ['A line from a script: import, and if that worked, delete.', '-i,c,r'],
    ['The import stores 41 lines. Two are broken.', '+i, f>i'],
    ['The shell reads no messages. It reads one number.', '+c, i>c'],
    ['If it is 0, the next command runs.', '+r, c>r 0'],
    ['Then the file is gone, and the two lines with it.', 'r>f!, f:b'],
    ['What should the import answer?', 'f:v, r:d, ^c'],
  ]),
  'Foreign text': sc(`n [refund] shoes /v
      r <> Rich reads [ … ] as a command /h
      s >screen:2:300
      e <> escape() /g`, [
    ['A note from the file of the bank.', '-r,s,e'],
    ['Rich draws the table, and square brackets mean colours to it.', '+r, n>r'],
    ['The word disappears on the screen.', '+s, r>s!, s+=shoes'],
    ['The data is fine. That makes it a strange bug.', '^n'],
    ['escape() says: this is text, whatever it looks like.', '+e, n>e, e>r'],
    ['Now the note arrives as it was written.', 'r>s, s+=[refund] shoes, s:g'],
  ]),
  'A session': sc(`c >terminal:3:560
      r1 1|450.00|food || r2 2|99.00|coffee || r3 3|120.00|coffee`, [
    ['We use it ourselves before the tests do.', '-r1,r2,r3, c+=$ spend add 450 food, +r1'],
    ['A typing mistake in the category, and the correction.', 'c+=$ spend edit 2 --category coffee, +r2, ^r2'],
    ['Number 2 is removed.', 'c+=$ spend remove 2, -r2'],
    ['The next expense is number 3. Number 2 never comes back.', '+r3, ^r3'],
    ['Removing 2 again is answered in one sentence.', '^c'],
  ]),
  'Reading CSV': sc(`l 2026-12-03,"1,299.50",books,"Fluent, second edition" /v
      s line.split(",") /b || d csv.DictReader /g
      x 6 parts /b || y 4 parts /g
      b \\ufeffday /b || u utf-8-sig: day /g`, [
    ['One line from the bank.', '-s,d,x,y,b,u'],
    ['split cuts at every comma, also inside the quotes.', '+s, l>s, +x, s>x!'],
    ['The csv module knows the quotes.', '+d, l>d, +y, d>y'],
    ['Excel puts an invisible mark at the start of the file.', '+b, ^b'],
    ['Then the first column is not called day.', 'b>d!'],
    ['utf-8-sig takes the mark away, if there is one.', '+u, u>d, -b'],
  ]),
  'Bad lines': sc(`a 2|120|coffee || b 3|120|coffee || c 4|12o|coffee || d 5|300|tea
      r read_expenses /h
      g $good=0 || p >problems:2:360`, [
    ['A file with one typo, in line 4.', '-r,g,p'],
    ['The first lines are fine.', '+r, +g, a>r, b>r, g=2:g'],
    ['Line 4: the amount contains the letter o.', 'c>r!, c1:b, ^r'],
    ['If we stop here, line 5 is never read.', 'd:d'],
    ['If we skip it silently, the total is wrong.', 'd:n, d>r, g=3:g'],
    ['How do both the good lines and the problem come out?', '+p, c>p, p+=line 4: …'],
  ]),
  'Twice the same file': sc(`f1 1 Dec|120|coffee || f2 1 Dec|120|coffee || f3 2 Dec|120|coffee
      s the store /h
      a 1 Dec|120|coffee || b 1 Dec|120|coffee || c ?`, [
    ['The corrected file. Maya really bought two coffees on 1 December.', '-a,b,c'],
    ['Both are in the store already, from the first import.', '+a, +b, s>a, s>b'],
    ['Without a check, they are stored again: four coffees.', 'f1>s!, f2>s!, s:b'],
    ['With “is there one like this?” the second coffee is lost.', 's:h, f2>s!, b:b'],
    ['Only the third line is new.', 'b:n, f3>s, +c'],
    ['Which question to the store gets all three right?', '^s'],
  ]),
  'Counting the known': sc(`f1 coffee 120 /v || f2 coffee 120 /v || f3 coffee 120 /v
      k %known;coffee 120=2;rent 18000=1
      n $new=0 || o $already there=0`, [
    ['Three equal lines in the file, two in the store.', '-k,n,o'],
    ['The store is counted first.', '+k, +n, +o'],
    ['The first line meets a 2.', 'f1>k, ^k'],
    ['It is known. What happens to the 2?', 'o=1:g, k.coffee 120=?:h'],
    ['The second line comes …', 'f2>k'],
    ['… and the third. When does a line count as new?', 'f3>k, ^n'],
  ]),
  'The import': sc(`f <file> bank.csv: 4 lines; 1 typo /v || g <file> corrected: 4 lines /v
      i spend import /h
      d <db> $rows=0
      o >answer:3:520`, [
    ['The first run.', '-g,o,d'],
    ['Three lines are stored, one is reported.', '+d, +o, f>i, i>d, d=3 rows:g, o+=3 new; 0 already there; 1 not readable'],
    ['Maya corrects the line and imports the whole file again.', '+g, g>i'],
    ['Exactly the missing one is added.', 'i>d, d=4 rows:g, o+=1 new; 3 already there'],
    ['And once more, just to be safe.', 'g>i, o+=0 new; 4 already there'],
    ['Nothing happens. “Just run it again” is allowed.', '^d'],
  ]),
  'One test, two stores': sc(`t test_all_or_nothing(store) /v
      f fixture store; params = memory; sqlite /h
      m MemoryStore /v || s SqliteStore in tmp_path /v
      a $memory=? || b $sqlite=?`, [
    ['A test asks for a store.', '-f,m,s,a,b'],
    ['The fixture has two parameters.', '+f, t>f'],
    ['So the test runs with the store in memory …', '+m, +a, f>m, m>a, a=passed:g'],
    ['… and again with a real file in a fresh folder.', '+s, +b, f>s, s>b, b=passed:g'],
    ['If one of them breaks a promise, we see which one.', 'b=failed:b, ^s'],
    ['That is what allows us to test the rules with the fast one.', 'b=passed:g, ^m'],
  ]),
  'Where it runs': sc(`q SELECT … ORDER BY day /h
      a 3 Dec|#1 || b 3 Dec|#2
      t test expects #1 #2 /v || r $today=?
      i a new index; a new version of SQLite /v`, [
    ['Two expenses of the same day.', '-t,r,i'],
    ['The query sorts by day, and by nothing else.', 'q>a, q>b'],
    ['The test expects the order of the numbers. It is green.', '+t, +r, r=passed:g'],
    ['Later somebody adds an index.', '+i, i>q'],
    ['Nothing in the query has changed …', '^q'],
    ['… so what exactly did it promise about these two rows?', 'a:h, b:h, r=?:h'],
  ]),
  'Test the test': sc(`r the real parse_amount /g || b1 over float /b || b2 12.5 is 12.05 /b || b3 ignores the rest /b
      t is_correct /h
      a 450 /v || q which examples? /h
      o $verdict=?`, [
    ['One good function, and broken ones that look good.', '-t,a,q,o'],
    ['Your checker tries an example: 450.', '+t, +a, +o, a>t'],
    ['The good one passes.', 'r>t, o=correct:g'],
    ['The broken ones give 45000 as well.', 'b1>t, b2>t, b3>t, o=correct:b'],
    ['An ordinary value finds nothing.', 'a:d'],
    ['Which examples hurt each of them?', '+q, q>t, o=?:h'],
  ]),
  'All green': sc(`m test_money: 17 /g || s test_store: 12 /g || v test_service: 6 /g || c test_cli: 6 /g
      f small functions; no file /v || d a real SQLite file /v || t through the commands /v
      r $pytest=running`, [
    ['Four files with tests.', '-f,d,t,r'],
    ['Amounts and rules: pure functions, nothing to set up.', '+f, m>f, v>f'],
    ['The contract of the store, once in memory and once in a file.', '+d, s>d, s>f'],
    ['A few go through the terminal: words in, text and exit code out.', '+t, c>t'],
    ['All together take about a second.', '+r, r=41 passed:g'],
  ]),
  'Where data lives': sc(`a started in Documents /v || b started in Downloads /v
      p Path("spend.db") /h
      x <db> Documents/spend.db /v || y <db> Downloads/spend.db /b
      q one fixed place for each system /h`, [
    ['A relative path depends on where you stand.', '-x,y,q,b'],
    ['On Friday Maya starts it here.', 'a>p, +x, p>x'],
    ['On Monday she stands somewhere else.', '+b, b>p'],
    ['A second, empty file. Everything seems to be lost.', '+y, p>y!'],
    ['Windows, macOS and Linux each have a place for such data.', '-y, +q, ^q'],
    ['How do you find it, and test all three on one machine?', 'q>p'],
  ]),
  'Building': sc(`s src + pyproject.toml /v || k <lock> uv.lock /v
      y uv sync /h || b uv build /h
      e <folder> .venv /g || w <box> spend-1.0.0-py3-none-any.whl /g
      t uv tool install /h || m Maya: spend where /g`, [
    ['What lies in the repository.', '-y,b,e,w,t,m'],
    ['uv sync builds the environment, exactly as the lock file says.', '+y, k>y, +e, y>e'],
    ['uv build packs the sources into a wheel.', '+b, s>b, +w, b>w'],
    ['The lock file is not in it.', '^k'],
    ['uv tool install gives the command an environment of its own.', '+t, w>t'],
    ['And Maya has a command.', '+m, t>m'],
  ]),
  'Range and lock': sc(`p <file> typer>=0.24 /v || l <lock> uv.lock: typer == one version /v
      w <box> the wheel on PyPI /h || c your CI; your colleague /g
      u a user: uv tool install spend /v || q $Typer=?`, [
    ['Two files speak about Typer.', '-w,c,u,q'],
    ['The lock names one version, with a checksum.', '^l'],
    ['Everybody who works in the repository gets that one.', '+c, l>c'],
    ['A user only ever sees the wheel.', '+w, +u, w>u'],
    ['Which of the two files travelled into it?', 'p>w, l>w, ^p,l'],
    ['So what decides the version the user gets?', '+q, u>q, ^q'],
  ]),
  'The release': sc(`a publish /v || b tests and linter /v || c build /v || d raise the version /v || e try the wheel /v
      x a version number on PyPI can be used once /h`, [
    ['Five steps, in no order.', '-x'],
    ['Publish first and test afterwards?', 'a>b!'],
    ['What is on PyPI cannot be replaced.', '+x, a>x, a:b'],
    ['The version is written into the wheel when it is built.', 'a:v, ^d,c'],
    ['And the wheel is what people get, not your folder.', '^e'],
    ['Which order is safe?', '^a,b,c,d,e'],
  ]),
  'A question from a friend': sc(`r Ravi: one file; 80 lines /v || y you: ten files /v
      a this afternoon /g || b a second way in: CSV /h || c a test without a file /h || d old files after an update /h`, [
    ['Two ways to write the same tool.', '-a,b,c,d'],
    ['His is finished this afternoon.', '+a, r>a, r:g'],
    ['Then the file from the bank arrives.', '+b, r>b, y>b'],
    ['Then something has to be tested.', '+c, r>c, y>c'],
    ['Then there is a new version, and the data is old.', '+d, r>d, y>d'],
    ['What did the layers buy, and when is Ravi right?', '^r,y'],
  ]),
  'What you built': sc(`t terminal /v || f CSV /v
      g the door: text becomes types /h
      l Ledger: the rules /g
      s Store /v || d <db> SQLite + steps /v
      n the next project: a web API /h`, [
    ['The finished program, from the outside in.', '-g,l,s,d,n'],
    ['Nothing gets past the door unchecked.', '+g, t>g, f>g'],
    ['The rules know no terminal and no database.', '+l, g>l'],
    ['The data survives crashes and updates.', '+s, +d, l>s, s>d'],
    ['The next project gets a new outside: many users, over HTTP.', '+n, n>g'],
    ['The inside stays the same kind of program.', '^l'],
  ]),
};
export default { 'p1-expenses': scenes };
