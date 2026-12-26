import { lesson } from '../mk.js';

export default {
/* == excel-pdf-email == */
'excel-pdf-email': lesson({
  min: 34,
  learn: ["Know what is really inside an xlsx file","Write workbooks with proper numbers, dates and formulas","Read tables that people have made for people","Create PDFs, and judge what can be read from them","Build a mail with text, HTML and attachments","Send it once, to the right person, without a password in the code"],
  met: ["Input", "Operation", "Result"],
  boxes: [["data","Data","db","rentals, numbers"],["xlsx","Excel","grid","openpyxl"],["pdf","PDF","doc","create, read"],["mail","Email","chat","EmailMessage, SMTP"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "The last day of the month", h: "“Can you do this automatically?”", 
      p: ["Mira rents out bicycles. On the last day of each month she sits in front of the computer until nine in the evening: copy the rentals from the shop system into a table, add up, make it look nice, export a PDF, read the invoices of the suppliers, and send everything to the tax office by mail. Three hours, twelve times a year, and in May the total was wrong because one row was missing.",
          "Such chains are the most rewarding automation there is, for the work is boring, regular, and prone to errors. Python needs three things for it: **openpyxl** for Excel files, a library for **PDF**, and the module `email` from the standard library. The code is short. The difficulties lie elsewhere: formulas that have no value, PDFs without text, and a mail that goes out twice. These are the places we look at."],
      c: ["key","Office work is easy to automate. The difficulties are in the formats, not in the code."], on: ["data"], o: {"mem":{"l":"The last day of the month","c":["three hours by hand","rentals → Excel → PDF → mail","one minute, and always the same"],"hl":[2]}},
      f: [["data","mem","good","rentals → Excel → PDF → mail"]], note: "rentals → report-2026-03.xlsx → report-2026-03.pdf → mail", m: ["three hours by hand","rentals → Excel → PDF → mail","one minute, and always the same"] },
    { tag: "THEORY", n: "Inside an xlsx", h: "What is an Excel file, really?", 
      p: ["Rename `report.xlsx` to `report.zip` and open it. Inside lie XML files: `xl/workbook.xml` lists the sheets, `xl/worksheets/sheet1.xml` contains the cells, `xl/styles.xml` the look, and often `xl/sharedStrings.xml` all texts, each just once. A cell is written `<c r=\"B2\"><v>4.5</v></c>`. So Python needs no Excel to read or write it, and that works on a Linux server too. The second program does it with `zipfile` alone.",
          "Three facts explain nearly all surprises. Every number is a **float**, so amounts of money should be rounded when they are read. There is **no type for dates**: 14 March 2026 is the number 46095, days since the end of 1899, and only the number format makes a date of it. And a **formula** is stored as text, with the last calculated result beside it. The old format `.xls` is something entirely different, and needs `xlrd`."],
      c: ["key","An xlsx is a zip full of XML. Numbers are floats, dates are numbers with a format."], on: ["xlsx"], o: {"mem":{"l":"Inside an xlsx","c":["report.xlsx","unzip","sheet1.xml, styles.xml, sharedStrings.xml"],"hl":[2]}},
      f: [["xlsx","mem","good","unzip"]], note: "date(1899, 12, 30) + timedelta(days=46095)   # 2026-03-14", m: ["report.xlsx","unzip","sheet1.xml, styles.xml, sharedStrings.xml"] },
    { tag: "CONCEPT", n: "Writing a workbook", h: "How do I make a table that people like?", 
      p: ["`wb = Workbook(); ws = wb.active; ws.append([\"Date\", \"Bike\", \"Hours\", \"Amount\"])`, then one `append` for each row, then `wb.save(\"report.xlsx\")`. Hand over **real types**: `date(2026, 3, 14)` and not the text `\"14.03.2026\"`, `4.5` and not `\"4.5 h\"`. Only then can Excel sort, filter and add up. The look comes from the number format: `cell.number_format = \"#,##0.00\"`, while the value remains a number.",
          "Four small things make a list into a report. The header row bold, with `Font(bold=True)`. Fixed on scrolling, with `ws.freeze_panes = \"A2\"`. A filter, with `ws.auto_filter.ref = ws.dimensions`. And wide enough columns, with `ws.column_dimensions[\"B\"].width = 18`, since openpyxl does not calculate the width by itself. Rows and columns count from **1**, not from 0. If you only write and need charts and much formatting, look at `XlsxWriter`; if you have a DataFrame, `to_excel` is enough."],
      c: ["warn","Numbers and dates as text look right, but Excel cannot add or sort them."], on: ["xlsx"], o: {"mem":{"l":"Writing a workbook","c":["ws.append([date(2026, 3, 14), \"City 7\", 4.5, 27.0])","number_format","14/03/2026 · 27.00"],"hl":[2]}},
      f: [["xlsx","mem","good","number_format"]], note: "ws.cell(row=2, column=4).number_format = \"#,##0.00\"", m: ["ws.append([date(2026, 3, 14), \"City 7\", 4.5, 27.0])","number_format","14/03/2026 · 27.00"] },
    { tag: "PROBLEM", n: "Formulas without a value", h: "Why is my total None?", 
      p: ["`ws[\"D32\"] = \"=SUM(D2:D31)\"` writes a formula. If you read the cell again, you get the text `=SUM(D2:D31)`. With `load_workbook(path, data_only=True)` you want the result, and get `None`. The reason: openpyxl does **not calculate**. The results are written into the file by Excel or LibreOffice when somebody opens and saves it. A file that only Python has seen has none yet.",
          "So decide who calculates. If your program needs the total, calculate it in Python, from the data, not from the sheet. If a person should be able to change hours and see the sum move, write the formula. Often both: the formula in the sheet, and the same total in the text of the mail, as a check. If you need the results of foreign formulas, let LibreOffice open the file without a window: `soffice --headless --convert-to xlsx`. And one danger: whoever opens with `data_only=True` and saves loses all formulas."],
      c: ["warn","openpyxl does not calculate. `data_only=True` reads the last result that Excel has stored, or `None`."], bad: ["xlsx"], o: {"mem":{"l":"Formulas without a value","c":["\"=SUM(D2:D31)\"","data_only=True","None, until Excel has saved the file"],"hl":[2]}},
      f: [["xlsx","mem","bad","data_only=True"]], note: "total = sum(r.amount for r in rentals); ws[\"D32\"] = \"=SUM(D2:D31)\"", m: ["\"=SUM(D2:D31)\"","data_only=True","None, until Excel has saved the file"] },
    { tag: "CONCEPT", n: "Filling a template", h: "The tax office wants its own form.", 
      p: ["The office sends `form.xlsx` with a logo, colours and print settings. Do not rebuild that in code. Open the file, fill in the cells, save under a **new name**: `wb = load_workbook(\"form.xlsx\"); wb[\"March\"][\"C5\"] = total`. A designer may then change the form without anybody touching the code. Better than fixed places like `C5` are **named cells**: if somebody inserts a row, `wb.defined_names[\"total\"]` still finds the right cell.",
          "Know the limit: openpyxl keeps only what it understands. Cells, formats, formulas and simple charts it creates itself survive, but drawn shapes and text boxes are lost when a file is loaded and saved. In files with macros you need `keep_vba=True`, and the name must end with `.xlsm`. So compare the first filled form with the original by eye. And never save over the template: `form.xlsx` remains untouched, and the result is called `form-2026-03.xlsx`."],
      c: ["warn","What openpyxl does not know is lost on saving, for example drawn shapes. Never overwrite the template."], on: ["xlsx"], o: {"mem":{"l":"Filling a template","c":["form.xlsx","fill in 6 cells","form-2026-03.xlsx, same look"],"hl":[2]}},
      f: [["xlsx","mem","good","fill in 6 cells"]], note: "wb = load_workbook(\"form.xlsx\"); wb[\"March\"][\"C5\"] = total; wb.save(new)", m: ["form.xlsx","fill in 6 cells","form-2026-03.xlsx, same look"] },
    { tag: "PROBLEM", n: "Tables from people", h: "Why is reading so much harder than writing?", 
      p: ["The supplier's price list has a logo in rows 1 to 4, the header in row 5, two merged cells, a price written `1.234,50 €` as text, a date as text, a row “Total” at the end and 900 empty rows after it, because somebody once coloured them. Excel lets people do everything, and they do. A program that reads `row[3]` works until somebody inserts a column, and then it calculates with the wrong numbers, without an error.",
          "So read in steps. **Find** the header row by its words, not by its number. Address columns by **name**. In a merged area only the upper left cell has a value, all others are `None`. Convert each cell strictly, and collect the errors with their place: “row 17, Price: `on request` is not a number”. Stop at the first empty row or at “Total”, and compare your sum with this very row. A check like that finds the missing row of May."],
      c: ["key","Find the header by its words, convert strictly, name the place of each error, compare the totals."], bad: ["data"], o: {"mem":{"l":"Tables from people","c":["row 5: Item, Price, Date","{\"Item\": …, \"Price\": …}","row 17, Price: “on request”"],"hl":[2]}},
      f: [["data","mem","bad","{\"Item\": …, \"Price\": …}"]], note: "head = next(i for i, r in enumerate(rows) if {\"Item\", \"Price\"} <= set(r))", m: ["row 5: Item, Price, Date","{\"Item\": …, \"Price\": …}","row 17, Price: “on request”"] },
    { tag: "CONCEPT", n: "Large files", h: "Why does it need 2 GB of memory?", 
      p: ["A file of 20 MB is a zip. Unpacked it is 300 MB of XML, and openpyxl makes a Python object of each cell, with about 50 times the size of the file in memory. For 500,000 rows use the two special modes. `load_workbook(path, read_only=True)` reads row by row: `for row in ws.iter_rows(values_only=True)`. The memory stays constant, but afterwards you have to call `wb.close()`, since the file remains open.",
          "The other way round there is `Workbook(write_only=True)`: each `append` goes straight to disk, and you cannot go back to an earlier cell. So formats and widths come first. One sheet holds at most 1,048,576 rows and 16,384 columns. If you come near that, the question is not how, but why: nobody reads a million rows. Send the summary as Excel, and the raw data as CSV or Parquet."],
      c: ["key","`read_only=True` and `write_only=True` work row by row. A sheet ends at 1,048,576 rows."], on: ["xlsx"], o: {"mem":{"l":"Large files","c":["20 MB file, 1 GB memory","read_only=True, iter_rows","a few MB"],"hl":[2]}},
      f: [["xlsx","mem","good","read_only=True, iter_rows"]], note: "for row in load_workbook(p, read_only=True).active.iter_rows(values_only=True): …", m: ["20 MB file, 1 GB memory","read_only=True, iter_rows","a few MB"] },
    { tag: "THEORY", n: "What is a PDF?", h: "Why can I not just read the table?", 
      p: ["A PDF is not a text but a **drawing instruction**: “take font F1, size 12, go to point 72/700, put ‘Total’ there; go to 480/700, put ‘412.50’ there”. There are no rows, no columns, and often not even blanks between words. A table is a number of texts that happen to stand under each other, plus a few lines. That is why a PDF looks the same everywhere, and why it is so hard to get data out of it.",
          "From this follow three kinds of PDF. Made by a **program**: the text is in there, with positions. **Scanned**: every page is one picture, and `extract_text()` gives an empty text. And **mixed**: a scan with an invisible layer of recognised text, including its errors. The order of the texts in the file is the order in which they were drawn, and not necessarily the one in which you read them. The third program makes this visible."],
      c: ["key","A PDF says where which character stands. Rows, columns and reading order you have to guess."], on: ["pdf"], o: {"mem":{"l":"What is a PDF?","c":["“Total” at (72, 700), “412.50” at (480, 700)","extract_text()","a guess of lines"],"hl":[2]}},
      f: [["pdf","mem","good","extract_text()"]], note: "BT /F1 12 Tf 72 700 Td (Total) Tj ET", m: ["“Total” at (72, 700), “412.50” at (480, 700)","extract_text()","a guess of lines"] },
    { tag: "CONCEPT", n: "Making a PDF", h: "How do I get a beautiful report?", 
      p: ["There are two ways. **reportlab** draws: you say what stands where, or you use its building blocks `SimpleDocTemplate`, `Paragraph`, `Table`, which break pages by themselves. Good for labels, tickets, forms with exact positions, and for large numbers of documents. The other way: write **HTML with CSS** and turn it into a PDF, with WeasyPrint or a browser without a window through Playwright. You write the page as a template with Jinja2, and everybody who knows CSS can design it.",
          "For reports and invoices the second way is usually quicker. CSS has rules for paper: `@page { size: A4; margin: 2cm }`, page numbers, and `thead`, which is repeated on every page. Watch out for three things. Fonts must be on the server, or “ł” and “₹” become empty boxes. Texts from outside must be escaped, as in any HTML. And if an Excel sheet should become a PDF exactly as it looks, LibreOffice does it: `soffice --headless --convert-to pdf report.xlsx`."],
      c: ["key","Exact positions: reportlab. Reports and invoices: HTML, CSS and WeasyPrint or a browser."], on: ["pdf"], o: {"mem":{"l":"Making a PDF","c":["data + template.html","WeasyPrint","report-2026-03.pdf"],"hl":[2]}},
      f: [["pdf","mem","good","WeasyPrint"]], note: "HTML(string=template.render(rows=rows)).write_pdf(\"report.pdf\")", m: ["data + template.html","WeasyPrint","report-2026-03.pdf"] },
    { tag: "CONCEPT", n: "Reading PDFs", h: "How do I get the total out of the invoice?", 
      p: ["`PdfReader(\"invoice.pdf\").pages[0].extract_text()` from **pypdf** gives the text of a page, and pypdf also splits, joins and rotates pages. If you need tables, take **pdfplumber**, which looks at lines and positions: `page.extract_tables()`. If the text comes out empty, it is a scan, and you need recognition of characters (OCR), for example Tesseract with `ocrmypdf`, which puts a layer of text into the file. Language models can read invoices too, but they sometimes invent a number.",
          "In every case: what comes out is a **guess** and has to be checked. Look for “Total” with a regular expression, but then also check whether net plus tax gives the total, whether the date lies in this month, whether the supplier is known. If anything does not fit, put the file into a folder for a person instead of guessing. And ask first whether there is a better source: many suppliers have a CSV, and electronic invoices such as Factur-X carry their data as XML inside the PDF."],
      c: ["warn","Empty text means a scan. And every number read needs a check: net + tax = total."], on: ["pdf"], o: {"mem":{"l":"Reading PDFs","c":["“Net 346.64 Tax 65.86 Total 412.50”","346.64 + 65.86 = 412.50 ✓","accepted"],"hl":[2]}},
      f: [["pdf","mem","good","346.64 + 65.86 = 412.50 ✓"]], note: "m = re.search(r\"Total\\s+([\\d.,]+)\", text)", m: ["“Net 346.64 Tax 65.86 Total 412.50”","346.64 + 65.86 = 412.50 ✓","accepted"] },
    { tag: "CONCEPT", n: "Building a mail", h: "How do text, HTML and the file get into one message?", 
      p: ["`msg = EmailMessage()`, then headers like a dict: `msg[\"Subject\"] = \"Report March\"`, `msg[\"From\"]`, `msg[\"To\"]`. `msg.set_content(text)` is the simple text. `msg.add_alternative(html, subtype=\"html\")` adds the pretty form, and the mail program chooses. `msg.add_attachment(data, maintype=\"application\", subtype=\"pdf\", filename=\"report.pdf\")` attaches bytes. From these calls a tree arises by itself: `multipart/mixed` with `multipart/alternative` in it. In old examples you see `MIMEMultipart` and `MIMEBase`; you no longer need them.",
          "Always send the text form as well: for screen readers, for the preview, and because mails with HTML only look like spam. Special characters in the subject and in file names are encoded by the class itself. It also protects you: a line break in the subject raises `ValueError`, for with it a stranger could sneak in a further `Bcc:` line through a form. An attachment grows by a third through Base64, and above about 20 MB many servers refuse it. Then send a link."],
      c: ["key","`set_content`, `add_alternative`, `add_attachment`. The structure of the message arises by itself."], on: ["mail"], o: {"mem":{"l":"Building a mail","c":["text + HTML + report.pdf","EmailMessage","multipart/mixed"],"hl":[2]}},
      f: [["mail","mem","good","EmailMessage"]], note: "msg.add_attachment(pdf, maintype=\"application\", subtype=\"pdf\", filename=\"report.pdf\")", m: ["text + HTML + report.pdf","EmailMessage","multipart/mixed"] },
    { tag: "CONCEPT", n: "Sending", h: "How does it get to the server?", 
      p: ["`with smtplib.SMTP(\"smtp.example.com\", 587, timeout=30) as s: s.starttls(context=ssl.create_default_context()); s.login(user, password); s.send_message(msg)`. Port 587 begins openly and switches to encryption with `starttls`; port 465 is encrypted from the start, with `SMTP_SSL`. Give the `context`, since only it checks the certificate of the server. The password comes from the environment, never from the code. Large providers want an **app password** or OAuth instead of the normal one.",
          "That the server accepts the mail does not mean that it arrives. Whether it lands in spam is decided by the domain: SPF and DKIM prove that this server may send for `radshop.example`, and DMARC says what happens otherwise. So send through the server of your domain or a mail service, never directly from any computer. `send_message` returns a dict of refused recipients: if one of three addresses is wrong, there is no exception. A mail service with an API, such as Amazon SES, also reports later bounces."],
      c: ["warn","“Accepted” is not “arrived”. And refused addresses are in the return value, not in an exception."], on: ["mail"], o: {"mem":{"l":"Sending","c":["starttls + login","send_message(msg)","{} or {\"x@…\": (550, …)}"],"hl":[2]}},
      f: [["mail","mem","good","send_message(msg)"]], note: "refused = smtp.send_message(msg)", m: ["starttls + login","send_message(msg)","{} or {\"x@…\": (550, …)}"] },
    { tag: "PROBLEM", n: "Once, and to the right person", h: "What is the worst that can happen?", 
      p: ["A broken table can be corrected, a sent mail cannot. Three classics: a test sends 400 real invoices; the script stops after 60 mails and is started again, so 60 people get theirs twice; the list is shifted by one row, and everybody receives the invoice of a neighbour. The third is a breach of data protection. So a dry run is the normal case here, and only `--apply` really sends. In tests a small class takes the place of the server and collects the messages.",
          "Against sending twice there is a table with the key “invoice number”: write it down immediately after each mail, and look there before each. Against mixing them up: build everything, mail and attachment, from **one** object `Invoice`, and never from two lists side by side. For trying out there are servers such as Mailpit, which accept mail and show it, but forward nothing. And one last thing: text from strangers that begins with `=` becomes a formula in Excel. Store such cells as text."],
      c: ["warn","A sent mail cannot be called back. Dry run by default, a memory against sending twice."], bad: ["mail"], o: {"mem":{"l":"Once, and to the right person","c":["400 invoices, stop after 60","sent table: 60 numbers","second run: 340 mails"],"hl":[2]}},
      f: [["mail","mem","bad","sent table: 60 numbers"]], note: "if invoice.number in sent: continue", m: ["400 invoices, stop after 60","sent table: 60 numbers","second run: 340 mails"] },
    { tag: "RECAP", n: "Nine in the evening", h: "What do we keep?", 
      p: ["On the last day of March the job starts at six. It fetches the rentals and checks the total against the shop system. Then it writes the workbook, makes a PDF from the template, reads 14 invoices, of which 13 fit and one lands in the folder for Mira. The mail to the tax office waits as a draft until she says yes. At five past six she looks at one invoice and goes for a bicycle ride.",
          "In interviews this topic comes up as a small task: “Read this file and send a report.” The library is not what counts. Show that you know what goes wrong: numbers as text, formulas without a value, scans without text, passwords in the code, a second mail. And show where you put a person: with money and with everything that leaves the house, a glance before sending costs one minute and saves the call on the next day."],
      c: ["key","Real types, own totals, checked PDFs, one mail. And a person looks before it leaves the house."], on: ["mail"], o: {"mem":{"l":"Nine in the evening","c":["rentals","Excel, PDF, mail, each with a check","five minutes instead of three hours"],"hl":[2]}},
      f: [["mail","mem","good","Excel, PDF, mail, each with a check"]], note: "read → check → calculate → write → show → send once", m: ["rentals","Excel, PDF, mail, each with a check","five minutes instead of three hours"],
      table: [["You want","Take"],["to write or fill an xlsx","openpyxl, with real numbers and dates"],["the result of a formula","calculate in Python, `data_only=True` only after Excel"],["half a million rows","`read_only=True`, `write_only=True`"],["a report as a PDF","HTML + WeasyPrint, or reportlab"],["text from a PDF","pypdf, tables: pdfplumber, scans: OCR"],["a mail with a file","`EmailMessage`, `add_attachment`"],["to send safely","port 587, `starttls(context=…)`, password from the environment"],["no second mail","a table of the numbers already sent"]] },
  ],
  code: { title: 'PYTHON', name: "report_xlsx.py", lib: "openpyxl", src: `from datetime import date
from io import BytesIO

from openpyxl import Workbook, load_workbook
from openpyxl.styles import Font
from openpyxl.utils import get_column_letter

RENTALS = [(date(2026, 3, 14), "City 7", 4.5, 27.0), (date(2026, 3, 14), "Cargo 2", 2, 24.0),
           (date(2026, 3, 20), "=HYPERLINK(\\"http://evil.example\\")", 1, 6.0), (date(2026, 3, 28), "City 3", 8, 1048.5)]

def report(rentals):
    wb = Workbook()
    ws = wb.active
    ws.title = "March"
    ws.append(["Date", "Bike", "Hours", "Amount"])
    for row in rentals:
        ws.append(row)                                   # real dates and numbers, not texts
    for row in ws.iter_rows(min_row=2):
        row[0].number_format = "DD/MM/YYYY"
        row[1].data_type = "s"                           # text stays text, even if it begins with =
        row[3].number_format = "#,##0.00"
    last = ws.max_row
    ws.append(["Total", None, f"=SUM(C2:C{last})", f"=SUM(D2:D{last})"])
    for cell in [*ws[1], *ws[last + 1]]:
        cell.font = Font(bold=True)
    ws.freeze_panes = "A2"
    ws.auto_filter.ref = f"A1:D{last}"
    for i, width in enumerate((12, 18, 8, 12), start=1): # columns count from 1
        ws.column_dimensions[get_column_letter(i)].width = width
    file = BytesIO()                                     # or a path
    wb.save(file)
    return file

file = report(RENTALS)
print("begins like a zip:", file.getvalue()[:2])
ws = load_workbook(file)["March"]
for row in ws.iter_rows(values_only=True):
    print(*(v.date() if hasattr(v, "date") else v for v in row), sep=" | ")
print("types of B4 and D6:", ws["B4"].data_type, ws["D6"].data_type, " (s = text, f = formula)")
print("formula:", ws["D6"].value)
print("data_only:", load_workbook(file, data_only=True)["March"]["D6"].value, " (nobody has calculated yet)")
print("calculated in Python:", sum(r[3] for r in RENTALS))`, out: `begins like a zip: b'PK'
Date | Bike | Hours | Amount
2026-03-14 | City 7 | 4.5 | 27
2026-03-14 | Cargo 2 | 2 | 24
2026-03-20 | =HYPERLINK("http://evil.example") | 1 | 6
2026-03-28 | City 3 | 8 | 1048.5
Total | None | =SUM(C2:C5) | =SUM(D2:D5)
types of B4 and D6: s f  (s = text, f = formula)
formula: =SUM(D2:D5)
data_only: None  (nobody has calculated yet)
calculated in Python: 1105.5
` },
  codes: [{ title: 'PYTHON', name: "inside_xlsx.py", src: `import io
import re
import xml.etree.ElementTree as ET
import zipfile
from datetime import date, timedelta

# A tiny workbook, written by hand: this is what openpyxl creates for you.
SHEET = """<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetData>
<row r="1"><c r="A1" t="s"><v>0</v></c><c r="B1" t="s"><v>1</v></c><c r="C1" t="s"><v>2</v></c></row>
<row r="2"><c r="A2" s="1"><v>46095</v></c><c r="B2" t="s"><v>3</v></c><c r="C2"><v>27.3</v></c></row>
<row r="3"><c r="A3" s="1"><v>46109</v></c><c r="C3"><v>0.1</v></c></row>
<row r="4"><c r="C4"><f>SUM(C2:C3)</f><v>27.400000000000002</v></c></row>
</sheetData></worksheet>"""
TEXTS = """<sst xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
<si><t>Date</t></si><si><t>Bike</t></si><si><t>Amount</t></si><si><t>City 7</t></si></sst>"""

file = io.BytesIO()
with zipfile.ZipFile(file, "w") as z:
    z.writestr("xl/worksheets/sheet1.xml", SHEET)
    z.writestr("xl/sharedStrings.xml", TEXTS)

NS = {"m": "http://schemas.openxmlformats.org/spreadsheetml/2006/main"}

def column(ref):                                         # "C2" -> 2, "AA1" -> 26
    n = 0
    for letter in re.match("[A-Z]+", ref)[0]:
        n = n * 26 + ord(letter) - 64
    return n - 1

def read(file):
    with zipfile.ZipFile(file) as z:
        texts = [si.findtext("m:t", "", NS) for si in ET.fromstring(z.read("xl/sharedStrings.xml"))]
        sheet = ET.fromstring(z.read("xl/worksheets/sheet1.xml"))
    for row in sheet.iterfind(".//m:row", NS):
        values = [None] * 3
        for c in row:
            raw = c.findtext("m:v", None, NS)
            if c.get("t") == "s":                        # text: only a number that points into the list
                value = texts[int(raw)]
            elif c.get("s") == "1":                      # style 1 is our date format
                value = date(1899, 12, 30) + timedelta(days=int(raw))
            else:
                value = float(raw)                       # every number is a float
            values[column(c.get("r"))] = value
        yield values

for row in read(file):
    print(*row, sep=" | ")
print("rounded for money:", round(list(read(file))[-1][2], 2))
print("formula and stored result:", re.search("<f>(.*?)</f><v>(.*?)</v>", SHEET).groups())
print("columns:", [(ref, column(ref)) for ref in ("A1", "Z9", "AA1", "XFD1")])`, out: `Date | Bike | Amount
2026-03-14 | City 7 | 27.3
2026-03-28 | None | 0.1
None | None | 27.400000000000002
rounded for money: 27.4
formula and stored result: ('SUM(C2:C3)', '27.400000000000002')
columns: [('A1', 0), ('Z9', 25), ('AA1', 26), ('XFD1', 16383)]
` }, { title: 'PYTHON', name: "inside_pdf.py", lib: "pypdf", src: `import re
from io import BytesIO

from pypdf import PdfReader, PdfWriter

def tiny_pdf(texts):                                     # texts: (x, y, text), y counts from the bottom
    draw = "\\n".join(f"BT /F1 12 Tf {x} {y} Td ({t}) Tj ET" for x, y, t in texts)
    objects = ["<< /Type /Catalog /Pages 2 0 R >>", "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
               "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 5 0 R /Resources << /Font << /F1 4 0 R >> >> >>",
               "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>", f"<< /Length {len(draw)} >>\\nstream\\n{draw}\\nendstream"]
    data, places = "%PDF-1.4\\n", []
    for i, body in enumerate(objects, start=1):
        places.append(len(data))
        data += f"{i} 0 obj\\n{body}\\nendobj\\n"
    start = len(data)
    data += f"xref\\n0 {len(objects) + 1}\\n0000000000 65535 f \\n" + "".join(f"{p:010} 00000 n \\n" for p in places)
    return (data + f"trailer << /Size {len(objects) + 1} /Root 1 0 R >>\\nstartxref\\n{start}\\n%%EOF").encode("latin-1")

def total(text):                                         # read, and check what was read
    n = {k: round(float(v) * 100) for k, v in re.findall(r"(Net|Tax|Total)\\s+([\\d.]+)", text)}
    if n.keys() != {"Net", "Tax", "Total"}:
        return "a person has to look: numbers missing"
    return n["Total"] / 100 if n["Net"] + n["Tax"] == n["Total"] else "a person has to look: does not add up"

good = tiny_pdf([(72, 760, "Invoice 4711"), (72, 700, "Net 346.64"), (72, 680, "Tax 65.86"), (72, 660, "Total 412.50")])
wrong = tiny_pdf([(72, 760, "Invoice 4712"), (72, 700, "Net 100.00"), (72, 680, "Tax 19.00"), (72, 660, "Total 191.00")])
mixed = tiny_pdf([(72, 660, "Total 412.50"), (72, 760, "Invoice 4711")])   # drawn from the bottom to the top
scan = PdfWriter()
scan.add_blank_page(595, 842)                            # like a scan: a page without text
buffer = BytesIO()
scan.write(buffer)

for name, data in (("good", good), ("wrong", wrong), ("mixed", mixed), ("scan", buffer.getvalue())):
    text = PdfReader(BytesIO(data)).pages[0].extract_text()
    print(f"{name:<6}{text.split(chr(10))}\\n      -> {total(text)}")

both = PdfWriter()
for data in (good, wrong):
    both.append(BytesIO(data))                           # joins files
out = BytesIO()
both.write(out)
print("joined:", len(PdfReader(out).pages), "pages")`, out: `good  ['Invoice 4711', 'Net 346.64', 'Tax 65.86', 'Total 412.50']
      -> 412.5
wrong ['Invoice 4712', 'Net 100.00', 'Tax 19.00', 'Total 191.00']
      -> a person has to look: does not add up
mixed ['Total 412.50', 'Invoice 4711']
      -> a person has to look: numbers missing
scan  ['']
      -> a person has to look: numbers missing
joined: 2 pages
` }, { title: 'PYTHON', name: "report_mail.py", src: `import sqlite3
from email import message_from_bytes, policy
from email.message import EmailMessage

def build(number, to, amount, pdf):
    msg = EmailMessage()
    msg["Subject"] = f"Invoice {number} – März"
    msg["From"] = "Rad & Tat <office@radshop.example>"
    msg["To"] = to
    msg.set_content(f"Hello,\\nyour invoice {number}: {amount:.2f} €.\\n")
    msg.add_alternative(f"<p>Hello,<br>your invoice <b>{number}</b>: {amount:.2f} €.</p>", subtype="html")
    msg.add_attachment(pdf, maintype="application", subtype="pdf", filename=f"invoice-{number}.pdf")
    return msg

class Postbox:                                           # takes the place of smtplib.SMTP
    def __init__(self, fail_after=99):
        self.sent, self.fail_after = [], fail_after

    def send_message(self, msg):
        if len(self.sent) == self.fail_after:
            raise ConnectionError("connection lost")
        self.sent.append(msg)
        return {}                                        # refused addresses

INVOICES = [(4711, "anna@example.com", 27.0), (4712, "ben@example.com", 24.0), (4713, "cleo@example.com", 48.5)]
db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE sent (number INTEGER PRIMARY KEY)")

def send_all(server, apply=False):
    for number, to, amount in INVOICES:                  # one row: address, amount and file belong together
        if db.execute("SELECT 1 FROM sent WHERE number = ?", (number,)).fetchone():
            print("  already sent:", number)
            continue
        msg = build(number, to, amount, b"%PDF- invoice " + str(number).encode())
        if not apply:
            print("  would send:", number, "to", msg["To"])
            continue
        server.send_message(msg)
        with db:
            db.execute("INSERT INTO sent VALUES (?)", (number,))   # immediately after each mail
        print("  sent:", number)

msg = build(4711, "anna@example.com", 27.0, b"%PDF-")
for part in msg.walk():
    print(f"{part.get_content_type():<24}{part.get_filename() or ''}")
raw = msg.as_bytes()
print(next(line for line in raw.splitlines() if line.startswith(b"Subject")))
print(message_from_bytes(raw, policy=policy.default)["Subject"])
try:
    msg.replace_header("To", "x@example.com\\nBcc: all@example.com")
except ValueError as e:
    print("ValueError:", e)

print("dry run");              send_all(None)
print("the line breaks")
try:
    send_all(Postbox(fail_after=1), apply=True)
except ConnectionError as e:
    print("  ", e)
print("run again");            send_all(Postbox(), apply=True)`, out: `multipart/mixed         
multipart/alternative   
text/plain              
text/html               
application/pdf         invoice-4711.pdf
b'Subject: Invoice 4711 =?utf-8?b?4oCTIE3DpHJ6?='
Invoice 4711 – März
ValueError: Header values may not contain linefeed or carriage return characters
dry run
  would send: 4711 to anna@example.com
  would send: 4712 to ben@example.com
  would send: 4713 to cleo@example.com
the line breaks
  sent: 4711
   connection lost
run again
  already sent: 4711
  sent: 4712
  sent: 4713
` }, { title: 'PYTHON', name: "send_report.py", norun: true, src: `import os
import smtplib
import ssl
from email.message import EmailMessage

from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import getSampleStyleSheet
from reportlab.platypus import Paragraph, SimpleDocTemplate, Table

def make_pdf(path, rows, total):
    styles = getSampleStyleSheet()
    SimpleDocTemplate(path, pagesize=A4, title="Report March").build([
        Paragraph("Rentals in March", styles["Title"]),
        Table([["Bike", "Hours", "Amount"], *rows, ["Total", "", f"{total:.2f}"]], repeatRows=1),   # header on every page
    ])

def send(msg: EmailMessage):
    with smtplib.SMTP(os.environ["SMTP_HOST"], 587, timeout=30) as smtp:
        smtp.starttls(context=ssl.create_default_context())       # encrypted, certificate checked
        smtp.login(os.environ["SMTP_USER"], os.environ["SMTP_PASSWORD"])
        refused = smtp.send_message(msg)
    if refused:
        raise RuntimeError(f"refused: {refused}")` }],
  quiz: [["`load_workbook(path, data_only=True)` gives `None` for a formula that openpyxl has written. Why?",["The formula is wrong","openpyxl does not calculate, and no program has stored a result yet","`data_only` skips formulas on purpose"],1,"Excel or LibreOffice writes the result when saving. Calculate in Python if you need it."],["`extract_text()` gives an empty text for an invoice. What is the probable reason?",["The PDF is broken","It is a scan: the page is a picture","pypdf needs a password"],1,"Then you need OCR."],["The script stops after 60 of 400 mails. What makes a restart safe?",["Waiting one hour","A table with the numbers already sent","Sending all of them again"],1,"Write the number down right after each mail."]],
  cheat: ["xlsx = zip with XML; numbers are floats, dates are numbers with a format.","`ws.append([date, text, number])`; `cell.number_format = \"#,##0.00\"`; count from 1.","openpyxl never calculates: `data_only=True` → stored result or `None`.","Find the header by its words, convert strictly, compare the totals.","Large: `read_only=True` + `iter_rows(values_only=True)`; `write_only=True`.","PDF: pypdf for text, pdfplumber for tables, OCR for scans; always check.","`EmailMessage`: `set_content`, `add_alternative`, `add_attachment`.","Port 587 + `starttls(context=…)`; dry run; remember what was sent."],
}),
/* == end excel-pdf-email == */
/* == typer-rich == */
'typer-rich': lesson({
  min: 32,
  learn: ["Turn functions into commands with type hints","Design arguments, options and defaults people understand","Ask questions safely, and work without a person too","Show tables and progress without breaking pipes","Return the right exit code and test commands","Install a tool and give it tab completion"],
  met: ["Input", "Operation", "Result"],
  boxes: [["hint","Function","code","type hints"],["cmd","Command","tool","arguments, options"],["out","Output","chart","tables, stderr, codes"],["ship","Delivery","box","install, complete"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "A tool called plants", h: "“Which plant needs water today?”", 
      p: ["You have 14 plants and a script. It is called `plants_final2.py`, and to change something you edit line 8. Your flatmate should water while you are away. They ask: “Where do I enter the date? What does `TypeError: 'NoneType'` mean?” A script that only its author can use saves the author's time, once. A **command-line tool** saves everybody's time: `plants due`, `plants water monstera`, and with `plants --help` it explains itself.",
          "In the module on the standard library we built such tools with `argparse`. That works, but you describe each argument twice: once as a parameter of the function, once with `add_argument`. **Typer** reads the function itself. Its type hints become checks, its defaults become options, its docstring becomes the help text. Underneath works **Click**, a proven library. **Rich** makes the output readable. In this lesson `plants` grows from one function into an installed tool."],
      c: ["key","A script saves its author time. A tool with commands and help saves everybody time."], on: ["cmd"], o: {"mem":{"l":"A tool called plants","c":["python plants_final2.py, edit line 8","plants due","plants water monstera"],"hl":[2]}},
      f: [["cmd","mem","good","plants due"]], note: "plants --help   # the tool explains itself", m: ["python plants_final2.py, edit line 8","plants due","plants water monstera"] },
    { tag: "CONCEPT", n: "Functions become commands", h: "How does Typer know what my command needs?", 
      p: ["Typer looks at the signature with `inspect.signature` and the type hints. A parameter **without** a default value becomes an **argument**: it must be given, and its position counts. A parameter **with** a default becomes an **option**: `days: int = 7` turns into `--days 7`, may be left out, and its place does not matter. `bool` becomes a switch with two forms, `--dry-run/--no-dry-run`. An underscore in the name becomes a hyphen.",
          "The type decides about checking. `int` converts `\"7\"` and refuses `\"seven\"`, with a message that names the option, and exit code 2. An `Enum` allows only its values and lists them in the help. `Path` can demand that the file exists. So the function itself only sees correct values, and needs not a single line of checking. The second program builds this mechanism in 40 lines on top of `argparse`, so that nothing about it remains magic."],
      c: ["key","No default: argument. Default: option. The type hint checks and converts."], on: ["hint"], o: {"mem":{"l":"Functions become commands","c":["def due(days: int = 7)","plants due --days 3","days is the int 3"],"hl":[2]}},
      f: [["hint","mem","good","plants due --days 3"]], note: "@app.command() · def due(days: int = 7): …", m: ["def due(days: int = 7)","plants due --days 3","days is the int 3"] },
    { tag: "CONCEPT", n: "More than a type", h: "Where do help texts and limits go?", 
      p: ["A hint says `int`, but not “at least 1” and not what the number means. For this there is `Annotated`: `days: Annotated[int, typer.Option(help=\"Look ahead\", min=1)] = 7`. The type stays the type, the extra information is for Typer, and the default stands where it always stands. So you can still call the function normally in a test: `due(days=3)`. In older code you see `days: int = typer.Option(7, min=1)`. There a direct call without the argument receives an `OptionInfo` object instead of 7, a well-known trap.",
          "`typer.Argument` does the same for arguments. Useful extras: a short form, `typer.Option(\"--days\", \"-d\")`, a value from the environment, `envvar=\"PLANTS_FILE\"`, a hidden option. The order in which a value is looked for is always the same: command line, then environment, then default. Write the help from the user's point of view: not “int, days”, but “Show plants that are due within this many days”."],
      c: ["warn","The old form `= typer.Option(7)` hands an `OptionInfo` object to a direct call. Use `Annotated`."], on: ["hint"], o: {"mem":{"l":"More than a type","c":["Annotated[int, typer.Option(min=1, help=…)] = 7","type, rules, default","due() still works in tests"],"hl":[2]}},
      f: [["hint","mem","good","type, rules, default"]], note: "days: Annotated[int, typer.Option(\"--days\", \"-d\", min=1)] = 7", m: ["Annotated[int, typer.Option(min=1, help=…)] = 7","type, rules, default","due() still works in tests"] },
    { tag: "CONCEPT", n: "Several commands", h: "How do git-like tools come about?", 
      p: ["With one `@app.command()` the program is the command itself. As soon as there is a second, the name comes first: `plants add`, `plants water`. This surprises many: a tool with one command called `due` is started as `plants`, not as `plants due`, until the second one is there. A `callback` changes this at once, because it belongs to the program itself. In it stand options for all commands, such as `--file` or `--verbose`, **before** the name of the command.",
          "What the callback has prepared, it puts into `ctx.obj`, and each command gets it through its parameter `ctx: typer.Context`. This is better than a global variable, since every call in a test then has its own state. Groups arise with `app.add_typer(rooms, name=\"rooms\")`, so `plants rooms list`. Name commands with verbs, and name them the same everywhere: `add`, `list`, `remove`. Whoever knows one of your tools then knows all of them."],
      c: ["key","One command: no name. Two or more: name first. A callback carries the common options."], on: ["cmd"], o: {"mem":{"l":"Several commands","c":["plants --file my.json water monstera","callback: ctx.obj = file","water(ctx, \"monstera\")"],"hl":[2]}},
      f: [["cmd","mem","good","callback: ctx.obj = file"]], note: "@app.callback() · def main(ctx: typer.Context, file: Path = Path(\"plants.json\")): ctx.obj = file", m: ["plants --file my.json water monstera","callback: ctx.obj = file","water(ctx, \"monstera\")"] },
    { tag: "CONCEPT", n: "Asking questions", h: "When may a tool ask a person?", 
      p: ["`typer.prompt(\"Which room?\")` asks and waits, `typer.confirm(\"Delete 3 plants?\", abort=True)` stops at “no”. Pleasant for a person, deadly in a script: at night, in a cron job, nobody sits there, the program waits for ever or dies with `Abort`. So one rule: everything that can be asked can **also** be given as an option. `room: Annotated[str, typer.Option(prompt=True)]` does exactly this: if `--room` is given, it is not asked.",
          "For dangerous things there is the pair of question and `--yes`: `plants clear` asks, `plants clear --yes` does it. Make “no” the default. Passwords are asked with `hide_input=True` and never expected as an argument, because arguments are visible to every user of the machine in the list of processes, and stay in the history of the shell. Take them from the environment, from a file, or from the key store of the system."],
      c: ["warn","A question nobody answers hangs for ever. Each question needs an option that answers it."], on: ["cmd"], o: {"mem":{"l":"Asking questions","c":["plants clear","“Delete 14 plants? [y/N]”","in a script: plants clear --yes"],"hl":[2]}},
      f: [["cmd","mem","good","“Delete 14 plants? [y/N]”"]], note: "if not yes: typer.confirm(\"Delete all?\", abort=True)", m: ["plants clear","“Delete 14 plants? [y/N]”","in a script: plants clear --yes"] },
    { tag: "CONCEPT", n: "Tables and colour", h: "How does the output become readable?", 
      p: ["`print` of a list of tuples is readable for a programmer. With **Rich** you build a `Table`, add columns and rows, and `console.print(table)` calculates widths, breaks long texts and draws lines. Colours come from small marks in the text: `[red]due[/red]`. A trap lies here: if a plant is called `Rose [old]`, Rich takes `[old]` for a mark and may swallow it. Text from outside goes through `rich.markup.escape`, or you switch off marks with `markup=False`.",
          "Use colour as an **extra**, never as the only information. About 8 % of men cannot tell red and green apart well, and in a file there is no colour at all. So write “due” and colour it. Rich notices by itself if the output is not a terminal and then leaves out the colours. It also respects the variable `NO_COLOR`. And think about width: in a pipe Rich assumes 80 columns and cuts long cells, which is good for eyes and bad for programs."],
      c: ["warn","Text from outside goes through `escape`. `[old]` in a name is otherwise taken for a mark."], on: ["out"], o: {"mem":{"l":"Tables and colour","c":["(\"monstera\", 3)","Table","readable, coloured, cut to the width"],"hl":[2]}},
      f: [["out","mem","good","Table"]], note: "table.add_row(escape(name), \"[red]due[/red]\")", m: ["(\"monstera\", 3)","Table","readable, coloured, cut to the width"] },
    { tag: "PROBLEM", n: "People and programs", h: "Why does the pipe get rubbish?", 
      p: ["`plants due | wc -l` counts 9 plants, though only 3 are due: the lines of the table and the message “Reading file …” were counted too. A command has two outputs. **stdout** is the result, which the next program reads. **stderr** is for people: progress, hints, warnings, errors. So `Console(stderr=True)` for everything that is not the result, or `typer.echo(text, err=True)`. Then `plants due > list.txt` contains only the list, and the messages remain visible on the screen.",
          "For programs offer a form of their own: `--json`. Tables change when you make them more beautiful, and then somebody's script breaks at night. JSON is a promise: add fields, do not rename any. A good pattern is one function that **calculates** and returns data, and two that show it, one as a table, one as JSON. The calculation can then be tested without looking at a single line of output."],
      c: ["key","Result to stdout, everything else to stderr. `--json` for programs, the table for eyes."], bad: ["out"], o: {"mem":{"l":"People and programs","c":["plants due --json → stdout → jq","“Reading …” → stderr → the screen","nothing is mixed"],"hl":[2]}},
      f: [["out","mem","bad","“Reading …” → stderr → the screen"]], note: "err = Console(stderr=True); err.print(\"Reading file …\")", m: ["plants due --json → stdout → jq","“Reading …” → stderr → the screen","nothing is mixed"] },
    { tag: "CONCEPT", n: "Progress", h: "How do you show that something is happening?", 
      p: ["Watering is quick, but `plants photos` compares 2,000 pictures and takes three minutes. After ten seconds without a sign of life people press Ctrl+C. The simplest: `for photo in track(photos, description=\"Comparing\"):`. Rich draws a bar with the remaining time. If the number is unknown, a `console.status(\"Looking …\")` turns. With several bars at once you use `Progress` with one task each.",
          "Three rules. The bar belongs on **stderr**, because it is not a result. If the output is not a terminal, there must be no bar, otherwise the log contains thousands of lines or control characters; Rich notices this itself, home-made ones with `\\r` do not. And do not `print` while a bar is running, since that tears it apart; `progress.console.print` puts lines above it. Drawing costs time too: Rich draws at most ten times a second, no matter how often you advance."],
      c: ["key","From two seconds on, show progress. On stderr, and only if a person is watching."], on: ["out"], o: {"mem":{"l":"Progress","c":["for p in track(photos)","terminal: a bar","log file: no control characters"],"hl":[2]}},
      f: [["out","mem","good","terminal: a bar"]], note: "for photo in track(photos, description=\"Comparing\"): compare(photo)", m: ["for p in track(photos)","terminal: a bar","log file: no control characters"] },
    { tag: "PROBLEM", n: "Exit codes", h: "How does the caller know that it failed?", 
      p: ["A script calls `plants check && git push`. The check finds a mistake and prints it in red. The push happens nevertheless, for the program ended with code **0**, and that means “all is well”. Shell, cron, CI and every other program see only this number. 0 is success, everything else is not: 1 for “it did not work”, 2 for “called wrongly”, which Typer uses itself. In Typer: `raise typer.Exit(code=1)`. A plain `return False` changes nothing.",
          "For expected errors show **one sentence** and no traceback: “Plant ‘monstrea’ not found. Did you mean ‘monstera’?” on stderr, and code 1. For unexpected ones keep the traceback, for otherwise nobody can find the bug. Typer's own beautiful tracebacks can show the values of local variables, with passwords among them, so set `pretty_exceptions_show_locals=False` before such a log is sent to somebody. And Ctrl+C ends with a short “Aborted!”, not with 30 lines."],
      c: ["warn","Red text is not an error. Only the exit code tells the caller, and `return False` gives 0."], bad: ["out"], o: {"mem":{"l":"Exit codes","c":["check fails, code 0","&& git push runs","raise typer.Exit(1): it stops"],"hl":[2]}},
      f: [["out","mem","bad","&& git push runs"]], note: "err.print(\"not found\"); raise typer.Exit(code=1)", m: ["check fails, code 0","&& git push runs","raise typer.Exit(1): it stops"] },
    { tag: "CONCEPT", n: "Testing", h: "How do you test a command?", 
      p: ["Most of it is not tested through the command at all. The function that calculates which plants are due knows neither Typer nor output, and gets a normal test. For the thin shell around it there is `CliRunner`: `result = runner.invoke(app, [\"water\", \"monstera\"])`. It runs the program in the same process, without a new shell, and catches output and exit code: `result.exit_code`, `result.output`, `result.exception`.",
          "Answers to questions are given with `input=\"y\\n\"`, variables with `env={…}`. Test for each command: the good case, a wrong value (code 2), an expected error (code 1). Do not compare whole tables character by character, since every change in the look breaks that; check for the content or use `--json`. The most frequent confusion: `result.exit_code == 1` without an output usually is a normal exception in the code. Look into `result.exception`, or call `invoke` with `catch_exceptions=False`."],
      c: ["key","Test the calculation without the command, and the command with `CliRunner`: code and content."], on: ["hint"], o: {"mem":{"l":"Testing","c":["runner.invoke(app, [\"water\", \"x\"])","exit_code 1","“not found” in the output"],"hl":[2]}},
      f: [["hint","mem","good","exit_code 1"]], note: "result = runner.invoke(app, [\"clear\"], input=\"n\\n\");  assert result.exit_code == 1", m: ["runner.invoke(app, [\"water\", \"x\"])","exit_code 1","“not found” in the output"] },
    { tag: "CONCEPT", n: "Delivery", h: "How does it get onto another computer?", 
      p: ["In `pyproject.toml` stands: `[project.scripts]` and below it `plants = \"plants.cli:app\"`. On installation a small program `plants` is created, which imports this object and calls it. Nobody types `python -m` any more. Install tools with `uv tool install plants` or `pipx install plants`: each gets its **own** environment, so its dependencies do not disturb any other tool, and still the command is available everywhere. `uvx plants` runs it once without leaving anything behind.",
          "If Python itself is missing on the other computer, there are two ways: `uv` brings it along, or you build a file with PyInstaller, which contains everything, 20 to 60 MB. More about this in the lesson on desktop programs. Give the tool a `--version`, taken from `importlib.metadata.version(\"plants\")`, not typed in a second time. The first question about every report of a bug is: “Which version do you have?”"],
      c: ["key","`[project.scripts]` makes the command, `uv tool install` or `pipx` gives it an environment of its own."], on: ["ship"], o: {"mem":{"l":"Delivery","c":["plants = \"plants.cli:app\"","uv tool install .","plants due, in every folder"],"hl":[2]}},
      f: [["ship","mem","good","uv tool install ."]], note: "[project.scripts] · plants = \"plants.cli:app\"", m: ["plants = \"plants.cli:app\"","uv tool install .","plants due, in every folder"] },
    { tag: "CONCEPT", n: "Tab completion", h: "How does the shell know my options?", 
      p: ["`plants wa` and Tab gives `plants water`. For this you call `plants --install-completion` once. It writes a small function into the start file of the shell. On every Tab the shell calls the program itself, with a special variable in the environment such as `_PLANTS_COMPLETE`, and passes on what has been typed so far. The program does not run the command then, but prints the possible continuations and ends. So the completion always fits the installed version.",
          "Your own suggestions are possible: `typer.Argument(autocompletion=names)`, a function that gets the beginning and returns matching plants. Because it runs on each Tab, it must be **quick**. And this shows a general point: a tool whose start takes 0.8 seconds, because `pandas` is imported at the top, feels tough at every `--help`. Import large libraries inside the command that needs them. `python -X importtime` shows who is slow."],
      c: ["warn","Every Tab starts the program. Import heavy libraries only in the command that needs them."], on: ["ship"], o: {"mem":{"l":"Tab completion","c":["plants wa⇥","the program is started with _PLANTS_COMPLETE","“water”"],"hl":[2]}},
      f: [["ship","mem","good","the program is started with _PLANTS_COMPLETE"]], note: "def names(incomplete: str): return [n for n in load() if n.startswith(incomplete)]", m: ["plants wa⇥","the program is started with _PLANTS_COMPLETE","“water”"] },
    { tag: "RECAP", n: "plants 1.0", h: "What do we keep?", 
      p: ["From `plants_final2.py` a tool has come: three commands from three functions, checks from type hints, help from docstrings. Results go to stdout, the rest to stderr, `--json` for programs. Dangerous things ask, and `--yes` answers. It returns 0 only if it worked, is tested with `CliRunner`, and is installed with one line. The flatmate typed `plants due`, watered three plants, and asked nothing.",
          "In an interview you are rarely asked about Typer, but often: “How would you build a tool for the team?” Then name the things people notice only when they are missing: exit codes, stdout and stderr, working without a terminal, `--dry-run`, a version, one environment per tool. And when to use what: `argparse` if nothing may be installed, Click if you need full control, Typer for nearly everything else. A tool is finished when somebody else uses it without asking you."],
      c: ["key","Hints check, docstrings explain, exit codes report. Finished is it when nobody has to ask you."], on: ["ship"], o: {"mem":{"l":"plants 1.0","c":["function + hints → command → stdout / stderr / code → installed","the flatmate waters","no questions"],"hl":[2]}},
      f: [["ship","mem","good","the flatmate waters"]], note: "argparse: nothing to install · Click: full control · Typer: the rest", m: ["function + hints → command → stdout / stderr / code → installed","the flatmate waters","no questions"],
      table: [["You want","Take"],["a required value","parameter without a default"],["an option with limits","`Annotated[int, typer.Option(min=1)]`"],["common options","`@app.callback()` and `ctx.obj`"],["a question","`confirm`, plus `--yes`"],["to report failure","`raise typer.Exit(code=1)`"],["output for programs","`--json` on stdout, the rest on stderr"],["a command everywhere","`[project.scripts]`, `uv tool install`"]] },
  ],
  code: { title: 'PYTHON', name: "plants_cli.py", lib: "typer", src: `import json
import tempfile
from datetime import date, timedelta
from enum import Enum
from io import StringIO
from pathlib import Path
from typing import Annotated

import typer
from rich.console import Console
from rich.markup import escape
from rich.table import Table
from typer.testing import CliRunner

TODAY = date(2026, 3, 20)

class Room(str, Enum):
    kitchen = "kitchen"
    bath = "bath"

def due_plants(plants, today, days):                     # calculates; knows nothing of commands or output
    rows = [(name, date.fromisoformat(p["last"]) + timedelta(p["every"])) for name, p in plants.items()]
    return sorted([(day, name) for name, day in rows if day <= today + timedelta(days)])

app = typer.Typer(help="Remember when each plant was watered.")

@app.callback()
def main(ctx: typer.Context, file: Annotated[Path, typer.Option(envvar="PLANTS_FILE")] = Path("plants.json")):
    ctx.obj = file                                       # common for all commands

def load(file):
    return json.loads(file.read_text()) if file.exists() else {}

@app.command()
def add(ctx: typer.Context, name: str, every: Annotated[int, typer.Option(min=1, help="Water every so many days")] = 7, room: Room = Room.kitchen):
    """Add a plant."""
    ctx.obj.write_text(json.dumps(load(ctx.obj) | {name: {"every": every, "room": room.value, "last": "2026-03-10"}}))
    typer.echo(f"added {name}", err=True)                # a message, not a result

@app.command()
def water(ctx: typer.Context, name: str):
    """Note that a plant was watered today."""
    plants = load(ctx.obj)
    if name not in plants:
        typer.echo(f"{name!r} not found", err=True)
        raise typer.Exit(code=1)
    plants[name]["last"] = TODAY.isoformat()
    ctx.obj.write_text(json.dumps(plants))

@app.command()
def due(ctx: typer.Context, days: int = 0, as_json: Annotated[bool, typer.Option("--json")] = False):
    """Show the plants that need water."""
    found = due_plants(load(ctx.obj), TODAY, days)
    if as_json:
        return typer.echo(json.dumps([{"name": n, "due": d.isoformat()} for d, n in found]))
    table = Table("plant", "due")
    for day, name in found:
        table.add_row(escape(name), day.isoformat())
    out = StringIO()
    Console(file=out, width=60).print(table)             # no terminal, so no colours
    typer.echo(out.getvalue().rstrip())

@app.command()
def clear(ctx: typer.Context, yes: bool = False):
    """Remove all plants."""
    if not yes:
        typer.confirm(f"Remove {len(load(ctx.obj))} plants?", abort=True)
    ctx.obj.unlink()

with tempfile.TemporaryDirectory() as folder:
    env = {"PLANTS_FILE": str(Path(folder) / "p.json")}
    run = lambda *args, **kw: CliRunner().invoke(app, list(args), env=env, **kw)
    for args in (["add", "monstera"], ["add", "Rose [old]", "--every", "10"], ["add", "cactus", "--every", "30", "--room", "bath"],
                 ["add", "fern", "--every", "0"], ["add", "fern", "--room", "garage"], ["water", "monstrea"], ["water", "monstera"]):
        print(f"plants {' '.join(args):<40} exit code {run(*args).exit_code}")
    print(run("due").output)
    print(run("due", "--days", "10", "--json").output)
    print("clear, answer n:", run("clear", input="n\\n").exit_code, "| clear --yes:", run("clear", "--yes").exit_code)`, out: `plants add monstera                             exit code 0
plants add Rose [old] --every 10                exit code 0
plants add cactus --every 30 --room bath        exit code 0
plants add fern --every 0                       exit code 2
plants add fern --room garage                   exit code 2
plants water monstrea                           exit code 1
plants water monstera                           exit code 0
┌────────────┬────────────┐
│ plant      │ due        │
├────────────┼────────────┤
│ Rose [old] │ 2026-03-20 │
└────────────┴────────────┘

[{"name": "Rose [old]", "due": "2026-03-20"}, {"name": "monstera", "due": "2026-03-27"}]

clear, answer n: 1 | clear --yes: 0
` },
  codes: [{ title: 'PYTHON', name: "tiny_typer.py", src: `import argparse
import enum
import inspect
import sys
from typing import Annotated, get_args, get_origin, get_type_hints

class Option:                                            # what stands in Annotated
    def __init__(self, help="", min=None):
        self.help, self.min = help, min

class Tiny:
    def __init__(self):
        self.commands = {}

    def command(self, f):
        self.commands[f.__name__.replace("_", "-")] = f
        return f                                         # the function remains a normal function

    def parser(self, name, f):
        p = argparse.ArgumentParser(prog=f"plants {name}", description=inspect.getdoc(f))
        hints = get_type_hints(f, include_extras=True)
        for key, par in inspect.signature(f).parameters.items():
            kind, extra = hints.get(key, str), Option()
            if get_origin(kind) is Annotated:
                kind, extra = get_args(kind)[:2]
            if par.default is inspect.Parameter.empty:   # no default: argument
                p.add_argument(key, type=kind, help=extra.help)
            elif kind is bool:                           # bool: a switch
                p.add_argument("--" + key.replace("_", "-"), action=argparse.BooleanOptionalAction, default=par.default)
            else:                                        # default: option
                p.add_argument("--" + key.replace("_", "-"), type=self.check(kind, extra), default=par.default, help=extra.help)
        return p

    def check(self, kind, extra):
        def convert(text):
            value = kind(text)
            if extra.min is not None and value < extra.min:
                raise argparse.ArgumentTypeError(f"{value} is less than {extra.min}")
            return value
        convert.__name__ = kind.__name__
        return convert

    def run(self, line):                                 # returns the exit code
        name, *rest = line.split()
        if name not in self.commands:
            print(f"no command {name!r}; there are: {', '.join(self.commands)}")
            return 2
        try:
            f = self.commands[name]
            f(**vars(self.parser(name, f).parse_args(rest)))
        except SystemExit as e:                          # argparse reports wrong values like this
            return e.code
        return 0

app = Tiny()

class Room(enum.Enum):
    kitchen = "kitchen"
    bath = "bath"

@app.command
def add(name: str, every: Annotated[int, Option("days between watering", min=1)] = 7, room: Room = Room.kitchen, dry_run: bool = False):
    """Add a plant."""
    print(f"   {name}: every {every!r} days, {room}, dry_run={dry_run}")

@app.command
def water(name: str):
    if name != "monstera":
        raise SystemExit(1)
    print("   watered")

sys.stderr = sys.stdout                                  # only so that the messages appear here
for line in ("add monstera", "add fern --every 3 --room bath --dry-run", "add fern --every 0", "water monstera", "water monstrea", "wter x"):
    print(f"$ plants {line}")
    print("   exit code", app.run(line))
add("called directly")                                   # and in a test just a function`, out: `$ plants add monstera
   monstera: every 7 days, Room.kitchen, dry_run=False
   exit code 0
$ plants add fern --every 3 --room bath --dry-run
   fern: every 3 days, Room.bath, dry_run=True
   exit code 0
$ plants add fern --every 0
usage: plants add [-h] [--every EVERY] [--room ROOM]
                  [--dry-run | --no-dry-run]
                  name
plants add: error: argument --every: 0 is less than 1
   exit code 2
$ plants water monstera
   watered
   exit code 0
$ plants water monstrea
   exit code 1
$ plants wter x
no command 'wter'; there are: add, water
   exit code 2
   called directly: every 7 days, Room.kitchen, dry_run=False
` }],
  quiz: [["What does Typer make of `days: int = 7`?",["A required argument","An option `--days` with the default 7, checked as an int","A question to the user"],1,"A default makes an option, no default an argument."],["A check fails and prints a red message, but `plants check && git push` pushes. Why?",["Red goes to stderr","The program ended with exit code 0","The shell ignores Python"],1,"Use `raise typer.Exit(code=1)`. The caller only sees the number."],["Where do progress bars and hints belong?",["On stdout","On stderr","Into a file"],1,"stdout is for the result, so that pipes and files stay clean."]],
  cheat: ["Without a default: argument. With a default: option. Hint: check.","`Annotated[int, typer.Option(min=1, help=\"…\")] = 7`.","Common options in `@app.callback()`, state in `ctx.obj`.","Every question needs an option that answers it: `--yes`.","Result → stdout, the rest → stderr, `--json` for programs.","`raise typer.Exit(code=1)`; `return False` gives 0.","`CliRunner().invoke(app, [...], input=\"y\\n\")` → `exit_code`, `output`.","`[project.scripts]` + `uv tool install`; heavy imports inside the command."],
}),
/* == end typer-rich == */
/* == automation-scripts == */
'automation-scripts': lesson({
  min: 32,
  learn: ["Separate the plan from the action, and get a dry run for free","Write scripts that may run twice without damage","Survive a crash in the middle of the work","Keep two runs from disturbing each other","Log so that you understand the night in the morning","Ship a script in one file with PEP 723"],
  met: ["Input", "Operation", "Result"],
  boxes: [["plan","Plan","search","only reads"],["do","Action","tool","small safe steps"],["guard","Guard","shield","lock, limits, retries"],["log","Trace","code","log, exit code"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "A script at night", h: "“What did it do at two in the morning?”", 
      p: ["A small carpenter's shop scans its receipts. The scanner puts files such as `2026-03-14_timber_212.40.pdf` into the folder `inbox`. A script of 15 lines moves them to `archive/2026/03`. On your computer it works. Then it runs every night on the server, and one morning 40 receipts are missing, the folder contains half a file, and nobody knows what happened. The script was right. It was just not made for the night.",
          "A program that you start yourself has a guard: you. You see the error, you press Ctrl+C, you do not start it twice. A script that runs alone has to bring all this along. This lesson builds the same script again, with six properties: it can **show** what it would do, may be **repeated**, survives a **crash**, never runs **twice at once**, **reports**, and brings its **packages** along."],
      c: ["key","An unattended script must do by itself what you do while watching."], on: ["plan"], o: {"mem":{"l":"A script at night","c":["15 lines that work","at night, alone","repeatable, safe, traceable"],"hl":[2]}},
      f: [["plan","mem","good","at night, alone"]], note: "2026-03-14_timber_212.40.pdf → archive/2026/03/", m: ["15 lines that work","at night, alone","repeatable, safe, traceable"] },
    { tag: "THEORY", n: "Plan, then act", h: "Why should the script first write a list?", 
      p: ["The first version runs through the folder and moves each file at once. Looking and changing are mixed. If file 23 has an odd name, 22 have already been moved. Better are two functions. `plan(inbox, archive)` **only reads** and returns a list of actions, for example `Move(source, target)`. `apply(actions)` carries out the list and decides nothing any more.",
          "From this separation you get a lot. You can test the plan without moving a file, since it is just a list to compare. You can print it, count it and stop if it looks strange. All problems are known **before** the first change. Large tools work the same way: Terraform has `plan` and `apply`, a database migration shows its SQL, `rsync` has `--dry-run`. The plan is ordinary data, so use a frozen dataclass or a tuple for each action."],
      c: ["key","One function reads and decides, another one acts. Between them lies a list you can look at."], on: ["plan"], o: {"mem":{"l":"Plan, then act","c":["plan(inbox) → [Move, Move, Move]","look, count, check","apply(moves)"],"hl":[2]}},
      f: [["plan","mem","good","look, count, check"]], note: "moves, problems = plan(inbox, archive)   # nothing has changed yet", m: ["plan(inbox) → [Move, Move, Move]","look, count, check","apply(moves)"] },
    { tag: "CONCEPT", n: "Dry run", h: "How do I try it on real data?", 
      p: ["With the plan the **dry run** is one line: `if dry_run: print the plan; return`. Compare this with the usual way, an `if not dry_run:` in front of each of the nine places that change something. One place is forgotten, and the dry run deletes. With a plan there is just one place, and the dry run shows exactly the list that would be carried out, not a second version of the logic.",
          "What should be the default? For a script that a person starts and that deletes or sends, let the dry run be the normal case, and `--apply` makes it real. For the nightly job `--apply` stands in the crontab. One limit remains: a dry run shows the world **now**. Between looking and acting a file may disappear, so `apply` must still handle errors. And a dry run finds no missing write permission, if you do not check for it."],
      c: ["warn","Many `if not dry_run` in the code: one is always forgotten. Decide once, between plan and action."], on: ["plan"], o: {"mem":{"l":"Dry run","c":["sort_scans.py","3 moves, 1 problem, nothing changed","sort_scans.py --apply"],"hl":[2]}},
      f: [["plan","mem","good","3 moves, 1 problem, nothing changed"]], note: "if not args.apply: return show(moves)", m: ["sort_scans.py","3 moves, 1 problem, nothing changed","sort_scans.py --apply"] },
    { tag: "CONCEPT", n: "Idempotence", h: "What happens if it runs twice?", 
      p: ["A job is **idempotent** if a second run changes nothing more. This is the most important property of all, because then the answer to nearly every trouble is: start it again. Describe the **state** you want, not the step. “The folder exists” instead of “create the folder”: `mkdir(parents=True, exist_ok=True)`. “The line stands in the file” instead of “append the line”. “The file is gone” instead of “delete it”: `unlink(missing_ok=True)`.",
          "Not everything has a natural state. A mail that was sent twice is there twice. Such steps need a **memory**: write the number of the invoice into a small table (`sqlite3`), with a unique key, and look there before sending. For money, pass the same key along to the service, so that it recognises the repetition itself. The lesson on idempotency in the module on distributed systems goes deeper. Test it simply: run the script twice, and the second plan has to be empty."],
      c: ["key","Describe the state, not the step. Then the cure for a broken night is: run it again."], on: ["do"], o: {"mem":{"l":"Idempotence","c":["append the line: 1, 2, 3 times","the line is there","second run: 0 actions"],"hl":[2]}},
      f: [["do","mem","good","the line is there"]], note: "folder.mkdir(parents=True, exist_ok=True); file.unlink(missing_ok=True)", m: ["append the line: 1, 2, 3 times","the line is there","second run: 0 actions"] },
    { tag: "PROBLEM", n: "Half a file", h: "What if the power fails in the middle?", 
      p: ["`shutil.copy` writes a file bit by bit. If the process dies at 60 %, the target exists, has the right name and is broken. The next run sees “already there” and skips it. So never write directly under the final name. Write to `x.pdf.part` in the **same folder** and then call `os.replace(part, target)`. The renaming is atomic: everyone sees either the old state or the complete new one, never half of it.",
          "The order matters too. First copy, then rename, then delete the source. Whenever it dies, there is at least one complete receipt, and the next run does the rest. The other way round there is a moment with none. Between two drives `os.replace` fails with an `OSError`, so the temporary file must lie beside the target, not in `/tmp`. If it has to survive a power failure, call `flush` and `os.fsync` before renaming."],
      c: ["warn","`os.replace` works only within one file system. Put the temporary file beside the target."], bad: ["do"], o: {"mem":{"l":"Half a file","c":["x.pdf.part 60 % ✗ crash","x.pdf does not exist yet","the next run begins anew"],"hl":[2]}},
      f: [["do","mem","bad","x.pdf does not exist yet"]], note: "write(part); os.replace(part, target); source.unlink()", m: ["x.pdf.part 60 % ✗ crash","x.pdf does not exist yet","the next run begins anew"] },
    { tag: "PROBLEM", n: "Two at once", h: "What if the last run is not finished yet?", 
      p: ["The job starts every ten minutes. On the last day of the month there are so many receipts that it takes twelve. Now two run at the same time, both have made the same plan, and the second finds files that are gone. So a run takes a **lock** first. The simplest is a file which only one can create: `os.open(path, os.O_CREAT | os.O_EXCL)`. If it exists, the call raises `FileExistsError`, and the script ends quietly.",
          "“First look with `exists()`, then create” is not enough, since both can look at the same moment. But a lock file has a weakness: after `kill -9` or a power failure it stays, and then the job never runs again. Locks of the operating system disappear with the process: `fcntl.flock` on Linux and macOS, `msvcrt.locking` on Windows. The package `filelock` wraps both: `with FileLock(\"sort.lock\", timeout=0):`. On several computers you need a lock in the database or in Redis."],
      c: ["warn","`exists()` and then create is a race. And a lock file without an owner blocks for ever."], bad: ["guard"], o: {"mem":{"l":"Two at once","c":["run A holds the lock","run B: busy, ends","A dies: the system frees the lock"],"hl":[2]}},
      f: [["guard","mem","bad","run B: busy, ends"]], note: "with FileLock(\"sort.lock\", timeout=0): run()", m: ["run A holds the lock","run B: busy, ends","A dies: the system frees the lock"] },
    { tag: "CONCEPT", n: "Seat belts", h: "How do I limit the damage of my own mistake?", 
      p: ["Every automation will be wrong one day. The question is how expensive that becomes. Move instead of deleting: into a folder `trash/2026-03-20`, which is emptied after 30 days. Never overwrite silently: if the target exists and has different content, this is a **problem** for a person. And check your configuration: with an empty variable, `Path(\"\") / \"archive\"` is a folder you did not mean.",
          "The strongest belt is a **limit**: if the plan wants to delete more than 20 files or more than 10 % of all, the script stops and asks for `--force`. An empty source is the classic. A drive is not connected, the folder looks empty, and a faithful synchronisation deletes everything in the target. A plan of 4,000 deletions, where there are usually three, shows this before it happens. The check costs two lines, because the plan is a list with a length."],
      c: ["key","Move instead of deleting, stop instead of overwriting, and a limit for unusual plans."], on: ["guard"], o: {"mem":{"l":"Seat belts","c":["usually 3 deletions","today 4,000, drive missing","stop, exit code 1"],"hl":[2]}},
      f: [["guard","mem","good","today 4,000, drive missing"]], note: "if len(deletions) > max(20, 0.1 * total): raise SystemExit(\"too many deletions\")", m: ["usually 3 deletions","today 4,000, drive missing","stop, exit code 1"] },
    { tag: "CONCEPT", n: "Other programs", h: "How do I call git, ffmpeg or pdftotext?", 
      p: ["`subprocess.run([\"pdftotext\", str(file), \"-\"], capture_output=True, text=True, timeout=60, check=True)`. Every part of it has a reason. The **list** instead of one text: a file called `a; rm -rf ~.pdf` stays a file name, because no shell reads it. `check=True` turns an exit code other than 0 into a `CalledProcessError`; without it the script goes on as if nothing had happened. `timeout` ends a program that hangs.",
          "Leave out `shell=True`. Pipes and wildcards you do in Python anyway, with `glob` and `input=`. In the log put the command and `e.stderr`, because the message of the exception alone only says “returned non-zero exit status 1”. A second surprise at night: cron has a very short `PATH`, so `pdftotext` is not found although it works by hand. `shutil.which(\"pdftotext\")` at the start tells you this at once and in a clear sentence."],
      c: ["warn","Without `check=True` a failed command goes unnoticed. Without `timeout` it can hang for ever."], on: ["do"], o: {"mem":{"l":"Other programs","c":["[\"pdftotext\", file, \"-\"]","exit code 1 + stderr","CalledProcessError"],"hl":[2]}},
      f: [["do","mem","good","exit code 1 + stderr"]], note: "subprocess.run([...], check=True, timeout=60, capture_output=True, text=True)", m: ["[\"pdftotext\", file, \"-\"]","exit code 1 + stderr","CalledProcessError"] },
    { tag: "CONCEPT", n: "Try again", h: "Which errors disappear by themselves?", 
      p: ["The exchange rate comes from the network, and at 2:00 the service restarts for a minute. It would be silly if the whole night failed because of that. So try again, with growing pauses: 1, 2, 4, 8 seconds, and a little chance on top, so that not all clients come back at the same moment. After five attempts give up, with the last error. A **time limit** for each attempt belongs to it, for without it the first one hangs until morning.",
          "But repeat only what can change. A timeout, a broken connection, status 503 or 429: yes. Status 404, a wrong password, a `KeyError` in your code: no, the fifth attempt gives the same answer, and five wrong passwords block the account. Repeat only what is idempotent. And look at the level: one failed receipt out of 200 should not end the run. Note it, go on, and report at the end “199 done, 1 failed”, with an exit code of 1."],
      c: ["key","Repeat what passes: timeouts, 503. Never what stays: 404, wrong password, a bug."], on: ["guard"], o: {"mem":{"l":"Try again","c":["503 → 1 s → 503 → 2 s → 200","404: stop at once","5 attempts, then an error"],"hl":[2]}},
      f: [["guard","mem","good","404: stop at once"]], note: "except (TimeoutError, ConnectionError): sleep(2 ** attempt + random())", m: ["503 → 1 s → 503 → 2 s → 200","404: stop at once","5 attempts, then an error"] },
    { tag: "CONCEPT", n: "Traces", h: "What do I need to know in the morning?", 
      p: ["`print` disappears at night, or cron sends it as a mail that nobody reads. Use `logging` with a time, a level and a file: `RotatingFileHandler(\"sort.log\", maxBytes=1_000_000, backupCount=5)` never needs more than about 6 MB. At the beginning log version, options and folders. For each **change** log one line with source and target. At the end one line with numbers: `moved=41 skipped=3 failed=1 seconds=12.4`. This line answers nine of ten questions.",
          "Take care with three things. A run number in every line keeps two runs apart in the same file. Log unexpected errors with `log.exception`, which adds the traceback. And no secrets: a password in the log is a password in the backup and in the ticket. If the script works in a container or under systemd, write to stderr instead of a file, since the system collects it there. The module on the standard library shows how to configure all this."],
      c: ["key","One line per change and one line of numbers at the end. This is your eye on the night."], on: ["log"], o: {"mem":{"l":"Traces","c":["moved 2026-03-14_timber… → archive/2026/03","run=7f3a","moved=41 skipped=3 failed=1"],"hl":[2]}},
      f: [["log","mem","good","run=7f3a"]], note: "log.info(\"run=%s moved=%d skipped=%d failed=%d\", run, 41, 3, 1)", m: ["moved 2026-03-14_timber… → archive/2026/03","run=7f3a","moved=41 skipped=3 failed=1"] },
    { tag: "CONCEPT", n: "One file, all packages", h: "How do I pass on a script that needs httpx?", 
      p: ["The colleague gets `rates.py` and sees `ModuleNotFoundError: No module named 'httpx'`. Then follow an environment, a `requirements.txt`, an explanation. For one single file that is a lot. Since **PEP 723** the script says itself what it needs, in a comment block at the top: `# /// script`, then lines in TOML with `requires-python` and `dependencies`, then `# ///`. For Python it is just a comment, so the file still runs normally.",
          "Tools read the block. `uv run rates.py` creates a matching environment in its cache, which takes a second the first time and almost nothing afterwards, and starts the script in it. `pipx run rates.py` can do it as well. `uv add --script rates.py httpx` writes the entry for you, and `uv lock --script rates.py` fixes the exact versions in a file beside it. Give the versions a lower and an upper limit, otherwise the script that nobody has touched breaks in two years."],
      c: ["key","The script carries the list of its packages itself. `uv run` builds the environment from it."], on: ["log"], o: {"mem":{"l":"One file, all packages","c":["# dependencies = [\"httpx>=0.28,<1\"]","uv run rates.py","environment in the cache"],"hl":[2]}},
      f: [["log","mem","good","uv run rates.py"]], note: "# /// script · # dependencies = [\"httpx>=0.28,<1\"] · # ///", m: ["# dependencies = [\"httpx>=0.28,<1\"]","uv run rates.py","environment in the cache"] },
    { tag: "CONCEPT", n: "A clean end", h: "How does somebody notice that it did not run?", 
      p: ["The exit code tells the caller how it was: 0 for success, everything else for failure. So `sys.exit(main())`, and `main` returns a number. Being stopped is an end too. Ctrl+C raises `KeyboardInterrupt`, and `finally` tidies up. But `systemctl stop` and `docker stop` send **SIGTERM**, and there Python ends at once, without `finally`. One line helps: a handler that calls `sys.exit(143)`, which turns the signal into an ordinary exception.",
          "An alarm on failure is not enough, because a script that **does not start at all** reports nothing. The computer is off, the crontab was deleted, and for three months there is no backup. Turn it round: after every success the script reports “I was here”, to a monitoring service or as a file with a time. The service raises the alarm when the sign of life is **missing**. This is called a dead man's switch, and it finds failures that no `except` ever sees."],
      c: ["warn","No error message does not mean that it worked. Watch for the missing sign of success."], on: ["log"], o: {"mem":{"l":"A clean end","c":["success → ping","no ping by 3:00","alarm, even if the computer is off"],"hl":[2]}},
      f: [["log","mem","good","no ping by 3:00"]], note: "signal.signal(signal.SIGTERM, lambda *_: sys.exit(143))", m: ["success → ping","no ping by 3:00","alarm, even if the computer is off"] },
    { tag: "RECAP", n: "The next night", h: "What do we keep?", 
      p: ["The carpenter's script now has 100 lines instead of 15. It plans before it acts, and shows the plan without `--apply`. It writes under a temporary name, renames, and deletes the source last. A lock keeps the second run away. If a drive is missing, the limit stops it. In the morning there is one line: `moved=41 skipped=3 failed=1`. The one was a receipt with an odd name, and a person looked at it.",
          "“How do you make a script fit for production?” is a popular interview question, because it needs no framework, only experience. Do not start with tools. Say: what happens if it runs **twice**, if it **dies in the middle**, if two run **at once**, if it does **not run at all**? Each of these questions has one answer from this lesson. Whoever asks them unprompted has cleaned up after a bad night before."],
      c: ["key","Four questions: twice, half, at once, not at all. Every script needs an answer to each."], on: ["plan"], o: {"mem":{"l":"The next night","c":["twice · half · at once · not at all","plan, replace, lock, sign of life","quiet nights"],"hl":[2]}},
      f: [["plan","mem","good","plan, replace, lock, sign of life"]], note: "plan → lock → apply → log → exit code → sign of life", m: ["twice · half · at once · not at all","plan, replace, lock, sign of life","quiet nights"],
      table: [["What if …","Answer"],["I want to see it first","plan and dry run, `--apply` for real"],["it runs twice","describe the state, second plan empty"],["it dies in the middle","temporary name, then `os.replace`"],["two run at once","a lock of the operating system, `filelock`"],["the plan is absurd","a limit, trash instead of deletion"],["the network is gone","time limit, pauses 1, 2, 4, then give up"],["it does not run at all","alarm on a missing sign of life"],["a package is missing","PEP 723 and `uv run`"]] },
  ],
  code: { title: 'PYTHON', name: "sort_scans.py", src: `import os
import re
import shutil
import tempfile
from contextlib import contextmanager
from dataclasses import dataclass
from pathlib import Path

NAME = re.compile(r"(\\d{4})-(\\d{2})-\\d{2}_.+\\.pdf")

@dataclass(frozen=True)
class Move:
    source: Path
    target: Path

def plan(inbox, archive):                                # only reads
    moves, problems = [], []
    for file in sorted(inbox.iterdir()):
        m = NAME.fullmatch(file.name)
        if not m:
            problems.append(f"{file.name}: name not understood")
            continue
        target = archive / m[1] / m[2] / file.name
        if target.exists() and target.read_bytes() != file.read_bytes():
            problems.append(f"{file.name}: a different file is already there")
        else:
            moves.append(Move(file, target))
    return moves, problems

def move(m, crash=False):                                # may be interrupted anywhere
    m.target.parent.mkdir(parents=True, exist_ok=True)
    part = m.target.with_name(m.target.name + ".part")
    shutil.copyfile(m.source, part)
    if crash:
        raise KeyboardInterrupt
    os.replace(part, m.target)                           # atomic: all or nothing
    m.source.unlink()                                    # the source goes last

class Busy(Exception):
    pass

@contextmanager
def only_one(path):
    try:
        os.close(os.open(path, os.O_CREAT | os.O_EXCL | os.O_WRONLY))
    except FileExistsError:
        raise Busy from None
    try:
        yield
    finally:
        os.unlink(path)

def run(base, apply=False, limit=20, crash_at=None):     # returns the exit code
    try:
        with only_one(base / "sort.lock"):
            moves, problems = plan(base / "inbox", base / "archive")
            for text in problems:
                print("   problem:", text)
            if len(moves) > limit:
                print(f"   {len(moves)} moves, limit is {limit}: stopped")
                return 1
            if not apply:
                print("   would move:", [m.source.name[:16] for m in moves])
                return 0
            for i, m in enumerate(moves):
                move(m, crash=i == crash_at)
            print(f"   moved={len(moves)} problems={len(problems)}")
            return 1 if problems else 0
    except Busy:
        print("   another run is still working")
        return 0

def files(folder):
    return sorted(p.name for p in folder.rglob("*") if p.is_file())

with tempfile.TemporaryDirectory() as folder:
    base = Path(folder)
    (base / "inbox").mkdir()
    for name in ("2026-03-14_timber.pdf", "2026-03-15_screws.pdf", "2026-04-01_glue.pdf", "scan0001.pdf"):
        (base / "inbox" / name).write_text("receipt " + name)
    print("dry run");                run(base)
    print("crash at the second")
    try:
        run(base, apply=True, crash_at=1)
    except KeyboardInterrupt:
        print("   archive:", files(base / "archive"), "| inbox:", len(files(base / "inbox")))
    print("run again");              print("   exit code", run(base, apply=True))
    print("   archive:", files(base / "archive"))
    (base / "inbox" / "scan0001.pdf").unlink()
    print("once more");              print("   exit code", run(base, apply=True))
    with only_one(base / "sort.lock"):
        print("while another one runs"); run(base, apply=True)
    print("limit 0, one new file")
    (base / "inbox" / "2026-04-02_oil.pdf").write_text("x")
    print("   exit code", run(base, apply=True, limit=0))`, out: `dry run
   problem: scan0001.pdf: name not understood
   would move: ['2026-03-14_timbe', '2026-03-15_screw', '2026-04-01_glue.']
crash at the second
   problem: scan0001.pdf: name not understood
   archive: ['2026-03-14_timber.pdf', '2026-03-15_screws.pdf.part'] | inbox: 3
run again
   problem: scan0001.pdf: name not understood
   moved=2 problems=1
   exit code 1
   archive: ['2026-03-14_timber.pdf', '2026-03-15_screws.pdf', '2026-04-01_glue.pdf']
once more
   moved=0 problems=0
   exit code 0
while another one runs
   another run is still working
limit 0, one new file
   1 moves, limit is 0: stopped
   exit code 1
` },
  codes: [{ title: 'PYTHON', name: "inline_metadata.py", src: `import re
import tomllib

SCRIPT = '''
# /// script
# requires-python = ">=3.12"
# dependencies = [
#     "httpx>=0.28,<1",
#     "rich",
# ]
# ///
"""Print today's exchange rates."""
import httpx
'''
BLOCK = re.compile(r"(?m)^# /// (?P<type>[a-zA-Z0-9-]+)$\\s(?P<content>(^#(| .*)$\\s)+)^# ///$")   # the pattern from PEP 723

def metadata(source):                                    # this is what uv and pipx do first
    found = [m for m in BLOCK.finditer(source) if m["type"] == "script"]
    if len(found) > 1:
        raise ValueError("more than one script block")
    if not found:
        return None
    lines = found[0]["content"].splitlines()
    return tomllib.loads("\\n".join(line[2:] if line.startswith("# ") else line[1:] for line in lines))

data = metadata(SCRIPT)
print("needs Python", data["requires-python"])
for package in data["dependencies"]:
    print("needs", package)
print("a normal script:", metadata("print('hello')"))
print("for Python it is only a comment:", compile(SCRIPT, "rates.py", "exec").co_consts[0])
try:
    metadata(SCRIPT + SCRIPT)
except ValueError as e:
    print("two blocks:", e)`, out: `needs Python >=3.12
needs httpx>=0.28,<1
needs rich
a normal script: None
for Python it is only a comment: Print today's exchange rates.
two blocks: more than one script block
` }, { title: 'PYTHON', name: "rates.py", norun: true, src: `#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.12"
# dependencies = ["httpx>=0.28,<1", "filelock>=3.17,<4"]
# ///
"""Fetch the exchange rate every night. Start: uv run rates.py --apply"""
import argparse
import logging
import os
import signal
import sys
from logging.handlers import RotatingFileHandler
from pathlib import Path

import httpx
from filelock import FileLock, Timeout

log = logging.getLogger("rates")

def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--apply", action="store_true", help="write the file (otherwise only show it)")
    parser.add_argument("--target", type=Path, default=Path("rate.txt"))
    args = parser.parse_args()
    signal.signal(signal.SIGTERM, lambda *_: sys.exit(143))      # so that finally and with still run
    logging.basicConfig(level="INFO", format="%(asctime)s %(levelname)s %(message)s",
                        handlers=[RotatingFileHandler("rates.log", maxBytes=1_000_000, backupCount=5)])
    try:
        with FileLock("rates.lock", timeout=0):                  # freed by the system if the process dies
            answer = httpx.get(os.environ["RATES_URL"], timeout=10)
            answer.raise_for_status()
            text = str(answer.json()["EUR"])
            if not args.apply:
                print("would write:", text)
                return 0
            part = args.target.with_suffix(".part")
            part.write_text(text)
            os.replace(part, args.target)
            log.info("written=%s", text)
            return 0
    except Timeout:
        log.info("another run is still working")
        return 0
    except Exception:
        log.exception("failed")
        return 1

if __name__ == "__main__":
    sys.exit(main())` }],
  quiz: [["Why does a script first make a plan and then act?",["It becomes faster","The plan can be shown, tested and limited before anything changes","Python requires it"],1,"A dry run is then a single `if` between the two."],["The process dies while copying. What prevents half a file under the final name?",["`shutil.copy` with `check=True`","Writing to a temporary name beside the target, then `os.replace`","A lock"],1,"Renaming within one file system is atomic."],["How do you notice that a nightly job does not start at all?",["By its error mail","By the alarm on a missing sign of success","By its exit code"],1,"What does not run cannot report. So watch for the missing success."]],
  cheat: ["`plan()` only reads, `apply()` only acts; dry run = show the plan.","Idempotent: `mkdir(exist_ok=True)`, `unlink(missing_ok=True)`; second plan empty.","Write `x.part` beside the target, `os.replace`, delete the source last.","`with FileLock(\"job.lock\", timeout=0):` the system frees it after a crash.","Limit unusual plans; trash instead of deletion; never overwrite silently.","`subprocess.run([...], check=True, timeout=60)`, no `shell=True`.","Repeat only what passes: 1, 2, 4 s with chance, then give up.","`# /// script` + `uv run x.py`; exit code; sign of life after success."],
}),
/* == end automation-scripts == */
/* == scheduling-python == */
'scheduling-python': lesson({
  min: 32,
  learn: ["Read and write cron expressions, traps included","Give a cron job the environment it needs","Use systemd timers for runs that must not be lost","Schedule inside a program with APScheduler","Decide what happens with missed and overlapping runs","Survive clock changes and several servers"],
  met: ["Input", "Operation", "Result"],
  boxes: [["clock","Clock","clock","when is it time?"],["sched","Scheduler","gear","cron, systemd, APScheduler"],["job","Job","tool","one run for one slot"],["memo","Memory","db","what has already run"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "Half past five", h: "“Why did the cafés get no list today?”", 
      p: ["The bakery Kornblume sends a list to 30 cafés every morning at 5:30: which bread there is today, and how much of it. At first the baker started the script by hand. Then somebody wrote `while True: send(); time.sleep(86400)` and left the window open. That worked for nine days. On the tenth Windows installed an update in the night, the window was gone, and nobody had bread for breakfast.",
          "“Every day at 5:30” sounds like one line. It contains many questions. Who starts the program after a restart? What if the computer was off at 5:30: skip it or catch up? What if yesterday's run is still going? What does 5:30 mean on the day when the clocks change? And what if there are two servers? A good schedule has an answer to each. We go through the tools and ask each of them the same questions."],
      c: ["key","“Every day at 5:30” is not one line but five decisions."], on: ["clock"], o: {"mem":{"l":"Half past five","c":["while True + sleep(86400)","update in the night","no list, no bread"],"hl":[2]}},
      f: [["clock","mem","good","update in the night"]], note: "Restart? Missed? Overlap? Clock change? Two servers?", m: ["while True + sleep(86400)","update in the night","no list, no bread"] },
    { tag: "THEORY", n: "What a scheduler does", h: "What is inside all of these tools?", 
      p: ["Every scheduler is the same small loop. For each job it knows the **next time**. It takes the earliest, waits until then, starts the job and calculates the next time from the **rule**, not from now. This is the difference to `sleep`: with `work(); sleep(60)` the time for the work is added each round. If it takes 2 seconds, after an hour you are two minutes late. With `next += 60` the error does not grow.",
          "There are two kinds of rules. An **interval**, such as “every 10 minutes”, counts from a starting point, and the clock on the wall does not matter. A **calendar rule**, such as “on weekdays at 5:30”, follows the wall clock, with all its oddities. The second big difference is the **memory**. If the plan is only in the working memory of a program, it is gone after a restart, and nobody knows what was missed. If the last run is on disk, the scheduler can catch up."],
      c: ["key","Next time from the rule, not from now. And only with a memory can something be caught up."], on: ["sched"], o: {"mem":{"l":"What a scheduler does","c":["work 2 s + sleep(60)","after 1 hour: 2 minutes late","next += 60: on time"],"hl":[2]}},
      f: [["sched","mem","good","after 1 hour: 2 minutes late"]], note: "heap = [(next_time, job)]; wait; start; push(rule.next(next_time))", m: ["work 2 s + sleep(60)","after 1 hour: 2 minutes late","next += 60: on time"] },
    { tag: "CONCEPT", n: "Five fields", h: "What does `30 5 * * 1-5` mean?", 
      p: ["A cron line has five fields and a command: **minute, hour, day of month, month, day of week**. `30 5 * * 1-5` is 5:30 from Monday to Friday. `*` means each, `*/10` each tenth, `1,15` two values, `9-17` a range. Sunday is 0, and in most versions also 7. `crontab -e` opens your table, `crontab -l` shows it. The smallest step is one minute.",
          "Three traps. If you write `* 5 * * *`, the job runs 60 times, in every minute of the fifth hour. `*/45` in the field for minutes is not “every 45 minutes”, but minute 0 and 45 of each hour, thus pauses of 45 and 15. And if **both** day fields are set, it is enough that **one** of them fits: `0 9 13 * 5` runs on every 13th and on every Friday, not on Friday the 13th. Check a line with a tool such as crontab.guru before you trust it."],
      c: ["warn","If day of month and day of week are both set, one of the two is enough."], on: ["clock"], o: {"mem":{"l":"Five fields","c":["30 5 * * 1-5","minute, hour, day, month, weekday","Monday to Friday, 5:30"],"hl":[2]}},
      f: [["clock","mem","good","minute, hour, day, month, weekday"]], note: "0 9 13 * 5   # every 13th AND every Friday", m: ["30 5 * * 1-5","minute, hour, day, month, weekday","Monday to Friday, 5:30"] },
    { tag: "PROBLEM", n: "By hand it works", h: "Why does cron not find my program?", 
      p: ["The most common story about cron: the command works in the terminal and does nothing at night. The reason is the **environment**. cron does not read your `.bashrc`. `PATH` is often just `/usr/bin:/bin`, the current folder is your home, variables such as `SMTP_PASSWORD` are missing, and no virtual environment is active. So write complete paths, and use the Python of the environment directly: `/srv/bakery/.venv/bin/python /srv/bakery/send.py`. Nothing has to be “activated” for that.",
          "In the script build paths from `Path(__file__).parent` and not from the current folder. A percent sign has a special meaning in a crontab line and must be written `\\%`, which hits everyone who uses `date +%F`. What the job prints, cron sends as a mail to the user, and on most servers this goes nowhere. So redirect it: `>> /var/log/bakery.log 2>&1`. To test, start it with an almost empty environment: `env -i /bin/sh -c '…'`."],
      c: ["warn","cron knows neither your PATH nor your variables nor your folder. Write everything out."], bad: ["sched"], o: {"mem":{"l":"By hand it works","c":["python send.py ✓ in the terminal","cron: PATH=/usr/bin:/bin","python: not found"],"hl":[2]}},
      f: [["sched","mem","bad","cron: PATH=/usr/bin:/bin"]], note: "30 5 * * 1-5 /srv/bakery/.venv/bin/python /srv/bakery/send.py >> /var/log/bakery.log 2>&1", m: ["python send.py ✓ in the terminal","cron: PATH=/usr/bin:/bin","python: not found"] },
    { tag: "CONCEPT", n: "systemd timers", h: "What can Linux do better than cron?", 
      p: ["On a modern Linux a pair of files does the job. `bakery.service` says **what**: `ExecStart`, the user, the folder, the file with variables. `bakery.timer` says **when**: `OnCalendar=Mon..Fri 05:30`. Then `systemctl enable --now bakery.timer`. It is more to write, but you gain a lot. All output lands in the journal: `journalctl -u bakery`. By hand you start exactly the same thing with `systemctl start bakery`, with the same environment as at night.",
          "`systemctl list-timers` shows the last and the next run. If the service is still running, it is **not** started a second time. `Persistent=true` stores the time of the last run on disk and catches up at once when the computer was off. `TimeoutStartSec` ends a hanging run. `RandomizedDelaySec=5min` spreads the start if a hundred servers want the same thing. One surprise: `AccuracySec` is one minute by default, so 5:30 can become 5:30:40. Test a rule with `systemd-analyze calendar`."],
      c: ["key","Service = what, timer = when. `Persistent=true` catches up, and it never runs twice at once."], on: ["sched"], o: {"mem":{"l":"systemd timers","c":["bakery.timer","starts bakery.service","journal, list-timers, catching up"],"hl":[2]}},
      f: [["sched","mem","good","starts bakery.service"]], note: "[Timer] · OnCalendar=Mon..Fri 05:30 · Persistent=true", m: ["bakery.timer","starts bakery.service","journal, list-timers, catching up"] },
    { tag: "CONCEPT", n: "Windows, cloud, Kubernetes", h: "And if there is no Linux server?", 
      p: ["On Windows there is the Task Scheduler: `schtasks /Create`, or the window for it. Two boxes matter: “run whether user is logged on or not” and “run task as soon as possible after a scheduled start is missed”. In a **Kubernetes** cluster a `CronJob` creates a container for each run. Its default `concurrencyPolicy: Allow` lets runs overlap; you nearly always want `Forbid`. Set `timeZone`, and `startingDeadlineSeconds` for late starts.",
          "In the cloud a service such as EventBridge Scheduler calls a function or a container, and there no server has to be up all the time, which is ideal for one minute of work a day. **GitHub Actions** has `on: schedule`, handy for a repository, but the start may be delayed by many minutes at busy times, and in a public repository without activity it is switched off after 60 days. For the bread at 5:30 that is too unsafe, for a weekly check of links it is right."],
      c: ["key","Everywhere ask the same: overlap, missed runs, time zone, where the output goes."], on: ["sched"], o: {"mem":{"l":"Windows, cloud, Kubernetes","c":["CronJob: concurrencyPolicy Allow","runs overlap","set it to Forbid"],"hl":[2]}},
      f: [["sched","mem","good","runs overlap"]], note: "concurrencyPolicy: Forbid · timeZone: Europe/Berlin", m: ["CronJob: concurrencyPolicy Allow","runs overlap","set it to Forbid"] },
    { tag: "CONCEPT", n: "APScheduler", h: "How do I schedule inside my program?", 
      p: ["Sometimes the program itself should keep the plan: users set their own times, or everything runs in one process on Windows. For this there is **APScheduler**. `scheduler = BackgroundScheduler(timezone=\"Europe/Berlin\")`, then `scheduler.add_job(send, \"cron\", day_of_week=\"mon-fri\", hour=5, minute=30, id=\"bread\")`, then `scheduler.start()`. Triggers are `cron`, `interval` and `date`, the last for a single time. In an async program take `AsyncIOScheduler`, in a program that does nothing else `BlockingScheduler`.",
          "By default all jobs are in memory only. With a **job store**, for example `SQLAlchemyJobStore`, they survive a restart. Then give every job a fixed `id` and `replace_existing=True`, otherwise there is one more copy after each start. The function must be importable, since only its name is stored. We mean version 3.11; version 4 has a different interface and was still an alpha at the end of 2026. And remember: if the process is dead, no scheduler inside it helps. So a service manager must start it again."],
      c: ["warn","A scheduler inside the program lives only as long as the program does."], on: ["sched"], o: {"mem":{"l":"APScheduler","c":["add_job(send, \"cron\", hour=5, minute=30, id=\"bread\")","job store","survives a restart"],"hl":[2]}},
      f: [["sched","mem","good","job store"]], note: "scheduler.add_job(send, \"cron\", hour=5, minute=30, id=\"bread\", replace_existing=True)", m: ["add_job(send, \"cron\", hour=5, minute=30, id=\"bread\")","job store","survives a restart"] },
    { tag: "PROBLEM", n: "Missed runs", h: "It is 6:10 and the 5:30 run is missing.", 
      p: ["The server was off from 5:00 to 6:10. Now there are two sensible answers, and only you know the right one. The bread list is still useful at 6:10, so **catch up**. A “good morning” at 23:00 is not, so **skip**. For this there is the *grace time*: how late may a run still start? In APScheduler it is `misfire_grace_time`, and its default is **one second**. A busy program therefore skips runs, with only a warning in the log.",
          "The second question: several were missed. A job every 5 minutes, the server off for 2 hours, makes 24 missed runs. Do you want all 24 in a row? For “fetch the newest state” one is enough: `coalesce=True` makes one out of many. For “calculate the turnover of each hour” you need every single one, with **its** time. Plain cron does neither, it simply forgets. systemd with `Persistent=true` catches up once, `anacron` does so for daily jobs on computers that are not always on."],
      c: ["warn","APScheduler skips what is more than one second late, unless you set `misfire_grace_time`."], bad: ["memo"], o: {"mem":{"l":"Missed runs","c":["off from 5:00 to 6:10","grace time 2 hours","run at 6:10, once"],"hl":[2]}},
      f: [["memo","mem","bad","grace time 2 hours"]], note: "add_job(..., misfire_grace_time=7200, coalesce=True)", m: ["off from 5:00 to 6:10","grace time 2 hours","run at 6:10, once"] },
    { tag: "PROBLEM", n: "Overlapping", h: "The next run starts, the last one is still going.", 
      p: ["Every five minutes orders are fetched, which takes one minute. On the day before Christmas it takes seven. With cron, a second process starts at minute 5, and both fetch the same orders. Both are now slower, since they share the database, so at minute 10 there are three, then four. After an hour the server stands still. An overlap makes itself worse; that is why it is so dangerous.",
          "There are three ways out. **Skip**: if one is still running, the new one does not start. systemd does this by itself, Kubernetes with `Forbid`, APScheduler with `max_instances=1`, which is the default, and for cron `flock -n /tmp/fetch.lock` in front of the command. **Queue up**: it waits its turn, sensible if each run has work of its own. **Replace**: the old one is stopped. In addition always set a time limit for the run itself, because one that hangs for ever would otherwise block all that follow, silently."],
      c: ["key","Skip, queue up or replace. And a time limit, so that one hanging run does not block all others."], bad: ["job"], o: {"mem":{"l":"Overlapping","c":["5-minute interval, 7 minutes of work","flock -n","the next one skips"],"hl":[2]}},
      f: [["job","mem","bad","flock -n"]], note: "*/5 * * * * flock -n /tmp/fetch.lock timeout 600 /srv/bakery/fetch.sh", m: ["5-minute interval, 7 minutes of work","flock -n","the next one skips"] },
    { tag: "PROBLEM", n: "The clock changes", h: "What happens at half past two?", 
      p: ["On 29 March 2026 the clock in Berlin jumps from 2:00 to 3:00. A job at **2:30** has no 2:30 on that day. On 25 October 2:00 to 3:00 comes twice, so 2:30 comes **twice**. Depending on the scheduler the backup is missing once a year, or the invoices are sent twice. Some versions of cron correct this, others do not, and it hardly ever shows in a test, because nobody tests on this night.",
          "The simplest cure: do not put anything between 1:00 and 3:00 in local time. For jobs that nobody sees, like backups, let the server run on **UTC**, which has no clock changes. For jobs with people, such as the bread at 5:30, you must take the local zone, for otherwise it comes at 4:30 or 6:30 for half the year. So name the zone explicitly: `ZoneInfo(\"Europe/Berlin\")`, in systemd `OnCalendar=05:30 Europe/Berlin`. The first program shows both nights."],
      c: ["warn","2:30 is missing once a year and comes twice once a year. Schedule nothing between 1:00 and 3:00."], bad: ["clock"], o: {"mem":{"l":"The clock changes","c":["2:30 every day, Berlin","29 March: none","25 October: two"],"hl":[2]}},
      f: [["clock","mem","bad","29 March: none"]], note: "machines: UTC · people: ZoneInfo(\"Europe/Berlin\") · never: 2:30", m: ["2:30 every day, Berlin","29 March: none","25 October: two"] },
    { tag: "PROBLEM", n: "Two servers", h: "Why did every café get four mails?", 
      p: ["The program became a web application and starts the scheduler in it. The server runs with four worker processes, and each has its own scheduler: four mails. Later comes a second server, and it is eight. A scheduler inside the program does not know its twins. A shared job store does not help in APScheduler 3 either: it is not made for several schedulers at once.",
          "Two solutions. Take the scheduler **out**: one process of its own, or cron, which only calls the application or puts a message into a queue. That is nearly always the best. Or let all try and have one **win**: a table with a unique key on job and planned time. Each server tries `INSERT`, one succeeds and works, the others get a conflict and stop. The key is the **planned** time, 5:30:00, not the time now, because that differs by milliseconds from server to server."],
      c: ["warn","Four worker processes with a scheduler each make four runs."], bad: ["memo"], o: {"mem":{"l":"Two servers","c":["4 workers insert (\"bread\", 05:30)","one succeeds, three conflicts","one mail"],"hl":[2]}},
      f: [["memo","mem","bad","one succeeds, three conflicts"]], note: "INSERT INTO runs (job, slot) VALUES ('bread', '2026-03-20T05:30') ON CONFLICT DO NOTHING", m: ["4 workers insert (\"bread\", 05:30)","one succeeds, three conflicts","one mail"] },
    { tag: "CONCEPT", n: "A run knows its time", h: "Which day does this report belong to?", 
      p: ["A report for yesterday starts at 0:05 and calculates `date.today() - timedelta(1)`. If it is started again at noon two days later, because it had failed, it calculates the wrong day, and nobody notices. So the job should not ask for the time, it should be **told**: `report(day)`. The scheduler passes the planned time. Then a run at any moment gives the same result, and can be repeated for each day.",
          "That gives you two things for free. **Catching up** is a loop over the missing days: compare the planned times with the table of finished runs and do the rest. And **testing** is easy, since the time is just an argument. If the job also replaces its results instead of adding to them, any repetition is harmless. Tools for data pipelines such as Airflow or Dagster are built around exactly this idea; the module on data goes into them."],
      c: ["key","The planned time is an argument, not `today()`. Then a run can be repeated and caught up."], on: ["job"], o: {"mem":{"l":"A run knows its time","c":["report(today - 1), started two days late","wrong day","report(day=2026-03-20): always right"],"hl":[2]}},
      f: [["job","mem","good","wrong day"]], note: "for slot in planned - finished: report(slot)", m: ["report(today - 1), started two days late","wrong day","report(day=2026-03-20): always right"] },
    { tag: "CONCEPT", n: "Testing and watching", h: "How do I test something that runs at night?", 
      p: ["Do not test the scheduler, others have done that. Test **your** three parts. The job as a normal function with a time as its argument. The rule: calculate the next five times and look at them, `systemd-analyze calendar --iterations=5 \"Mon..Fri 05:30\"` or `trigger.get_next_fire_time(None, now)` in APScheduler. And your own logic with a **clock** that you pass in: a test then moves the time forward by a day in no time, without `sleep`.",
          "In operation three numbers are interesting. When did it run **successfully** the last time? If that is longer ago than the interval plus some tolerance, raise the alarm; this also finds the job that never starts. How long does it take? If it grows from 1 to 4 minutes over months, the overlap is foreseeable. And how late did it start? The first number is the most important: a time stamp in a table that a monitor compares, or a ping after success to a service such as healthchecks.io."],
      c: ["key","Watch the age of the last success. That also finds the job that never started."], on: ["memo"], o: {"mem":{"l":"Testing and watching","c":["last success 26 hours ago","allowed: 25 hours","alarm"],"hl":[2]}},
      f: [["memo","mem","good","allowed: 25 hours"]], note: "alarm = now - last_success > interval + tolerance", m: ["last success 26 hours ago","allowed: 25 hours","alarm"] },
    { tag: "RECAP", n: "Bread at 5:30", h: "What do we keep?", 
      p: ["The list now goes out with a systemd timer: `OnCalendar=Mon..Fri 05:30 Europe/Berlin`, `Persistent=true`. The job gets its day as an argument and notes each café in a table, so a second start does no harm. If the server was off, the list comes at 6:10 instead of not at all. A monitor waits for the sign of life until 5:45. Since then it has been missing once, and the baker knew before the first café called.",
          "In an interview “How would you run a job every night?” is often followed by “and if you have three servers?”. Take the simplest scheduler that is there: systemd or cron on a server, a CronJob in the cluster, APScheduler only if the program itself must know the plan. Then answer the five questions: restart, missed, overlap, clock change, several servers. Whoever sets a schedule without these answers has only postponed the decision to the night."],
      c: ["key","Take the scheduler that is already there, and answer the five questions before the first night."], on: ["sched"], o: {"mem":{"l":"Bread at 5:30","c":["timer + slot table + sign of life","5:30 or a little later","exactly once per café"],"hl":[2]}},
      f: [["sched","mem","good","5:30 or a little later"]], note: "restart · missed · overlap · clock change · several servers", m: ["timer + slot table + sign of life","5:30 or a little later","exactly once per café"],
      table: [["Question","Answer"],["a server with Linux","systemd timer, `Persistent=true`"],["only cron there","complete paths, `flock -n`, log file"],["a cluster","`CronJob` with `Forbid` and `timeZone`"],["users set the times","APScheduler with a job store, in one process"],["missed","`misfire_grace_time` and `coalesce`, or `Persistent`"],["clock change","UTC for machines, a named zone for people, never 2:30"],["several servers","unique key on (job, planned time)"],["never started","alarm on the age of the last success"]] },
  ],
  code: { title: 'PYTHON', name: "mini_cron.py", src: `from datetime import datetime, timedelta, timezone
from zoneinfo import ZoneInfo

BERLIN = ZoneInfo("Europe/Berlin")

def field(text, low, high):                              # "*/20" -> {0, 20, 40}, "1-5" -> {1, 2, 3, 4, 5}
    allowed = set()
    for part in text.split(","):
        part, _, step = part.partition("/")
        first, _, last = part.partition("-")
        if part == "*":
            first, last = low, high
        allowed.update(range(int(first), int(last or (high if step else first)) + 1, int(step or 1)))
    return allowed

def rule(line):
    minute, hour, day, month, weekday = line.split()
    minutes, hours, days, months = field(minute, 0, 59), field(hour, 0, 23), field(day, 1, 31), field(month, 1, 12)
    weekdays = {d % 7 for d in field(weekday, 0, 7)}     # 0 and 7 are Sunday
    def fits(t):
        on_day, on_weekday = t.day in days, t.isoweekday() % 7 in weekdays
        both = day != "*" and weekday != "*"
        right_day = (on_day or on_weekday) if both else (on_day and on_weekday)   # the famous OR
        return right_day and t.month in months and t.hour in hours and t.minute in minutes
    return fits

def runs(line, start, zone, count):                      # goes through real minutes (UTC), looks at the wall clock
    fits, t = rule(line), start.replace(tzinfo=zone).astimezone(timezone.utc)
    while count:
        local = t.astimezone(zone)
        if fits(local):
            yield local
            count -= 1
        t += timedelta(minutes=1)

def show(line, start, count=4, zone=BERLIN):
    print(f"{line:<15}", ", ".join(f"{t:%a %d.%m. %H:%M}" for t in runs(line, start, zone, count)))

print("*/45:", sorted(field("*/45", 0, 59)), " 9-17/4:", sorted(field("9-17/4", 0, 23)))
show("30 5 * * 1-5", datetime(2026, 3, 19, 12))
show("*/45 * * * *", datetime(2026, 3, 19, 12))
show("0 9 13 * 5", datetime(2026, 4, 9))                 # not only Friday the 13th
print("the clock jumps forward on 29 March, back on 25 October")
show("30 2 * * *", datetime(2026, 3, 28), 3)
show("30 2 * * *", datetime(2026, 10, 24), 4)
show("30 2 * * *", datetime(2026, 10, 24), 3, timezone.utc)
print("bread at 5:30, in UTC:", [f"{t.astimezone(timezone.utc):%H:%M}" for t in runs("30 5 * * *", datetime(2026, 3, 28), BERLIN, 2)])`, out: `*/45: [0, 45]  9-17/4: [9, 13, 17]
30 5 * * 1-5    Fri 20.03. 05:30, Mon 23.03. 05:30, Tue 24.03. 05:30, Wed 25.03. 05:30
*/45 * * * *    Thu 19.03. 12:00, Thu 19.03. 12:45, Thu 19.03. 13:00, Thu 19.03. 13:45
0 9 13 * 5      Fri 10.04. 09:00, Mon 13.04. 09:00, Fri 17.04. 09:00, Fri 24.04. 09:00
the clock jumps forward on 29 March, back on 25 October
30 2 * * *      Sat 28.03. 02:30, Mon 30.03. 02:30, Tue 31.03. 02:30
30 2 * * *      Sat 24.10. 02:30, Sun 25.10. 02:30, Sun 25.10. 02:30, Mon 26.10. 02:30
30 2 * * *      Sat 24.10. 02:30, Sun 25.10. 02:30, Mon 26.10. 02:30
bread at 5:30, in UTC: ['04:30', '03:30']
` },
  codes: [{ title: 'PYTHON', name: "mini_scheduler.py", src: `import heapq
import sqlite3
from datetime import datetime, timedelta

class Clock:                                             # a clock that we move ourselves: no sleep in the test
    def __init__(self, now):
        self.now = now

class Scheduler:
    def __init__(self, clock, db, name="A"):
        self.clock, self.db, self.name, self.heap, self.log = clock, db, name, [], []
        db.execute("CREATE TABLE IF NOT EXISTS runs (job TEXT, slot TEXT, PRIMARY KEY (job, slot))")

    def add(self, job, first, every, grace=timedelta(seconds=1), coalesce=False):
        heapq.heappush(self.heap, (first, job, every, grace, coalesce))

    def claim(self, job, slot):                          # several schedulers: only one gets the slot
        with self.db:
            return self.db.execute("INSERT INTO runs VALUES (?, ?) ON CONFLICT DO NOTHING", (job, slot.isoformat())).rowcount == 1

    def tick(self):                                      # start everything that is due by now
        now = self.clock.now
        while self.heap[0][0] <= now:
            slot, job, every, grace, coalesce = heapq.heappop(self.heap)
            slots = [slot]
            while slots[-1] + every <= now:              # from the rule, not from now: no drift
                slots.append(slots[-1] + every)
            heapq.heappush(self.heap, (slots[-1] + every, job, every, grace, coalesce))
            for s in slots[-1:] if coalesce else slots:
                if now - s > grace:
                    self.log.append(f"{s:%H:%M} skipped")
                elif self.claim(job, s):
                    self.log.append(f"{s:%H:%M} run")
                else:
                    self.log.append(f"{s:%H:%M} taken")

def night(**options):                                    # every hour from 1:00; the server is off from 2:30 to 6:10
    clock = Clock(datetime(2026, 3, 20, 1))
    s = Scheduler(clock, sqlite3.connect(":memory:"))
    s.add("job", clock.now, timedelta(hours=1), **options)
    for hour, minute in ((1, 0), (2, 0), (6, 10), (7, 0)):
        clock.now = datetime(2026, 3, 20, hour, minute)
        s.tick()
    return s.log

print("default       ", night())
print("grace 1 day   ", night(grace=timedelta(days=1)))
print("grace+coalesce", night(grace=timedelta(days=1), coalesce=True))

clock, db = Clock(datetime(2026, 3, 20, 5, 30)), sqlite3.connect(":memory:")
workers = [Scheduler(clock, db, name) for name in "ABCD"]
for w in workers:
    w.add("bread", clock.now, timedelta(days=1))
    w.tick()
print("four workers  ", {w.name: w.log[0] for w in workers})

late = work = 2                                          # seconds of work per round
print("sleep(60) after the work: after 60 rounds", 60 * work, "seconds late; next += 60:", 0)`, out: `default        ['01:00 run', '02:00 run', '03:00 skipped', '04:00 skipped', '05:00 skipped', '06:00 skipped', '07:00 run']
grace 1 day    ['01:00 run', '02:00 run', '03:00 run', '04:00 run', '05:00 run', '06:00 run', '07:00 run']
grace+coalesce ['01:00 run', '02:00 run', '06:00 run', '07:00 run']
four workers   {'A': '05:30 run', 'B': '05:30 taken', 'C': '05:30 taken', 'D': '05:30 taken'}
sleep(60) after the work: after 60 rounds 120 seconds late; next += 60: 0
` }, { title: 'PYTHON', name: "bakery_plan.py", norun: true, src: `# /etc/systemd/system/bakery.service        what
#   [Service]
#   Type=oneshot
#   User=bakery
#   WorkingDirectory=/srv/bakery
#   EnvironmentFile=/etc/bakery.env
#   ExecStart=/srv/bakery/.venv/bin/python send.py
#   TimeoutStartSec=10min
#
# /etc/systemd/system/bakery.timer          when
#   [Timer]
#   OnCalendar=Mon..Fri 05:30 Europe/Berlin
#   Persistent=true
#   [Install]
#   WantedBy=timers.target
#
# systemctl enable --now bakery.timer;  systemctl list-timers;  journalctl -u bakery

# The same inside a program, with APScheduler 3.11:
import logging

from apscheduler.events import EVENT_JOB_ERROR, EVENT_JOB_MISSED
from apscheduler.jobstores.sqlalchemy import SQLAlchemyJobStore
from apscheduler.schedulers.blocking import BlockingScheduler

from bakery.jobs import send_list                        # must be importable: only its name is stored

scheduler = BlockingScheduler(
    timezone="Europe/Berlin",
    jobstores={"default": SQLAlchemyJobStore(url="sqlite:///jobs.db")},
    job_defaults={"misfire_grace_time": 2 * 3600, "coalesce": True, "max_instances": 1},
)
scheduler.add_job(send_list, "cron", day_of_week="mon-fri", hour=5, minute=30, id="bread", replace_existing=True)
scheduler.add_listener(lambda event: logging.error("job %s failed or was missed", event.job_id), EVENT_JOB_ERROR | EVENT_JOB_MISSED)

if __name__ == "__main__":
    scheduler.start()                                    # blocks; in ONE process, not in every web worker` }],
  quiz: [["When does `0 9 13 * 5` run?",["Only on a Friday the 13th","On every 13th and on every Friday at 9:00","On 13 May at 9:00"],1,"If both day fields are set, one of them is enough."],["A web application with four worker processes starts APScheduler in each. What happens at 5:30?",["The job runs once","The job runs four times","APScheduler distributes it"],1,"Take the scheduler out, or let a unique key on job and planned time decide."],["The server was off at 5:30. Which one catches up by itself?",["Plain cron","A systemd timer with `Persistent=true`","`while True` with `sleep`"],1,"It keeps the time of the last run on disk."]],
  cheat: ["cron: minute hour day month weekday; both days set = OR.","cron knows no PATH, no variables, no folder: write complete paths.","systemd: `OnCalendar=Mon..Fri 05:30`, `Persistent=true`, `journalctl -u`.","APScheduler 3: `add_job(f, \"cron\", hour=5, id=\"x\", replace_existing=True)`.","`misfire_grace_time` (default 1 s), `coalesce`, `max_instances=1`.","Overlap: skip (`flock -n`, `Forbid`), and a time limit for each run.","Nothing between 1:00 and 3:00; machines UTC, people a named zone.","Several servers: `INSERT (job, slot) ON CONFLICT DO NOTHING`; pass the slot."],
}),
/* == end scheduling-python == */
/* == ssh-fabric-ansible == */
'ssh-fabric-ansible': lesson({
  min: 34,
  learn: ["Know what happens when an SSH connection is made","Run commands on other machines and notice when they fail","Check the identity of a machine instead of trusting everyone","Quote remote commands so that a file name is no command","Move from single commands to described states","Write your own module for Ansible in Python"],
  met: ["Input", "Operation", "Result"],
  boxes: [["you","Your computer","user","script, keys"],["ssh","SSH","lock","keys, channels"],["host","Machines","server","five stations"],["state","State","layers","playbook, modules"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "Five roofs, five computers", h: "“Can you quickly change the interval everywhere?”", 
      p: ["A town has weather stations on the roofs of five schools. In each there is a small Linux computer that measures the temperature every ten minutes. Now it should be every five. You connect to the first with `ssh pi1`, change a line in `station.conf`, restart the service. Then the second. At the third the phone rings. A week later you see that `pi4` still sends every ten minutes, and `pi3` nothing at all because of a typing error.",
          "With five machines work by hand is slow, with fifty it is impossible, and with both nobody knows afterwards what really is on which machine. Python offers three levels. **Paramiko** speaks SSH, **Fabric** makes single commands on many machines comfortable, **Ansible** describes a wanted state and brings about whatever is missing. We go through these levels with the same task, and look at what goes wrong on each."],
      c: ["key","Commands by hand do not grow with the number of machines, and nobody knows the state afterwards."], on: ["you"], o: {"mem":{"l":"Five roofs, five computers","c":["ssh pi1, edit, restart, ×5","one forgotten, one typing error","five different stations"],"hl":[2]}},
      f: [["you","mem","good","one forgotten, one typing error"]], note: "interval=600 → interval=300, on pi1 … pi5", m: ["ssh pi1, edit, restart, ×5","one forgotten, one typing error","five different stations"] },
    { tag: "THEORY", n: "What SSH does", h: "What happens before the first command?", 
      p: ["First both sides agree on keys for the encryption. Then the **server proves who it is**: it has a pair of keys, the *host key*, and signs with it. Your computer compares it with the entry in `~/.ssh/known_hosts`. Only then do **you prove who you are**, with a key of your own: the public part stands on the server in `authorized_keys`, the private part never leaves your computer. A password would work too, but it can be guessed and must be typed.",
          "Inside this one connection there can be several **channels** at once. One runs a command (`exec`), one transfers files (`sftp`), one passes on a port, for example to a database that only the server can reach. This matters for speed: setting up a connection costs perhaps 0.3 seconds, another channel nearly nothing. So a program that runs 20 commands should open one connection and use it 20 times."],
      c: ["key","First the server proves itself with its host key, then you with your key. Then many channels in one connection."], on: ["ssh"], o: {"mem":{"l":"What SSH does","c":["host key ✓","your key ✓","channels: exec, sftp, port"],"hl":[2]}},
      f: [["ssh","mem","good","your key ✓"]], note: "known_hosts: who is the server? · authorized_keys: who may come in?", m: ["host key ✓","your key ✓","channels: exec, sftp, port"] },
    { tag: "CONCEPT", n: "OpenSSH is enough", h: "Do I need a library at all?", 
      p: ["For many jobs the program `ssh` is enough, called with `subprocess.run([\"ssh\", \"pi1\", \"systemctl is-active station\"], …)`. It is on Linux, macOS and Windows, knows your keys, your agent and your file `~/.ssh/config`. There you write once how a machine is reached: `Host pi1`, `HostName 10.0.0.11`, `User station`, `ProxyJump gate`, and afterwards everybody just says `pi1`: `ssh`, `scp`, `rsync`, git, and Ansible too.",
          "In a script add `-o BatchMode=yes`: then ssh never asks for a password and fails instead of waiting for ever. And `-o ConnectTimeout=5`, as a machine that is switched off otherwise costs you two minutes. The exit code is that of the remote command, and **255** means that the connection itself failed. A library pays off when you want to do more: react to output while it is still coming, many files, several channels, or no `ssh` program around."],
      c: ["key","`ssh` with BatchMode and ConnectTimeout goes a long way. Exit code 255 means: the connection failed."], on: ["ssh"], o: {"mem":{"l":"OpenSSH is enough","c":["subprocess.run([\"ssh\", \"-o\", \"BatchMode=yes\", \"pi1\", cmd])","~/.ssh/config","exit code of cmd, or 255"],"hl":[2]}},
      f: [["ssh","mem","good","~/.ssh/config"]], note: "Host pi1 · HostName 10.0.0.11 · ProxyJump gate", m: ["subprocess.run([\"ssh\", \"-o\", \"BatchMode=yes\", \"pi1\", cmd])","~/.ssh/config","exit code of cmd, or 255"] },
    { tag: "CONCEPT", n: "Paramiko", h: "How does Python speak SSH itself?", 
      p: ["**Paramiko** is SSH written in Python. `client = SSHClient(); client.load_system_host_keys(); client.connect(\"10.0.0.11\", username=\"station\", timeout=5)`. Then `stdin, stdout, stderr = client.exec_command(\"uptime\")`. These are three objects similar to files. The call comes back **at once**, while the command is still running. An error over there raises no exception here. Only `stdout.channel.recv_exit_status()` waits for the end and gives the exit code.",
          "A trap: if you ask for the exit code first and the command prints a lot, both sides wait for each other. The buffer is full, the command cannot write on, and you do not read. So read first, then ask for the code. If a lot comes on both outputs, combine them with `get_pty=True` or `set_combine_stderr`. Paramiko does not read your `~/.ssh/config` by itself. It is a building block, and most people use it through Fabric. For asyncio there is the package AsyncSSH."],
      c: ["warn","`exec_command` raises no exception when the command fails. And read the output before `recv_exit_status()`."], on: ["ssh"], o: {"mem":{"l":"Paramiko","c":["exec_command(\"uptime\")","returns at once","stdout.read(), then recv_exit_status()"],"hl":[2]}},
      f: [["ssh","mem","good","returns at once"]], note: "out = stdout.read().decode(); code = stdout.channel.recv_exit_status()", m: ["exec_command(\"uptime\")","returns at once","stdout.read(), then recv_exit_status()"] },
    { tag: "PROBLEM", n: "Who is there?", h: "“I just switched off the check.”", 
      p: ["The first connection from a new server fails: `SSHException: Server '10.0.0.11' not found in known_hosts`. On the internet the first answer says `client.set_missing_host_key_policy(AutoAddPolicy())`, and it works. With this you have said: I believe **anybody** who answers at this address. Somebody who redirects the connection gets your commands, your files, and with `sudo` your password. The default of Paramiko, `RejectPolicy`, is right. Fabric is more generous here and accepts unknown keys, so configure it.",
          "The right way: put the host keys into `known_hosts` **beforehand**, from a source you trust. That may be `ssh-keyscan` within the closed network when the machine is set up, the console of the cloud provider, or a file in the repository of the infrastructure. With many machines you sign host keys with a certificate of your own, and then one line `@cert-authority` is enough. If a **known** key suddenly changes, every tool stops. Ask why, before you delete the line."],
      c: ["warn","`AutoAddPolicy` trusts everyone who answers. Distribute the host keys beforehand."], bad: ["host"], o: {"mem":{"l":"Who is there?","c":["unknown key","RejectPolicy: stop","AutoAddPolicy: “welcome”"],"hl":[2]}},
      f: [["host","mem","bad","RejectPolicy: stop"]], note: "ssh-keyscan pi1 >> known_hosts   # once, in the closed network, and compared", m: ["unknown key","RejectPolicy: stop","AutoAddPolicy: “welcome”"] },
    { tag: "PROBLEM", n: "A strange shell", h: "Why does cd have no effect?", 
      p: ["`exec_command(\"cd /srv/station\")`, then `exec_command(\"ls\")`, and you see the home folder. Each command gets a **new shell**, and what the last one set is forgotten: folder, variables, activated environments. So write it as one: `cd /srv/station && ls`. This shell is not a login shell either, so `PATH` is shorter than when you sit there. You know this from cron. Take complete paths.",
          "And your text is **read by a shell over there**, no matter how carefully you built a list here. `f\"rm {name}\"` with the name `old data.txt` deletes two files, and with `x; reboot` it restarts the station. `subprocess.run([\"ssh\", host, \"rm\", name])` does not help, because ssh joins the parts with blanks again. The cure is `shlex.quote(name)`, or `shlex.join([\"rm\", \"--\", name])` for the whole command. The second program shows what arrives."],
      c: ["warn","Over there a shell always reads your text. Build it with `shlex.join`, never with an f-string alone."], bad: ["host"], o: {"mem":{"l":"A strange shell","c":["rm old data.txt","shell: two files","rm -- 'old data.txt'"],"hl":[2]}},
      f: [["host","mem","bad","shell: two files"]], note: "command = f\"cd {quote(folder)} && {shlex.join(args)}\"", m: ["rm old data.txt","shell: two files","rm -- 'old data.txt'"] },
    { tag: "CONCEPT", n: "Fabric", h: "How does it become pleasant?", 
      p: ["**Fabric** puts a friendly surface on Paramiko. `c = Connection(\"pi1\")` reads `~/.ssh/config`. `r = c.run(\"uptime\", hide=True)` waits, and gives `r.stdout`, `r.exited`, `r.ok`. If the command fails, `UnexpectedExit` is raised, so the default is right here. With `warn=True` you get the result instead and decide yourself. `c.put(\"station.conf\", \"/tmp/\")` copies there, `c.get` back, `c.sudo(\"systemctl restart station\")` runs as root.",
          "With `@task` in a `fabfile.py` you make commands of your own: `fab -H pi1,pi2 restart`. Fabric is good for things that you **do**: restart, fetch logs, a small deployment, a look at all machines. `with c.cd(\"/srv/station\"):` puts the `cd` in front of each command, which solves the problem of the last step. In old articles you see `from fabric.api import run, env`. That is Fabric 1, which has a completely different interface and only ran on Python 2."],
      c: ["key","Fabric raises an exception on failure, reads your ssh config, and is made for things that you do."], on: ["ssh"], o: {"mem":{"l":"Fabric","c":["Connection(\"pi1\").run(\"uptime\", hide=True)","r.ok, r.stdout, r.exited","failure: UnexpectedExit"],"hl":[2]}},
      f: [["ssh","mem","good","r.ok, r.stdout, r.exited"]], note: "with Connection(\"pi1\") as c: c.put(\"station.conf\", \"/tmp/\"); c.sudo(\"systemctl restart station\")", m: ["Connection(\"pi1\").run(\"uptime\", hide=True)","r.ok, r.stdout, r.exited","failure: UnexpectedExit"] },
    { tag: "CONCEPT", n: "Transferring files", h: "How does the new file get there in one piece?", 
      p: ["SFTP is a channel of its own for files: `sftp = client.open_sftp(); sftp.put(\"station.conf\", \"/etc/station.conf\")`. If the connection breaks after half of it, half a file lies on the roof, and the service reads it at the next start. You know the cure from the automation scripts: write under a temporary name in the same folder, then rename. In SFTP this is `sftp.posix_rename(tmp, target)`, because the ordinary `rename` refuses to replace an existing file.",
          "**Check** before you replace. Many programs can test a configuration without using it: `nginx -t -c file`, `visudo -cf file`, `sshd -t -f file`. The latter two are important, since with a broken one you lock yourself out, and the roof is far away. Keep the old file as `station.conf.bak`. Transfer many files with `rsync -a --delete`, which sends only the differences. And rights: `put` creates files with the default rights, so a file with a password first needs `chmod 600`, then the content."],
      c: ["key","Temporary name, test over there, keep the old one, then rename. Above all with sshd and sudo."], on: ["host"], o: {"mem":{"l":"Transferring files","c":["station.conf.new","station --check station.conf.new ✓","posix_rename → station.conf"],"hl":[2]}},
      f: [["host","mem","good","station --check station.conf.new ✓"]], note: "sftp.put(local, tmp); run(f\"station --check {tmp}\"); sftp.posix_rename(tmp, target)", m: ["station.conf.new","station --check station.conf.new ✓","posix_rename → station.conf"] },
    { tag: "CONCEPT", n: "Many machines", h: "All five at once?", 
      p: ["One after the other takes 5 × 4 seconds, and with 200 machines a quarter of an hour. SSH is waiting for the network, so threads help: `ThreadPoolExecutor(max_workers=10)` with one connection for each machine, or `ThreadingGroup(\"pi1\", …, \"pi5\").run(\"uptime\")` in Fabric. Something will fail, always. So collect results and errors **for each machine**, do not stop at the first one, and report at the end: 4 done, 1 not reachable.",
          "“All at once” is dangerous for changes, though. A mistake in the configuration then puts out all five stations in two seconds. So go **in steps**: first one machine, check whether it really measures, then the rest in groups. If the check fails, stop, and four stations keep running with the old file. This is called a *rolling update* with a *canary*, and Ansible has it as `serial`. The check has to test the effect, “is a new value arriving?”, not only “is the process running?”."],
      c: ["warn","Reading: all at once. Changing: first one, check, then the others in groups."], on: ["host"], o: {"mem":{"l":"Many machines","c":["pi1: new, check ✓","pi2, pi3","pi4, pi5; on error: stop"],"hl":[2]}},
      f: [["host","mem","good","pi2, pi3"]], note: "for group in batches(hosts, 2): apply(group); if not all(map(healthy, group)): break", m: ["pi1: new, check ✓","pi2, pi3","pi4, pi5; on error: stop"] },
    { tag: "PROBLEM", n: "From doing to being", h: "What is the state of pi4?", 
      p: ["Your Fabric script appends `interval=300` to the file. You run it again because `pi3` was off, and now the line stands there twice on the other four. So you add an `if`. Then one for the service, that need not restart if nothing has changed. Then one for the rights. After a month there are 200 lines of `if`, and every machine that was off on one of these days is different. This slow falling apart is called **drift**.",
          "The way out is another question. Not “what shall I **do**?” but “how shall it **be**?” The line `interval=300` is there, once. The service is running. The file belongs to `station`. A tool compares this with the machine and does only the difference. A second run does nothing. Then the state is not in your head and not in a list of commands, but in a file in Git, and a look at it says how all five machines are. This is what Ansible, Puppet and Salt do."],
      c: ["key","Do not describe steps, describe the state. The tool does the difference, and nothing the second time."], bad: ["state"], o: {"mem":{"l":"From doing to being","c":["append line, twice","drift","“the line is there once”"],"hl":[2]}},
      f: [["state","mem","bad","drift"]], note: "changed = ensure_line(file, key=\"interval\", value=300)", m: ["append line, twice","drift","“the line is there once”"] },
    { tag: "CONCEPT", n: "Ansible", h: "What does a playbook look like?", 
      p: ["Three words. The **inventory** lists machines and groups. A **playbook** in YAML says which group gets which **tasks**. Each task calls a **module** with the wanted state: `ansible.builtin.copy: {src: station.conf, dest: /etc/station.conf}`, `ansible.builtin.service: {name: station, state: started}`. If a task has changed something, it can notify a **handler**, for example “restart station”, which runs once at the end and only if necessary.",
          "Nothing has to be installed on the machines but Python and SSH; Ansible is *agentless*. It packs each module into a small Python program, sends it over, runs it there, and gets JSON back. The command `ansible-playbook -i stations.ini station.yml --check --diff` shows what **would** change, line by line. At the end there is a line for each machine: `pi1: ok=5 changed=2 unreachable=0 failed=0`. If the second run says `changed=0`, your playbook is right. The first program builds this in small."],
      c: ["key","Inventory: where. Playbook: what state. Module: small Python program that runs over there."], on: ["state"], o: {"mem":{"l":"Ansible","c":["inventory + playbook","module sent over SSH, JSON back","ok=5 changed=2 failed=0"],"hl":[2]}},
      f: [["state","mem","good","module sent over SSH, JSON back"]], note: "ansible-playbook -i stations.ini station.yml --check --diff", m: ["inventory + playbook","module sent over SSH, JSON back","ok=5 changed=2 failed=0"] },
    { tag: "CONCEPT", n: "Your own module", h: "What if there is no module for it?", 
      p: ["The quick way is `ansible.builtin.command: station --set interval=300`. But a command does not know whether it has changed something, so it reports `changed` each time and is skipped in `--check`. You can help with `changed_when` and `creates`. If you need it often, write a module: a Python file in the folder `library/`. `AnsibleModule(argument_spec={...}, supports_check_mode=True)` reads and checks the arguments.",
          "The rest is always the same scheme. Read the current state. Compare it with the wanted one. If it is equal: `module.exit_json(changed=False)`. If not and `module.check_mode` is off: change it. Then `exit_json(changed=True, diff={\"before\": …, \"after\": …})`, and on an error `module.fail_json(msg=…)`. Keep the comparing in a pure function, so you can test it without Ansible. The module runs with the Python **of the target machine**, so avoid packages and very new syntax. Current versions want at least Python 3.9 there."],
      c: ["key","Read, compare, change only if needed, report `changed` honestly. That is the whole module."], on: ["state"], o: {"mem":{"l":"Your own module","c":["argument_spec","read → compare → change","exit_json(changed=True, diff=…)"],"hl":[2]}},
      f: [["state","mem","good","read → compare → change"]], note: "if changed and not module.check_mode: write(path, new)", m: ["argument_spec","read → compare → change","exit_json(changed=True, diff=…)"] },
    { tag: "CONCEPT", n: "Keys and rights", h: "What can the script do if it is stolen?", 
      p: ["A key that works on all machines and has root rights is the most valuable file in the company. So give the script a user of its own with a key of its own, not yours. In `authorized_keys` you can restrict it: `from=\"10.0.0.5\"` allows only one address, `command=\"/usr/bin/station-report\"` only one command, whatever the caller wants. `sudo` can be limited to `systemctl restart station`. Keys of people have a passphrase, and the **agent** keeps them open.",
          "Secrets for the machines never lie openly in the repository. Ansible brings **Vault**: `ansible-vault encrypt secrets.yml` encrypts the file, and it is decrypted while running. With `no_log: true` a task does not print its values. In large companies nobody has permanent keys any more; a service issues SSH **certificates** which are valid for some hours. Then nothing is left lying around, and when somebody leaves, there is no list of 200 files to clean up."],
      c: ["warn","One key for everything, with root, is the most valuable file you have. Limit user, address and command."], on: ["you"], o: {"mem":{"l":"Keys and rights","c":["own user, own key","from=, command=, limited sudo","stolen: only one report"],"hl":[2]}},
      f: [["you","mem","good","from=, command=, limited sudo"]], note: "from=\"10.0.0.5\",command=\"/usr/bin/station-report\" ssh-ed25519 AAAA…", m: ["own user, own key","from=, command=, limited sudo","stolen: only one report"] },
    { tag: "RECAP", n: "Every five minutes", h: "What do we keep?", 
      p: ["The interval now stands in one file in Git. `ansible-playbook station.yml --check --diff` shows five changes of one line each. With `serial: 1` for the first and then two at a time the change goes onto the roofs, and after each group a task checks whether values arrive. `pi3` was off. It is reported as `unreachable`, and tomorrow's run brings it in line, without an `if` and without anybody remembering it.",
          "In an interview the question is often “How do you bring a change to 50 servers?”. Do not begin with the tool. Say: the state in Git, a dry run with a diff, first one machine, a check of the effect, then groups, and a report for each machine. Then say as well when you would **not** do this: if the servers are containers or come from an image, you do not change them, you build a new image and replace them. A machine that is never changed cannot drift."],
      c: ["key","Look at something: ssh or Fabric. Keep a state: Ansible. Best of all: replace instead of change."], on: ["state"], o: {"mem":{"l":"Every five minutes","c":["state in Git → --check → 1 → 2 → 2","pi3 unreachable","tomorrow it is brought in line"],"hl":[2]}},
      f: [["state","mem","good","pi3 unreachable"]], note: "50 servers: diff, canary, check, groups, report", m: ["state in Git → --check → 1 → 2 → 2","pi3 unreachable","tomorrow it is brought in line"],
      table: [["You want","Take"],["one command on one machine","`ssh` with BatchMode, through `subprocess`"],["SSH inside a program","Paramiko, with asyncio: AsyncSSH"],["actions on some machines","Fabric, `ThreadingGroup`"],["to keep a state on many","Ansible, `--check --diff`, `serial`"],["something Ansible cannot do","your own module with `AnsibleModule`"],["to pass on a file name","`shlex.join`"],["an unknown host key","check it, never `AutoAddPolicy`"],["servers without drift","new image instead of changes"]] },
  ],
  code: { title: 'PYTHON', name: "mini_ansible.py", src: `class Unreachable(Exception):
    pass

class Host:                                              # takes the place of a machine behind SSH
    def __init__(self, name, files, on=True):
        self.name, self.files, self.on, self.restarts = name, files, on, 0

    def read(self, path):
        if not self.on:
            raise Unreachable
        return self.files.get(path, "")

def set_option(text, key, value):                        # pure: text in, text out, so it is easy to test
    wanted, result, found = f"{key}={value}", [], False
    for line in text.splitlines():
        if line.split("=")[0].strip() == key:
            if not found:
                result.append(wanted)
            found = True                                 # a second line with the same key disappears
        else:
            result.append(line)
    return "\\n".join(result if found else [*result, wanted]) + "\\n"

def option(host, check, path, key, value):               # a "module": read, compare, change if necessary, report
    before = host.read(path)
    after = set_option(before, key, value)
    if after != before and not check:
        host.files[path] = after
    diff = [f"- {x}" for x in before.splitlines() if x not in after.splitlines()]
    return after != before, diff + [f"+ {x}" for x in after.splitlines() if x not in before.splitlines()]

def play(hosts, tasks, healthy, check=False, serial=(1, 2)):
    todo, recap, step = list(hosts), {}, 0
    while todo:
        size = serial[min(step, len(serial) - 1)]
        group, todo, step = todo[:size], todo[size:], step + 1
        failed = False
        for host in group:
            n = dict(ok=0, changed=0, unreachable=0, failed=0)
            try:
                for module, args in tasks:
                    changed, diff = module(host, check, **args)
                    n["ok"] += 1
                    n["changed"] += changed
                    if check and diff:
                        print("  ", host.name, *diff)
                if n["changed"] and not check:
                    host.restarts += 1                   # the handler: once, and only after a change
                if not check and not healthy(host):
                    n["failed"], failed = 1, True
            except Unreachable:
                n["unreachable"] = 1
            recap[host.name] = n
        if failed:
            print("   stop: not touched", [h.name for h in todo])
            break
    for name, n in recap.items():
        print("  ", name, *(f"{k}={v}" for k, v in n.items()))

CONF = "/etc/station.conf"
fleet = [Host(f"pi{i}", {CONF: f"school={i}\\ninterval=600\\n"}, on=i != 3) for i in range(1, 6)]
fleet[3].files[CONF] += "interval=600\\n"                 # pi4 has the line twice: drift
measures = lambda host: "interval=0" not in host.files[CONF]
tasks = [(option, dict(path=CONF, key="interval", value=300)), (option, dict(path=CONF, key="unit", value="celsius"))]

print("--check");                play(fleet, tasks, measures, check=True)
print("for real");               play(fleet, tasks, measures)
fleet[2].on = True
print("pi3 is back, run again"); play(fleet, tasks, measures)
print("restarts:", {h.name: h.restarts for h in fleet})
print("a mistake: interval=0");  play(fleet, [(option, dict(path=CONF, key="interval", value=0))], measures)`, out: `--check
   pi1 - interval=600 + interval=300
   pi1 + unit=celsius
   pi2 - interval=600 + interval=300
   pi2 + unit=celsius
   pi4 - interval=600 - interval=600 + interval=300
   pi4 + unit=celsius
   pi5 - interval=600 + interval=300
   pi5 + unit=celsius
   pi1 ok=2 changed=2 unreachable=0 failed=0
   pi2 ok=2 changed=2 unreachable=0 failed=0
   pi3 ok=0 changed=0 unreachable=1 failed=0
   pi4 ok=2 changed=2 unreachable=0 failed=0
   pi5 ok=2 changed=2 unreachable=0 failed=0
for real
   pi1 ok=2 changed=2 unreachable=0 failed=0
   pi2 ok=2 changed=2 unreachable=0 failed=0
   pi3 ok=0 changed=0 unreachable=1 failed=0
   pi4 ok=2 changed=2 unreachable=0 failed=0
   pi5 ok=2 changed=2 unreachable=0 failed=0
pi3 is back, run again
   pi1 ok=2 changed=0 unreachable=0 failed=0
   pi2 ok=2 changed=0 unreachable=0 failed=0
   pi3 ok=2 changed=2 unreachable=0 failed=0
   pi4 ok=2 changed=0 unreachable=0 failed=0
   pi5 ok=2 changed=0 unreachable=0 failed=0
restarts: {'pi1': 1, 'pi2': 1, 'pi3': 1, 'pi4': 1, 'pi5': 1}
a mistake: interval=0
   stop: not touched ['pi2', 'pi3', 'pi4', 'pi5']
   pi1 ok=1 changed=1 unreachable=0 failed=1
` },
  codes: [{ title: 'PYTHON', name: "remote_text.py", src: `import base64
import hashlib
import shlex

# 1. What arrives on the other side? ssh joins its arguments with blanks, then a shell reads the text.
def arrives(ssh_arguments):
    return shlex.split(" ".join(ssh_arguments))          # how the shell there splits the text

name = "old data.txt"
print("list only :", arrives(["rm", name]))
print("quoted    :", arrives([shlex.join(["rm", "--", name])]))
evil = "x; reboot"
print("f-string  :", f"rm {evil}", "   <- two commands")
print("quoted    :", shlex.join(["rm", "--", evil]))

def ssh(host, *args, folder=None):                       # an argument list for subprocess.run
    command = shlex.join(args)
    if folder:
        command = f"cd {shlex.quote(folder)} && {command}"   # every command starts in a new shell
    return ["ssh", "-o", "BatchMode=yes", "-o", "ConnectTimeout=5", host, command]

print(ssh("pi1", "ls", "-l", name, folder="/srv/weather station")[-2:])

# 2. Who is there? The decision that a client makes about the host key.
def fingerprint(key):                                    # like ssh-keygen -l prints it
    return "SHA256:" + base64.b64encode(hashlib.sha256(key).digest()).decode().rstrip("=")

def check_host(known, host, key, policy="reject"):
    if host in known:
        return "ok" if known[host] == key else "STOP: the key has changed"
    if policy == "auto-add":
        known[host] = key
        return "accepted without a check"
    return "refused: unknown, " + fingerprint(key)[:18] + "…"

known = {"pi1": b"key of pi1"}
print("pi1            ", check_host(known, "pi1", b"key of pi1"))
print("pi2            ", check_host(known, "pi2", b"key of pi2"))
print("pi2, attacker  ", check_host(known, "pi2", b"attacker", policy="auto-add"))
print("the real pi2   ", check_host(known, "pi2", b"key of pi2", policy="auto-add"))`, out: `list only : ['rm', 'old', 'data.txt']
quoted    : ['rm', '--', 'old data.txt']
f-string  : rm x; reboot    <- two commands
quoted    : rm -- 'x; reboot'
['pi1', "cd '/srv/weather station' && ls -l 'old data.txt'"]
pi1             ok
pi2             refused: unknown, SHA256:lkiObyAijJL…
pi2, attacker   accepted without a check
the real pi2    STOP: the key has changed
` }, { title: 'PYTHON', name: "stations.py", norun: true, src: `import shlex
from concurrent.futures import ThreadPoolExecutor

import paramiko
from fabric import Connection, task

# Level 1: Paramiko
def run(host, args):
    with paramiko.SSHClient() as client:
        client.load_system_host_keys()                   # unknown keys are refused (RejectPolicy is the default)
        client.connect(host, username="station", timeout=5)
        _, stdout, stderr = client.exec_command(shlex.join(args), timeout=30)
        out, err = stdout.read().decode(), stderr.read().decode()   # read first …
        code = stdout.channel.recv_exit_status()                    # … then ask for the code
        if code:
            raise RuntimeError(f"{host}: exit code {code}: {err.strip()}")
        return out

def on_all(hosts, args):                                 # reading: all at once, errors for each machine
    with ThreadPoolExecutor(max_workers=10) as pool:
        futures = {host: pool.submit(run, host, args) for host in hosts}
    return {host: f.exception() or f.result() for host, f in futures.items()}

# Level 2: Fabric, in a fabfile.py:   fab -H pi1,pi2 new-config
@task
def new_config(c: Connection):
    c.put("station.conf", "/tmp/station.conf")
    c.run("station --check /tmp/station.conf")           # raises UnexpectedExit if it fails
    c.sudo("install -o station -m 640 /tmp/station.conf /etc/station.conf")
    c.sudo("systemctl restart station")
    if c.run("systemctl is-active station", warn=True, hide=True).failed:
        print(c.host, "is not running")` }, { title: 'PYTHON', name: "station_option.py", norun: true, src: `#!/usr/bin/python
# library/station_option.py: a module of your own. In the playbook station.yml:
#
#   - hosts: stations
#     become: true
#     serial: [1, 2]
#     tasks:
#       - name: Measure every five minutes
#         station_option: {path: /etc/station.conf, key: interval, value: "300"}
#         notify: restart station
#     handlers:
#       - name: restart station
#         ansible.builtin.service: {name: station, state: restarted}
#
# ansible-playbook -i stations.ini station.yml --check --diff
import os

from ansible.module_utils.basic import AnsibleModule

def set_option(text, key, value):
    lines = [x for x in text.splitlines() if x.split("=")[0].strip() != key]
    return "\\n".join([*lines, f"{key}={value}"]) + "\\n"

def main():
    module = AnsibleModule(
        argument_spec=dict(path=dict(type="path", required=True), key=dict(type="str", required=True, no_log=False), value=dict(type="str", required=True)),
        supports_check_mode=True,
    )
    p = module.params
    try:
        with open(p["path"]) as f:
            before = f.read()
    except OSError as e:
        module.fail_json(msg=f"cannot read {p['path']}: {e}")
    after = set_option(before, p["key"], p["value"])
    if after != before and not module.check_mode:
        tmp = os.path.join(module.tmpdir, "station.conf")
        with open(tmp, "w") as f:
            f.write(after)
        module.atomic_move(tmp, p["path"])
    module.exit_json(changed=after != before, diff=dict(before=before, after=after))

if __name__ == "__main__":
    main()` }],
  quiz: [["Paramiko's `exec_command` runs a command that fails over there. What happens in Python?",["An exception is raised","Nothing by itself: you must ask for the exit status","The connection is closed"],1,"`stdout.channel.recv_exit_status()` gives the code. Fabric raises an exception by itself."],["Why is `AutoAddPolicy` dangerous?",["It is slow","It accepts any machine that answers at the address","It deletes known_hosts"],1,"The host key is the only proof that you are talking to the right machine."],["How do you recognise that a playbook is idempotent?",["It ends without errors","The second run reports `changed=0`","It has handlers"],1,"If the wanted state is already there, nothing is changed."]],
  cheat: ["`ssh -o BatchMode=yes -o ConnectTimeout=5 host \"…\"`; code 255 = no connection.","`~/.ssh/config`: HostName, User, ProxyJump; used by nearly all tools.","Paramiko: `exec_command` → read, then `recv_exit_status()`.","Host key unknown: check it; never `AutoAddPolicy` in operation.","Each command = new shell; build text with `shlex.join`.","Fabric: `Connection(\"pi1\").run(cmd, hide=True, warn=True)` → `.ok .stdout`.","Ansible: inventory, playbook, module, handler; `--check --diff`, `serial`.","Own module: read, compare, change, `exit_json(changed=…)`."],
}),
/* == end ssh-fabric-ansible == */
/* == gui-textual == */
'gui-textual': lesson({
  min: 34,
  learn: ["Understand the event loop behind every interface","Build a small window with tkinter","Keep it responsive while work is going on","Separate the logic from the window and test it","Know what Qt and Textual do differently","Turn the program into a file for people without Python"],
  met: ["Input", "Operation", "Result"],
  boxes: [["loop","Event loop","gear","waits, calls"],["model","Model","db","the tea timer itself"],["view","Interface","grid","tkinter, Qt, Textual"],["ship","Delivery","box","PyInstaller, signature"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "A timer for tea", h: "“And where do I click?”", 
      p: ["Green tea needs two minutes, black tea four, peppermint seven. You have written a script: `python tea.py green` counts down and beeps. Your grandfather loves tea and would like to have it. He double-clicks the file, a black window flashes up and is gone. He asks where to click. For him a program is something with a window, a button and large numbers, and that is not a silly wish but the usual case.",
          "In Python there are three common ways. **tkinter** is part of Python and enough for small tools. **Qt**, with the package PySide6, is a large toolkit for programs that look like professional ones. **Textual** builds interfaces in the terminal, for people who work there anyway. All three have the same heart, the event loop. Whoever understands it knows why windows freeze. At the end the timer becomes one file that runs without Python."],
      c: ["key","Three toolkits, one principle: an event loop that calls your functions."], on: ["view"], o: {"mem":{"l":"A timer for tea","c":["python tea.py green","what grandfather sees: nothing","a window with a button"],"hl":[2]}},
      f: [["view","mem","good","what grandfather sees: nothing"]], note: "tkinter: included · PySide6: large programs · Textual: in the terminal", m: ["python tea.py green","what grandfather sees: nothing","a window with a button"] },
    { tag: "THEORY", n: "The event loop", h: "Who actually calls my function?", 
      p: ["A script runs from top to bottom and ends. A program with a window mostly **waits**. Its heart is a loop: take the next event from the queue, a click, a key, a timer, and call the function that was registered for it; then draw what has changed; then wait again. In tkinter this loop is called `root.mainloop()`, in Qt `app.exec()`, in Textual `app.run()`. After this line nothing happens until the window is closed.",
          "So you no longer write “do this, then that”, but “**if** this happens, do that”. The function is called a callback: `Button(root, text=\"Start\", command=start)`. Note: `command=start` without brackets. With `command=start()` you call it at once, while building the window, and pass on its result, `None`; the button then does nothing. And because there is only one loop, only **one** callback runs at a time. This makes things simple, and it is the cause of the most frequent trouble."],
      c: ["key","The loop belongs to the toolkit. You register functions, and one after the other is called."], on: ["loop"], o: {"mem":{"l":"The event loop","c":["click → queue","mainloop takes it","start() is called, then drawing"],"hl":[2]}},
      f: [["loop","mem","good","mainloop takes it"]], note: "Button(root, text=\"Start\", command=start)   # start, not start()", m: ["click → queue","mainloop takes it","start() is called, then drawing"] },
    { tag: "CONCEPT", n: "tkinter", h: "How do I build my first window?", 
      p: ["`root = tk.Tk()` is the window. Into it come **widgets**: `ttk.Label`, `ttk.Button`, `ttk.Combobox`, `ttk.Progressbar`. Take those from `tkinter.ttk`, since they look like the system, and the older ones like 1995. A widget appears only when a layout manager gives it a place: `label.grid(row=0, column=0, padx=8, pady=8)`. `grid` is a table and fits nearly everything; `pack` stacks. Do not mix the two in the same container, or tkinter stops with an error.",
          "So that things grow with the window, say which column gets the extra space: `root.columnconfigure(0, weight=1)`, and `sticky=\"ew\"` lets the widget fill its cell. Values are connected with variables: `text = tk.StringVar(value=\"2:00\")`, `ttk.Label(root, textvariable=text)`, and afterwards `text.set(\"1:59\")` is enough. Keep pictures in an attribute, for tkinter does not hold a reference, and a `PhotoImage` that Python tidies away leaves an empty area."],
      c: ["warn","A widget without `grid` or `pack` is invisible. And never mix the two in one container."], on: ["view"], o: {"mem":{"l":"tkinter","c":["ttk.Label(root, textvariable=text)",".grid(row=0, column=0)","text.set(\"1:59\") changes it"],"hl":[2]}},
      f: [["view","mem","good",".grid(row=0, column=0)"]], note: "root = tk.Tk(); root.columnconfigure(0, weight=1); root.mainloop()", m: ["ttk.Label(root, textvariable=text)",".grid(row=0, column=0)","text.set(\"1:59\") changes it"] },
    { tag: "CONCEPT", n: "Logic without a window", h: "Where does the counting belong?", 
      p: ["In the first version everything is in the callback: read the choice, look up the minutes, count, format the time, change the label. That works until you want to test it, or until a second interface is added. So separate them. The **model** `TeaTimer` knows teas, start, pause and the remaining time, and has not a single line of tkinter. The **interface** shows the state and passes clicks on. It asks the model, never the other way round.",
          "How does the interface learn that something has changed? Either it asks regularly, which is quite enough for a clock. Or the model keeps a list of functions that it calls on a change, the observer pattern from the module on design patterns; Qt calls it signals. The gain is large. The model is tested in milliseconds, without a screen. And the same `TeaTimer` works in this lesson with three interfaces: tkinter, Qt and Textual. Only about 30 lines are new each time."],
      c: ["key","The model knows no window. Then it can be tested, and the interface can be replaced."], on: ["model"], o: {"mem":{"l":"Logic without a window","c":["click","interface → model.start(\"green\")","model.text() → label"],"hl":[2]}},
      f: [["model","mem","good","interface → model.start(\"green\")"]], note: "class TeaTimer: start(tea) · pause() · remaining() · text()", m: ["click","interface → model.start(\"green\")","model.text() → label"] },
    { tag: "CONCEPT", n: "Counting with after", h: "Why not sleep?", 
      p: ["The obvious thing is `while left: label…; time.sleep(1); left -= 1` in the callback. The window freezes for two minutes and then shows 0:00, because the loop is not reached again until your function has ended, and so nothing is drawn. The right way is: do a tiny piece and ask for another call. `root.after(200, tick)` means “call `tick` in 200 ms” and comes back at once. `tick` updates the label and calls `after` again at the end.",
          "Do not count the calls, though. `after` promises “not before 200 ms”, and with other work it becomes 230. If you subtract 0.2 each time, the tea is ready ten seconds late. So remember the **end**: `end = time.monotonic() + 120`, and on each tick calculate `end - time.monotonic()`. Take `monotonic`, since `time.time()` jumps when the clock is set. `after` returns an id; with `after_cancel(id)` you stop it, for otherwise two counters run after a second click."],
      c: ["warn","Never `sleep` in a callback. And do not count ticks, but calculate from the end time."], on: ["loop"], o: {"mem":{"l":"Counting with after","c":["tick: end − monotonic() → 1:43","root.after(200, tick)","the loop stays free"],"hl":[2]}},
      f: [["loop","mem","good","root.after(200, tick)"]], note: "def tick(): text.set(timer.text()); root.after(200, tick)", m: ["tick: end − monotonic() → 1:43","root.after(200, tick)","the loop stays free"] },
    { tag: "PROBLEM", n: "The window freezes", h: "“No response”", 
      p: ["Grandfather wants to load a list of teas from the internet. The callback calls `urlopen`, which takes four seconds. During this time the loop stands still: no click works, the button stays pressed, the window is not drawn anew, and after five seconds Windows writes “not responding” in the title. Many then click ten times more. All these clicks wait in the queue, and afterwards they are carried out one after the other: ten downloads.",
          "As a rule of thumb, a callback may take 50 milliseconds. Up to 100 a person feels no delay. What takes longer has to leave the loop: work that waits into a **thread**, work that calculates into a **process**. Before that disable the button, `button.config(state=\"disabled\")`, and show that something is happening. Often you see `root.update()` in the middle of the work as a tip. It does draw, but it also accepts clicks, so your function can be started again while it is still running."],
      c: ["warn","While a callback runs, nothing is drawn and nothing is clicked. The limit is about 50 ms."], bad: ["loop"], o: {"mem":{"l":"The window freezes","c":["urlopen: 4 s in the callback","loop stands still","“not responding”, 10 clicks in the queue"],"hl":[2]}},
      f: [["loop","mem","bad","loop stands still"]], note: "button.config(state=\"disabled\"); Thread(target=load, daemon=True).start()", m: ["urlopen: 4 s in the callback","loop stands still","“not responding”, 10 clicks in the queue"] },
    { tag: "PROBLEM", n: "Threads and widgets", h: "How does the result get back?", 
      p: ["The thread has the list and calls `combobox[\"values\"] = teas`. That often works on your computer, and at grandfather's the program crashes now and then or hangs. Toolkits are not made to be changed by several threads: **only the thread of the loop may touch widgets**. That holds for tkinter, Qt, Textual, and for nearly every other toolkit too. The thread needs a place where it can put its result.",
          "In tkinter this is a `queue.Queue`. The thread does `results.put(teas)`, and a function called with `after` every 100 ms looks into it with `get_nowait()` and changes the widgets. In Qt the thread sends a signal, and Qt brings it to the right thread by itself. In Textual there is `call_from_thread`, or you use an async worker and need no thread at all. Pass on errors too: put the exception into the queue, or the button stays grey for ever and nobody knows why."],
      c: ["key","Only the loop touches widgets. The thread puts its result into a queue, the loop collects it."], bad: ["loop"], o: {"mem":{"l":"Threads and widgets","c":["thread: results.put(teas)","after(100, look)","the loop changes the list"],"hl":[2]}},
      f: [["loop","mem","bad","after(100, look)"]], note: "def look(): try: show(results.get_nowait()) except queue.Empty: root.after(100, look)", m: ["thread: results.put(teas)","after(100, look)","the loop changes the list"] },
    { tag: "CONCEPT", n: "Qt", h: "When does tkinter become too small?", 
      p: ["**Qt** has what a large program needs: tables with a million rows, docked windows, menus, undo, pictures, video, a designer for windows. In Python you use it through `PySide6`, the official package under the LGPL, or `PyQt6`, which is GPL or paid; for a program you want to sell this makes a difference. The basic idea is **signals and slots**: `button.clicked.connect(self.start)`. A signal can have many receivers, and the sender knows none of them.",
          "You define signals of your own with `finished = Signal(list)` in a `QObject`, and `emit` sends them, across threads too. For time there is `QTimer`. For large tables you do not fill cells, but write a **model** that Qt asks: “what is in row 5,000?”, and it only asks for what is visible. The price: about 100 MB more in the finished program, and a lot to learn. For a tea timer that is too much, for an editor just right."],
      c: ["key","Signals and slots connect parts that do not know each other, and carry results across threads."], on: ["view"], o: {"mem":{"l":"Qt","c":["button.clicked","connect(self.start)","as many receivers as you like"],"hl":[2]}},
      f: [["view","mem","good","connect(self.start)"]], note: "self.timer = QTimer(self); self.timer.timeout.connect(self.tick); self.timer.start(200)", m: ["button.clicked","connect(self.start)","as many receivers as you like"] },
    { tag: "CONCEPT", n: "Textual", h: "An interface without a window?", 
      p: ["Much work happens in the terminal, on servers through SSH too, and there is no window there. **Textual** draws buttons, tables, lists and tabs with characters, and reacts to keys and the mouse. An application is a class: `compose()` yields the widgets, `CSS` describes the look in a language that resembles that of the web, `BINDINGS` connects keys with actions. A click arrives as a message: `@on(Button.Pressed, \"#start\")` stands above the method that handles it.",
          "Underneath runs **asyncio**, so handlers may be `async` and wait without freezing anything. Attributes made with `reactive` draw the widget anew when they change: `left = reactive(120)`, and a method `watch_left` is called for every change. `self.set_interval(0.2, self.tick)` is the clock. With `textual run --dev app.py` you see changes to the CSS at once, and `textual serve` even shows the application in the browser. For administrators and developers it is often the quickest way to a good interface."],
      c: ["key","Textual: widgets from `compose`, look from CSS, clicks as messages, underneath asyncio."], on: ["view"], o: {"mem":{"l":"Textual","c":["yield Button(\"Start\", id=\"start\")","Button.Pressed","@on(Button.Pressed, \"#start\")"],"hl":[2]}},
      f: [["view","mem","good","Button.Pressed"]], note: "class TeaApp(App): BINDINGS = [(\"s\", \"start\", \"Start\"), (\"q\", \"quit\", \"Quit\")]", m: ["yield Button(\"Start\", id=\"start\")","Button.Pressed","@on(Button.Pressed, \"#start\")"] },
    { tag: "CONCEPT", n: "Work in the background", h: "How do I load in Textual without freezing?", 
      p: ["Being async does not protect you by itself: `time.sleep(4)` or `requests.get` in an `async` method stops the one loop as in tkinter. If there is an async library, take a **worker**: `@work(exclusive=True)` above an `async` method, and calling it starts it in the background. `exclusive=True` ends the previous one, which is ideal for a search field that asks anew on every key: only the last answer counts.",
          "For ordinary blocking code there is `@work(thread=True)`. This runs in a thread, and there the same law holds: do not touch widgets, but `self.call_from_thread(self.show, teas)`. Workers belong to their screen and are ended with it, so none writes into a window that is long gone. In tkinter you have to think of this yourself: when the window is closed, `after` calls may still be waiting. Catch the closing with `root.protocol(\"WM_DELETE_WINDOW\", close)` and tidy up there."],
      c: ["warn","One blocking call in an `async` method freezes everything. Use `@work`, for blocking code with `thread=True`."], on: ["loop"], o: {"mem":{"l":"Work in the background","c":["search “gr”, “gre”, “gree”","@work(exclusive=True)","only the last answer is shown"],"hl":[2]}},
      f: [["loop","mem","good","@work(exclusive=True)"]], note: "@work(thread=True) · def load(self): self.call_from_thread(self.show, fetch())", m: ["search “gr”, “gre”, “gree”","@work(exclusive=True)","only the last answer is shown"] },
    { tag: "CONCEPT", n: "Testing", h: "How do I test a window?", 
      p: ["Most of it you test without one. `TeaTimer` gets its **clock** as an argument, and the test moves it on: start, 30 seconds later the text must be `1:30`, after 120 it must ring exactly once. That takes no time and needs no screen. If the model is right, hardly anything can go wrong in the interface: a button connected with the wrong function, a label that is not updated.",
          "For this there are a few tests for each interface. In tkinter `button.invoke()` presses the button and `root.update()` lets the loop run once; on a server without a screen you need a virtual one such as `xvfb-run`. For Qt there is `pytest-qt` with `qtbot.mouseClick`, and `QT_QPA_PLATFORM=offscreen`. Textual is the most comfortable: `async with app.run_test() as pilot: await pilot.click(\"#start\")` runs without a terminal, and with `pytest-textual-snapshot` you compare whole pictures of the screen."],
      c: ["key","Test the model with your own clock, and the interface with a few clicks."], on: ["model"], o: {"mem":{"l":"Testing","c":["clock + 30 s","timer.text() == \"1:30\"","no window, no waiting"],"hl":[2]}},
      f: [["model","mem","good","timer.text() == \"1:30\""]], note: "async with TeaApp().run_test() as pilot: await pilot.press(\"s\")", m: ["clock + 30 s","timer.text() == \"1:30\"","no window, no waiting"] },
    { tag: "CONCEPT", n: "One file for grandfather", h: "How does it run without Python?", 
      p: ["**PyInstaller** follows the imports from your file and packs Python itself, all modules and the libraries together: `pyinstaller --windowed --name Tea tea.py`. By default you get a folder with a program in it. With `--onefile` it is a single file, which unpacks itself into a temporary folder at each start and therefore starts more slowly. `--windowed` prevents the black window, but then `sys.stdout` is `None`, so write errors to a log file, or you will never see them.",
          "What PyInstaller cannot see is missing: pictures and sounds you name with `--add-data \"bell.wav:.\"`, and modules that are only imported by name with `--hidden-import`. In the program find files with `Path(__file__).parent / \"bell.wav\"`, never with the current folder. And you can only build for the system you are **on**: a `.exe` arises on Windows, an app for the Mac on a Mac. For all three take the machines of GitHub Actions. Nuitka is an alternative that translates to C."],
      c: ["warn","Nothing is built for other systems. Build on Windows for Windows, on a Mac for the Mac."], on: ["ship"], o: {"mem":{"l":"One file for grandfather","c":["tea.py + bell.wav","pyinstaller --windowed --add-data","dist/Tea/Tea.exe"],"hl":[2]}},
      f: [["ship","mem","good","pyinstaller --windowed --add-data"]], note: "pyinstaller --windowed --name Tea --add-data \"bell.wav:.\" tea.py", m: ["tea.py + bell.wav","pyinstaller --windowed --add-data","dist/Tea/Tea.exe"] },
    { tag: "PROBLEM", n: "On a strange computer", h: "“Windows protected your PC”", 
      p: ["The file is built, and grandfather gets a blue warning: unknown publisher. The virus scanner may even delete it, because malware often uses the same `--onefile` packing. What helps is a **signature** with a certificate; on the Mac the program must also be notarised by Apple. That costs money every year. Without it take the folder instead of the single file, which is suspected less often, and explain the warning beforehand. An installer such as Inno Setup adds an icon and an entry in the menu.",
          "Think of life afterwards too. Settings do **not** belong beside the program, since users may not write there; `platformdirs.user_config_dir(\"Tea\")` gives the right folder on each system. There must be a visible version number. And how does version 1.1 get to him? Nobody downloads a second time by himself. If many people need the program and have a browser, a small web page is often the better desktop program: nothing to install, nothing to sign, always the newest version."],
      c: ["key","Building is half of it. Signature, place for settings and updates are the other half."], bad: ["ship"], o: {"mem":{"l":"On a strange computer","c":["Tea.exe, unsigned","warning, virus scanner","signature, or a web page"],"hl":[2]}},
      f: [["ship","mem","bad","warning, virus scanner"]], note: "Path(platformdirs.user_config_dir(\"Tea\")) / \"settings.json\"", m: ["Tea.exe, unsigned","warning, virus scanner","signature, or a web page"] },
    { tag: "RECAP", n: "Four minutes, black", h: "What do we keep?", 
      p: ["On grandfather's desktop there is now a teapot. A double click, large numbers, three buttons, and it rings after exactly four minutes, even if the computer was busy meanwhile. Inside is the model with 25 lines and tests, a tkinter window with 30, and one loop that nobody holds up. You yourself use the Textual version in the terminal, with the same model. When he wanted “white tea, three minutes”, it was one line.",
          "In interviews interfaces in Python come up rarely, but their core question comes up often: **what happens if you block an event loop?** It is the same with asyncio, with Node.js and in the browser. And the second one: why may only one thread touch the interface? Whoever explains both with a tea timer has shown more than somebody who lists widgets. For choosing ask only: who uses it, and where? In the terminal, on their own computer, or in the browser?"],
      c: ["key","Do not block the loop, touch widgets only from it, keep the logic outside."], on: ["view"], o: {"mem":{"l":"Four minutes, black","c":["model + thin interface + free loop","tkinter, Qt, Textual","one file"],"hl":[2]}},
      f: [["view","mem","good","tkinter, Qt, Textual"]], note: "Who uses it? terminal: Textual · own computer: tkinter, Qt · many: web", m: ["model + thin interface + free loop","tkinter, Qt, Textual","one file"],
      table: [["You want","Take"],["a small window, nothing to install","tkinter with `ttk`"],["a large desktop program","PySide6"],["an interface through SSH","Textual"],["a clock","`after`, `QTimer`, `set_interval`, and the end time from `monotonic()`"],["something that takes long","thread or worker, result through queue, signal, `call_from_thread`"],["to test it","the model with your own clock, `run_test()` for clicks"],["a file for people without Python","PyInstaller, on each system by itself"],["many users","rather a web page"]] },
  ],
  code: { title: 'PYTHON', name: "tea_loop.py", src: `import heapq
from collections import deque

class Clock:                                             # time that we move ourselves
    now = 0.0

class TeaTimer:                                          # the model: no line about windows
    TEAS = {"green": 120, "black": 240, "peppermint": 420}

    def __init__(self, clock):
        self.clock, self.end = clock, None

    def start(self, tea):
        self.end = self.clock() + self.TEAS[tea]       # remember the end, do not count ticks

    def remaining(self):
        return 0 if self.end is None else max(0, self.end - self.clock())

    def text(self):
        minutes, seconds = divmod(int(-(-self.remaining() // 1)), 60)   # rounded up
        return f"{minutes}:{seconds:02}"

class Loop:                                              # what mainloop() does, in small
    def __init__(self, clock):
        self.clock, self.events, self.timers, self.n, self.log = clock, deque(), [], 0, []

    def after(self, ms, callback):
        self.n += 1
        heapq.heappush(self.timers, (self.clock.now + ms / 1000, self.n, callback))

    def click_at(self, second, callback):                # a person clicks at this moment …
        def arrives():
            self.log.append(f"click at {second} s answered after {self.clock.now - second:.1f} s")
            callback()
        heapq.heappush(self.timers, (second, 0, arrives))

    def run(self, until):
        while self.timers and self.timers[0][0] <= until:
            at, _, callback = heapq.heappop(self.timers)
            self.clock.now = max(self.clock.now, at)     # wait until something is due
            callback()                                   # only one at a time

def app(load_takes, blocking):
    clock = Clock()
    loop, timer, shown = Loop(clock), TeaTimer(lambda: clock.now), []

    def tick():
        shown.append(timer.text())                       # update the label
        loop.after(500, tick)                            # and ask for the next call

    def load():                                          # fetches a list of teas
        if blocking:
            clock.now += load_takes                      # the callback waits: the loop stands still
        else:
            loop.after(load_takes * 1000, lambda: None)  # a thread works, the loop goes on

    timer.start("green")
    tick()
    loop.click_at(1.2, load)
    loop.click_at(2.0, lambda: None)
    loop.run(until=6)
    return shown, loop.log

for blocking in (True, False):
    shown, log = app(4, blocking)
    print("blocking callback" if blocking else "work in a thread")
    print("   label:", *shown)
    for line in log:
        print("  ", line)

clock = Clock()                                          # a test of the model, without any window
timer = TeaTimer(lambda: clock.now)
timer.start("black")
clock.now += 200.3
print("black tea after 200.3 s:", timer.text())`, out: `blocking callback
   label: 2:00 2:00 1:59 1:55 1:55
   click at 1.2 s answered after 0.0 s
   click at 2.0 s answered after 3.2 s
work in a thread
   label: 2:00 2:00 1:59 1:59 1:58 1:58 1:57 1:57 1:56 1:56 1:55 1:55 1:54
   click at 1.2 s answered after 0.0 s
   click at 2.0 s answered after 0.0 s
black tea after 200.3 s: 0:40
` },
  codes: [{ title: 'PYTHON', name: "tea_tk.py", local: "opens a window", src: `import queue
import threading
import tkinter as tk
from tkinter import ttk

class Clock:                                             # in the real program: time.monotonic
    now = 0.0

class TeaTimer:
    TEAS = {"green": 120, "black": 240}

    def __init__(self, clock):
        self.clock, self.end = clock, None

    def start(self, tea):
        self.end = self.clock() + self.TEAS[tea]

    def text(self):
        left = 0 if self.end is None else max(0, self.end - self.clock())
        return "{}:{:02}".format(*divmod(int(-(-left // 1)), 60))

class Window:
    def __init__(self, root, timer, fetch):
        self.root, self.timer, self.fetch = root, timer, fetch
        self.time, self.tea, self.results = tk.StringVar(value="0:00"), tk.StringVar(value="green"), queue.Queue()
        root.title("Tea")
        root.columnconfigure(0, weight=1)
        self.box = ttk.Combobox(root, textvariable=self.tea, values=list(timer.TEAS), state="readonly")
        self.box.grid(row=0, column=0, sticky="ew", padx=8, pady=8)
        ttk.Label(root, textvariable=self.time, font=("Arial", 48)).grid(row=1, column=0)
        self.start = ttk.Button(root, text="Start", command=lambda: timer.start(self.tea.get()))
        self.start.grid(row=2, column=0, pady=8)
        self.more = ttk.Button(root, text="More teas", command=self.load)
        self.more.grid(row=3, column=0, pady=8)
        self.tick()

    def tick(self):
        self.time.set(self.timer.text())
        self.root.after(20, self.tick)                   # comes back at once

    def load(self):
        self.more.config(state="disabled")               # no ten clicks
        threading.Thread(target=lambda: self.results.put(self.fetch()), daemon=True).start()
        self.look()

    def look(self):                                      # runs in the loop, so it may touch widgets
        try:
            teas = self.results.get_nowait()
        except queue.Empty:
            self.root.after(20, self.look)
            return
        self.timer.TEAS = self.timer.TEAS | teas
        self.box.config(values=list(self.timer.TEAS))
        self.more.config(state="normal")

clock, go_on = Clock(), threading.Event()

def fetch():                                             # takes the place of a download
    go_on.wait(10)
    return {"white": 180}

root = tk.Tk()
root.withdraw()                                          # invisible: here a test presses the buttons
window = Window(root, TeaTimer(lambda: clock.now), fetch)

def run_until(condition):                                # lets the loop work, as mainloop() would
    while not condition():
        root.update()

window.start.invoke()
run_until(lambda: window.time.get() == "2:00")
clock.now += 30.5
run_until(lambda: window.time.get() != "2:00")
print("after 30.5 s:", window.time.get())

window.more.invoke()
print("button while loading:", window.more.cget("state"))
clock.now += 10
run_until(lambda: window.time.get() != "1:30")
print("the clock goes on:", window.time.get())
go_on.set()
run_until(lambda: str(window.more.cget("state")) == "normal")
print("teas:", window.box.cget("values"))
root.destroy()                                           # in the real program: root.mainloop()`, out: `after 30.5 s: 1:30
button while loading: disabled
the clock goes on: 1:20
teas: ('green', 'black', 'white')
` }, { title: 'PYTHON', name: "tea_textual.py", norun: true, src: `# Start: textual run --dev tea_textual.py        Test: pytest tea_textual.py
import asyncio
import time

from textual import on, work
from textual.app import App, ComposeResult
from textual.reactive import reactive
from textual.widgets import Button, Digits, Footer, Header, Select

from tea_model import TeaTimer                           # the same model as in the other programs

class TeaApp(App):
    CSS = """
    Digits { width: 100%; text-align: center; margin: 1; }
    Digits.ready { color: $success; }
    """
    BINDINGS = [("s", "start", "Start"), ("q", "quit", "Quit")]
    left = reactive("0:00")

    def __init__(self, clock=time.monotonic):
        super().__init__()
        self.tea_timer = TeaTimer(clock)

    def compose(self) -> ComposeResult:
        yield Header()
        yield Select([(t, t) for t in TeaTimer.TEAS], value="green", id="tea", allow_blank=False)
        yield Digits("0:00", id="time")
        yield Button("Start", id="start", variant="success")
        yield Footer()

    def on_mount(self):
        self.set_interval(0.2, self.tick)

    def tick(self):
        self.left = self.tea_timer.text()                # reactive: a change calls watch_left

    def watch_left(self, new):
        if self.is_mounted:
            self.query_one("#time", Digits).update(new)

    @on(Button.Pressed, "#start")
    def action_start(self):
        self.tea_timer.start(self.query_one("#tea", Select).value)

    @work(exclusive=True)                                # in the background; the loop stays free
    async def load(self):
        await asyncio.sleep(4)

async def test_start():
    now = [0.0]
    app = TeaApp(clock=lambda: now[0])
    async with app.run_test() as pilot:                  # without a terminal
        await pilot.click("#start")
        now[0] += 30
        await pilot.pause(0.5)
        assert app.left == "1:30"

if __name__ == "__main__":
    TeaApp().run()` }, { title: 'PYTHON', name: "tea_qt.py", norun: true, src: `# Build:  pyinstaller --windowed --name Tea --add-data "bell.wav:." tea_qt.py      (on each system by itself)
import sys
import time
from pathlib import Path

from PySide6.QtCore import QTimer, QUrl
from PySide6.QtMultimedia import QSoundEffect
from PySide6.QtWidgets import QApplication, QComboBox, QLabel, QPushButton, QVBoxLayout, QWidget

from tea_model import TeaTimer

class Window(QWidget):
    def __init__(self):
        super().__init__(windowTitle="Tea")
        self.timer = TeaTimer(time.monotonic)
        self.box, self.label, button = QComboBox(), QLabel("0:00"), QPushButton("Start")
        self.box.addItems(list(TeaTimer.TEAS))
        layout = QVBoxLayout(self)
        for widget in (self.box, self.label, button):
            layout.addWidget(widget)
        self.bell = QSoundEffect(self)
        self.bell.setSource(QUrl.fromLocalFile(str(Path(__file__).parent / "bell.wav")))   # also right after packing
        button.clicked.connect(self.start)               # signal -> slot
        self.clock = QTimer(self)
        self.clock.timeout.connect(self.tick)

    def start(self):
        self.timer.start(self.box.currentText())
        self.clock.start(200)

    def tick(self):
        self.label.setText(self.timer.text())
        if self.timer.remaining() == 0:
            self.clock.stop()                            # so that it rings only once
            self.bell.play()

if __name__ == "__main__":
    app = QApplication(sys.argv)
    window = Window()
    window.show()
    sys.exit(app.exec())` }],
  quiz: [["A callback calls `time.sleep(5)`. What does the user notice?",["Nothing, tkinter uses threads","The window freezes for five seconds, no click and no drawing","Only the button is grey"],1,"There is only one loop, and it waits for your function."],["A thread has loaded data. How does it get into the window in tkinter?",["The thread sets the widget directly","Through a queue that a function called with `after` looks into","With `root.mainloop()` in the thread"],1,"Only the thread of the loop may touch widgets."],["You want a `.exe` but have only a Mac. What now?",["`pyinstaller --target windows`","Build on Windows, for example with GitHub Actions","Rename the file"],1,"PyInstaller builds only for the system on which it runs."]],
  cheat: ["Event loop: take event → call callback → draw. Only one callback at a time.","`Button(root, text=\"Start\", command=start)`: without brackets.","`root.after(200, tick)`, never `sleep`; time from `end - monotonic()`.","Longer than 50 ms: thread or worker; result through `queue.Queue` + `after`.","Qt: `signal.connect(slot)`, `QTimer`; PySide6 is LGPL.","Textual: `compose`, `CSS`, `@on(...)`, `reactive`, `@work`, `run_test()`.","Model without a window, with its own clock: tests in milliseconds.","`pyinstaller --windowed --add-data \"x:.\" app.py`, on each system by itself."],
}),
/* == end gui-textual == */
};
