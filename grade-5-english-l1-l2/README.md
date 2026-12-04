# Grade 5 English L1 & L2 (`grade-5-english-l1-l2`)

Standalone interactive English examination for **Grade 5 · Semester 1 · English** (Unit 1: Lesson 1 *At School* & Lesson 2 *Family*), built from the uploaded source folder `5th-Eng-L1-2` in the repository root.

## Visual & Content Preservation

- **Original visual identity preserved**: dark slate palette (`--bg: #0b1120`, `--surface: #131c31`, `--accent: #7ea6ff`), sticky frosted top/bottom bars, numbered question chip grid, inline KaTeX typography for numbers and times (`$8{:}30$`, `$10$–$12$`), RTL Arabic vocabulary cards (`lang="ar" dir="rtl"`), SVG icon set, Web Audio tones, and contact strip (`Eng. Somer Shaheen`).
- **Source content preserved**: all **10 main questions**, **49 question parts**, and **50 total marks** (matching `select`, multiple-choice `mcq`, multi-select `multi` with partial credit, tap-to-order sentences `order`, and Arabic-to-English vocabulary translation `text`), stimulus tables, reading passage (*Open Day at Lina's School*), accepted synonyms, marking rules, and explanations are preserved verbatim from `5th-Eng-L1-2/standalone/exam-data.js`.
- **Hints**: zero `hint` / `hints` fields exist in the source or published data (verified automatically in `src/lib/preservation.test.ts`). All explanations and marking feedback remain hidden during the exam and appear only after submission (results screen, TXT report, and Teacher Area).
- **No duplicated labels**: question numbers and part letters (`a`–`i`) are rendered once in their badge containers without repeating inside question text.

## Platform Features

- **LTR / RTL handling**: English LTR layout with isolated RTL (`lang="ar" dir="rtl"`) for Arabic vocabulary prompts in Question 5 and KaTeX LTR isolation (`class="m"`).
- **Responsive layout**: mobile & desktop responsive grids (`320px+` to desktop `1080px`).
- **Student start & isolated persistence**: student name validation on start; automatic save & restore of in-progress and submitted attempts under keys prefixed with `grade-5-english-l1-l2:` (`grade-5-english-l1-l2:attempt`, `grade-5-english-l1-l2:results`, `grade-5-english-l1-l2:mute`, `grade-5-english-l1-l2:teacher_ok`).
- **Pre-submission review modal**: summarizes answered vs. unanswered/incomplete parts across all 49 parts with direct jump buttons, without revealing any correct answers or explanations.
- **Detailed results & lesson distribution**: score ring, percentage, grade label (`grade5-math-unit1` thresholds), lesson breakdown across *Lesson 1 – At School* (30 marks) and *Lesson 2 – Family* (25 marks, with integrated `L1+L2` parts counted in both lessons), per-part explanations, and downloadable UTF-8 TXT report.
- **Teacher gate**: protected with password `somer173` (Overview, Questions & Answer Key, Student Attempts, Print view).
- **Google Sheets integration**: implements the exact `grade5-math-unit1` contract (`token`, `attemptId`, `examId`, `examTitle`, `studentName`, `startAt`, `submitAt`, `elapsedSec`, `summary`, `lessons`, `details`, `reportText`), `Content-Type: text/plain;charset=utf-8`, 3 attempts with `[2000, 5000]` ms backoff, 30 s timeout, pending storage under `pending:grade-5-english-l1-l2:<attemptId>`, automatic retry on startup (`retryPending`), and manual **Resend Result** using the same `attemptId`.

## Local Commands

```bash
cd grade-5-english-l1-l2
npm ci
npm run typecheck   # tsc --noEmit
npm test            # vitest run (Mock Fetch only)
npm run build       # builds standalone single-file dist/index.html
```

See [`VERIFICATION.md`](./VERIFICATION.md) for full verification details, SHA-256 source hashes, and honest environment notes.
