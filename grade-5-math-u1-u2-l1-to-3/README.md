# Grade 5 Math U1-U2-L1-3

Standalone Grade 5 → Semester 1 → Math exam, adapted from the untouched root source `5th-Math-U1-U2-L1-3`.

- App/EXAM_ID: `grade-5-math-u1-u2-l1-to-3`
- Stable added date: **04-12-2026** (not recalculated on rebuild).
- Published URL after merge/deployment: https://teteerhys1984-star.github.io/Tests/grade-5-math-u1-u2-l1-to-3/
- Teacher gate: `#teacher`, password `somer173`. This is a client-side convenience gate, not server-side security.
- **10 questions, 43 independently graded branches, original maximum 50 marks.** Question maxima: 4, 4, 4, 4, 4, 5, 8, 4, 7, 6. Percentage is score/50 × 100; no conversion of the raw maximum to 100.

## Content and design

Question data, order, answers, explanations, figures, components, CSS, typography and math rendering are retained from the source. No content correction was needed after the arithmetic checks. There were no `hint`/`hints` data fields to remove. Existing post-submit explanations remain. The original responsive RTL layout and LTR KaTeX notation are retained, not replaced by another exam's styling.

## Lesson coverage

| Unit | Lesson | Topic | Maximum |
|---|---:|---|---:|
| 1 | 1 | Coordinate grid | 4 |
| 1 | 2 | Line graphs | 4 |
| 1 | 3 | Natural numbers | 4 |
| 1 | 4 | Rounding | 4 |
| 1 | 5 | Addition and subtraction | 5 |
| 1 | 6 | Angles | 4 |
| 1 | 7 | Parallelogram | 7 |
| 1 | 8 | Rhombus | 7 |
| 2 | 1 | Comparing and ordering natural numbers | 4 |
| 2 | 2 | Multiplication | 8 |
| 2 | 3 | LCM | 6 |

Q9 covers Unit 1 lessons 7 and 8 together. Its 7 marks appear in each lesson, but **only once in the exam total**. Lesson maxima sum to 57; the exam stays 50. Unit 1 has 32 unique marks (39 when overlapping lesson rows are summed); Unit 2 has 18. `lessonTotals` and `lessonOverlap` supply the same distribution to results, TXT report and Sheets payload.

## Operation

Enter a name, start, answer, review before confirming submission, view detailed grading, and download the UTF-8 TXT report. Review does not reveal solutions before submission; return to the questions to edit. State, attempts and sound preference use EXAM_ID-scoped local storage.

Sheets follows the `grade5-math-unit1` contract: `token, attemptId, examId, examTitle, studentName, startAt, submitAt, elapsedSec, summary, lessons, details, reportText`. POST uses `text/plain;charset=utf-8`, 30-second timeout per attempt, three attempts with 2s/5s retry delays, pending storage, automatic resend on load, and manual resend retaining the attempt ID. Network failure does not prevent local grading or downloading. No live Sheets delivery was tested or claimed.

## Develop and verify

```sh
npm ci
npx tsc --noEmit
npm test
npm run build
# From repository root:
python3 -m unittest discover -s landing/tests -p 'test_*.py'
node --test landing/tests/gate.test.mjs
sha256sum -c grade-5-math-u1-u2-l1-to-3/SOURCE_SHA256SUMS.txt
```

Actual verification: TypeScript, grading, Mock Fetch, DOM workflow and standalone build passed; landing suite ran 62 tests (8 skipped), and 10 gate tests passed. Original source verifier passed 98 checks. All 40 source SHA-256 hashes matched. Real desktop/mobile browser visual checks could not run: Playwright is present, but Chromium is not installed. See [VERIFICATION.md](VERIFICATION.md) for scope and limitations.
