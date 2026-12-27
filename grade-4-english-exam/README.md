# Grade 4 English-EXAM

Standalone interactive English exam for **Grade 4 · Semester 1 · English**
(`EXAM_ID = grade-4-english-exam`).

- Built from source folder `4th-English` with the original design, layout,
  colors, typography, illustrations (SVG maps/diagrams), animations, questions,
  answer keys, explanations, and marking rules preserved exactly.
- **7 questions · 14 subparts (A + B) · 50 items · 100 total marks.**
- Lessons 5–10. One reading passage only (Question 5 — "Jenny's town", Lesson 8).
- Question hints were removed; every explanation and post-answer feedback is retained.

## Flow

- Welcome screen with student name → exam → results → teacher area.
- Progress saves automatically in `localStorage`, isolated under
  `grade-4-english-exam:*`.
- Pre-submission review is the Submit step; results page shows a detailed
  per-item breakdown with the correct answer and an explanation for every item,
  plus a downloadable TXT report and print view.
- Teacher area at the top-bar **Teacher Area** button (default password:
  `somer173`) with Exam & Key, Attempts, Sheets, and Print tabs.

## Google Sheets integration

Follows the `grade5-math-unit1` contract exactly:

- `Content-Type: text/plain;charset=utf-8`
- Payload fields: `token, attemptId, examId, examTitle, startAt, submitAt,
  elapsedSec, summary, lessons, details, reportText, studentName`
- 30-second timeout, 3 attempts with 2s / 5s backoff delays.
- Failed submissions are saved under `pending:grade-4-english-exam:<attemptId>`
  and retried automatically on the next load.
- Manual resend from the results page (failed) and the teacher **Sheets** tab,
  always reusing the same `attemptId`.
- Tested with a Mock Fetch (`tests/submit.test.ts`); no real student data is used
  and no live delivery is claimed without a confirmed receipt.

## Marking

- Every item is worth 2 marks.
- Question 4 Part B (present continuous) gives 1 mark for the correct
  `be` verb (am/is/are) and 1 mark for the correct `-ing` verb.
- Ordering tasks give 1 mark if all words are used and the first word is correct
  but the order is not perfect.
- Word-bank, fill, matching, MCQ, and True/False items are 2 or 0.

## Commands

```bash
npm ci
npx tsc --noEmit
npm run build

# Exam-specific grading + Google Sheets (Mock Fetch) tests:
npx esbuild tests/qa.ts --bundle --platform=node --format=esm --outfile=.tmp-test/qa.mjs && node .tmp-test/qa.mjs
npx esbuild tests/submit.test.ts --bundle --platform=node --format=esm --outfile=.tmp-test/submit.mjs && node .tmp-test/submit.mjs
```

See `VERIFICATION.md` for the full verification report.
