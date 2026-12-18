# Grade 5 English-L1L6-Model-B-FRI1812

Standalone Grade 5 English exam (Model B), First Semester, Lessons 1–6. `EXAM_ID`: `grade-5-english-l1l6-model-b-fri1812`.

## Source and scoring

Content, options, keys and explanations were extracted from the source React/TypeScript application in `5th-English-L1L6-Model-B-FRI1812` (19 source files, questions in `src/data/examQuestions.ts`, grading in `src/utils/grading.ts`, UI in `src/components/`). The source folder is excluded from the published build and remains the untouched reference.

There are **15 main questions × 3 subparts = 45 one-mark subparts, 45 marks total** (the final grade is 45, not 100). Every subpart carries an explicit `sourceLesson` (1–6):

| Lesson | 1 | 2 | 3 | 4 | 5 | 6 |
| ------ | - | - | - | - | - | - |
| Marks  | 11 | 8 | 6 | 8 | 6 | 6 |

No subpart is shared between lessons, so lesson overlap is **0** and lesson maxima sum to exactly 45. Formats: MCQ, dialogue MCQ, Arabic→English vocabulary, reading True/False (2 passages), word order, matching, and word bank.

**Editorial audit.** All 45 questions/keys were reviewed (spelling, grammar, punctuation, wording, choices, keys, explanations). One confirmed punctuation typo in a wrong distractor was fixed in the published copy only: Q8(b) option A `child's'` → `childs'` (the key `children's` and all other content were already correct and were left untouched). No pre-answer hints exist in the source (0 removed); post-answer explanations were retained everywhere. The original design is fully preserved: Fredoka/Nunito typography, rose/violet palette, soft radial background, SVG illustrations, card layout, and the source's interaction styling. The interface is LTR English; Arabic vocabulary prompts are isolated RTL.

## Exam functions

- English LTR interface, responsive for phone and desktop.
- All 45 items rendered once — no loss or duplication; 15-question navigator with per-question progress.
- Student progress autosaved and restored (session + attempts), **storage isolated by `EXAM_ID`** (`session:…`, `attempts:…`, `muted:…`, `last:…`, `pending:…` keys) so no other exam can collide.
- **Review-before-submit**: `Submit Exam` opens a full review of all 45 answers with unanswered warnings and jump-to-question links; final `Confirm & Submit Exam` grades the attempt.
- Accurate auto-grading with equivalent-answer tolerance (case/spacing/trailing period for vocabulary; case and punctuation tolerance for arranged sentences; letter/text buttons otherwise).
- Detailed results show student answer, correct answer, per-item marks and the post-answer explanation; TXT report download (UTF-8 BOM for Arabic).
- Teacher gate password: `somer173` (answer keys, vocabulary/reading source tables, attempts review, resend button).

## Google Sheets submission

Submissions follow the approved platform contract of `grade5-math-unit1`:

- Payload root: `token, attemptId, examId, examTitle, studentName, startAt, submitAt, elapsedSec, summary, lessons, details, reportText`; `summary` has `total, max, percentage, gradeLabel, fullQuestions, partialQuestions, wrongQuestions, correctSubparts, partialSubparts, wrongSubparts, unansweredSubparts`; `lessons` entries are `{title, awarded, max}`; `details` entries are `{q, qTitle, lessons, label, status, awarded, marks, studentAnswer, correctAnswer}`.
- `Content-Type: text/plain;charset=utf-8`, 30-second timeout, 3 attempts separated by 2s then 5s.
- Failed sends are stored under `pending:grade-5-english-l1l6-model-b-fri1812:<attemptId>` and re-sent automatically when the exam opens.
- The resend button reuses the **same `attemptId`** (server-side deduplication).
- Transport is verified structurally with a mocked `fetch` only; **no live Google Sheets request was made**, so delivery to the real spreadsheet is unverified.

## Run and checks

```sh
npm ci
npm run typecheck   # tsc --noEmit
npm test            # vitest — 10 tests
npm run build       # single-file dist/index.html
```

See [`VERIFICATION.md`](VERIFICATION.md) for executed checks and [`SOURCE_SHA256SUMS.txt`](SOURCE_SHA256SUMS.txt) for the source SHA-256 manifest (verify with `sha256sum -c grade-5-english-l1l6-model-b-fri1812/SOURCE_SHA256SUMS.txt` from the repository root).
