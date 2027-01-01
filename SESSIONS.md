# Session queue: Dunder (Python course)

**How to run a session.** Open a **new** session with the working folder `C:\Users\tgpra\Documents\learn-python` and paste this
one line. It is always the same line:

> Python course: read BUILD_PLAN.md and do the next unticked session in SESSIONS.md.

The session reads only BUILD_PLAN.md, this file, STYLE.md and the syllabus lines for its modules. It does the work, verifies,
commits and pushes, then ticks its line here. Run sessions **in order**, one at a time. A session may stop early and leave a
`⏸ partial: <what remains>` note on its line. The next run of the same line finishes it before moving on.

Model hint: **O** = use Opus, **S** = Sonnet is fine. The number in brackets is the number of lessons.

## Setup
- [x] **S00** · Structure: SYLLABUS.md, course index with “coming soon”, hub links, checking tools, plan files · done 2026-12-24
- [x] **S01** · O · Engine: Pyodide 0.26.4 (3.12) → 314.x (3.14) with all banks re-verified in the browser; code tabs (`codes`), verified output,
  version badges (“Run on Python 3.15”) and paste-your-output box as in learn-java; Python 3.14 and 3.15 for verify-python; one model lesson (`list-internals`) end to end;
  animation player, scene shapes and recorder ported from learn-java · done 2026-12-25

## Tier 1: what interviews and daily work test
- [x] **S02** · O · m19 Built-in Collections in Depth + m17 Numbers, Text & Bytes (18): 18 lessons, 234 hand-made scenes; text and open questions by ChatGPT, reviewed · done 2026-12-25
- [x] **S03** · O · m18 Control Flow & Everyday Syntax + m20 The Standard Library Toolbox (15): 195 hand-made scenes; the last three lessons (logging, argparse, statistics) written by Claude · done 2026-12-25
- [x] **S04** · O · m16 The Python Platform & Toolchain + m22 Python Version by Version (15): 15 lessons, 195 hand-made scenes, everything written by Claude · done 2026-12-25
- [x] **S05** · O · m26 Threads in Depth + m28 Professional asyncio (13): 13 lessons, 169 hand-made scenes · done 2026-12-25
- [x] **S06** · O · m27 Processes & Parallelism + m29 CPython from the Inside (12): 12 lessons, 156 hand-made scenes · done 2026-12-25
- [x] **S07** · S · m32 Advanced Typing + m33 Testing in Depth (15): 15 lessons, 198 hand-made scenes · done 2026-12-26
- [x] **S08** · S · m35 Data Structures & Algorithms: Foundations + m37 Classic Python Coding Questions (17): 17 lessons, 221 hand-made scenes · done 2026-12-26
- [x] **S09** · S · m38 Databases from Python + m39 SQLAlchemy 2 & Alembic (17): 17 lessons, 243 hand-made scenes · done 2026-12-26
- [x] **S10** · S · m43a Django: Core (9) · 9 lessons, 117 hand-made scenes · done 2026-12-26
- [x] **S11** · S · m43b Django: APIs, Security & Operation (9) + m44 FastAPI from the Inside (6) · 15 lessons, 195 hand-made scenes · done 2026-12-26
- [x] **S12** · S · m41 WSGI, ASGI & Servers + m45 Authentication & Web Security in Python (12): 12 lessons, 161 hand-made scenes · done 2026-12-26
- [x] **S13** · S · m47 Background Jobs & Messaging + m46 Architecture & Microservices in Python (13): 13 lessons, 170 hand-made scenes · done 2026-12-26
- [x] **S14** · S · m61 Low-Level Design in Python: Foundations + m65 Python Interview Mastery (13): 13 lessons, 185 hand-made scenes · done 2026-12-26

- [x] **S14b** · O · Hand-made scenes for the 72 older lessons (they play automatic animations until then); done together with S27–S30 · done 2027-01-01

## Tier 2: everything else
- [x] **S15** · S · m21 Clean Code & Refactoring + m34 Packaging, Dependencies & Release (14): 14 lessons, 182 hand-made scenes · done 2026-12-26
- [x] **S16** · S · m36 Data Structures & Algorithms: Advanced + m24 Serialization & Data Formats (16) · both ready; m24: 6 lessons, 85 hand-made scenes · done 2026-12-26
- [x] **S17** · S · m23 Files, Processes & the Operating System + m25 Networking & HTTP Clients (13) · 13 lessons, 169 hand-made scenes · done 2026-12-26
- [x] **S18** · O · m30 Native Extensions + m31 Profiling & Troubleshooting (11) · 11 lessons, 143 hand-made scenes, 495 questions · done 2026-12-26
- [x] **S19** · S · m42 Flask + m40 NoSQL, Cache & Search from Python (13) · 13 lessons, 169 hand-made scenes, 585 questions · done 2026-12-26
- [x] **S20** · S · m62 LLD Case Studies in Python + m48 API Styles beyond REST (17) · 17 lessons, 221 hand-made scenes · done 2026-12-26
- [x] **S21** · S · m49 Observability + m50 Containers & Kubernetes for Python + m51 CI/CD & Release Engineering (12) · 12 lessons, 156 hand-made scenes, 540 questions · done 2026-12-26
- [x] **S22** · S · m52 AWS for Python Developers + m53 Performance & Reliability Engineering + m54 Security Engineering in Python (14) · 14 lessons, 185 hand-made scenes, 630 questions · done 2026-12-27
- [x] **S23** · S · m55 NumPy + m56 pandas (12)
- [x] **S24** · S · m57 Polars, Arrow & Visualisation + m58 Data Engineering (10) · 10 lessons, 130 hand-made scenes, 450 questions · done 2026-12-26
- [x] **S25** · S · m59 Machine Learning for Backend Developers + m60 LLM Applications in Python (13) · 13 lessons, 169 hand-made scenes, 585 questions · done 2026-12-27
- [x] **S26** · S · m63 High-Level Design for Python Engineers + m64 Automation, CLIs & Desktop (12) · both ready (6 + 6 lessons); m64: 82 hand-made scenes, 270 questions · done 2026-12-26

## Deepen the 72 existing lessons
Each goes from 10–12 to 13–15 steps, gets a verified `out` on every code block, a second code tab where it helps, version tags and
hub links, and new facts up to Python 3.15. Lesson ids stay. Add the module ids to `DEEP` in js/course.js.
- [x] **S27** · O · Deepen m01 Objects & the Data Model, m02 Functions & Closures, m03 Decorators Inside Out, m04 Iteration & Generators (13) · 13 lessons deepened, hand-made scenes for all of them, 585 questions · done 2027-01-01
- [x] **S28** · O · Deepen m05 Context Managers & Exceptions, m06 OOP Foundations, m07 Advanced OOP, m08 Design Patterns in Python (16) · 16 lessons deepened, 224 hand-made scenes, 720 questions · done 2027-01-01
- [x] **S29a** · O · Deepen m15 Complete Design Patterns, files m15a + m15b (13) · 13 lessons deepened, 188 hand-made scenes, 585 questions · done 2027-01-01
- [x] **S29b** · O · Deepen m15 Complete Design Patterns, files m15c + m15d (11); the last of S29a and S29b does the whole-module check · 11 lessons deepened, 160 hand-made scenes, 495 questions; whole-module check done · done 2027-01-01
- [x] **S30** · O · Deepen m09 Metaprogramming, m10 Concurrency & asyncio, m11 CPython Internals & Performance, m12 Typing, m13 Modules, Packaging & Testing, m14 Interview Capstones (19) · 19 lessons deepened, 265 hand-made scenes, 855 questions · done 2027-01-01

## Guided projects & finish
- [ ] **S31** · O · Projects engine (copy from learn-java if it has one by then, else learn-system-design) + P1 Expense tracker CLI + P2 Task API with FastAPI · ⏸ partial 2027-01-01: engine and P1 are online (50 steps); left: P2 `p2-task-api`. Its tested program and, if written, steps.js and scenes lie in drafts/p2/; assemble with drafts/p1/build.mjs
- [ ] **S32** · O · P3 Django shop + P4 Asynchronous crawler and job queue
- [ ] **S33** · O · P5 Data pipeline and dashboard + P6 RAG assistant with an MCP server
- [ ] **S34** · O · P7 Capstone: multi-tenant platform + examiner pass in Chrome (every Part), hub counts, hub-index refresh in the sibling courses
