# Grade 4 English L1-6 (`grade-4-english-l1-to-l6`)

Standalone interactive English examination for **Grade 4 · Semester 1 · Unit 1, Lessons 1–6**, built from the repository source folder `4th-Eng-L1-6` and published under `/Tests/grade-4-english-l1-to-l6/`.

## Platform Metadata

| Field | Value |
|---|---|
| Source folder | `4th-Eng-L1-6` (unchanged; excluded from `_site` build/deployment) |
| App folder / `EXAM_ID` | `grade-4-english-l1-to-l6` |
| Exam title | `Grade 4 English L1-6` |
| Grade / Semester / Subject | Grade `4` · Semester `1` · Subject `english` |
| `addedAt` | `04-12-2026` (fixed in `landing/exams.json` and `<meta name="exam-added-at">`) |
| Teacher password | `somer173` (client-side UI lock only) |

## Design & Content Preservation

- **Original Visual Identity Preserved:** The source is a single self-contained document (`4th-Eng-L1-6/public/exam.html`) with inline CSS + JS. The published exam is that document with only the platform additions listed below — the dark teal palette (`#0C171D` / `#152830`), amber/teal accents, `Fredoka` + `Nunito` + `Rubik` typography, ambient glow/dot background, floating doodles, hand-drawn SVG icons, clock faces, avatar illustrations, the Lesson-6 hill/sea scene, question navigation pills and the results ring are all byte-preserved. The app shell embeds the document verbatim in a full-viewport iframe, exactly as the source project does.
- **Source Content Preserved:** The exam data block (`LESSONS` … `TOTAL_MARKS`) and the `<head>` (outside the stylesheet, which only gained an appended platform block) are byte-for-byte identical to the source — verified automatically in `src/__tests__/preservation.test.ts`, together with pinned SHA-256 hashes of **all 32 files** in `4th-Eng-L1-6`.
  - **10 questions · 55 items · 55 marks** covering Lessons 1–6 (*Nice to Meet You*, *Family and Appearance*, *Daily Routine*, *My House*, *School Subjects*, *Where I Live*): MCQ, matching, Arabic→English vocabulary (12 items), telling-the-time clocks, `is/are` grammar, an ordering task with partial credit, a picture scene and one reading passage.
  - **Zero Hints:** The token `hint` does not appear anywhere in the published exam (no `hint`/`hints` fields existed in the source data; the only occurrence was an internal CSS/JS identifier for the “Answered X of 55 items” progress label, renamed internally with **zero visual change**). All post-submission explanations, curriculum references and feedback are preserved.
  - **Confirmed Fixes:** none were needed — no clear spelling, grammar or answer-key errors were found in the source content, so nothing educational was altered (ambiguous content left untouched by policy).
  - **No Duplicated Content:** rendered item counts, numbering sequences (`1.`–`n.`), lesson group headers, ordering badges and navigation pills are asserted unique per question in `workflow.test.ts`.

## Platform Features

- **Responsive Mobile & Desktop Layout:** the source document's own responsive rules (breakpoints at 920/768/640 px) are preserved untouched; the iframe fills any viewport.
- **English LTR & Arabic RTL Support:** the page is LTR English; the 12 Arabic vocabulary prompts render inside `dir="rtl" lang="ar"` spans (`.arword`, `Rubik` font) exactly as in the source — audited by `arabicAudit` in the tests.
- **Student Name & Start Flow:** name-only welcome screen, `Start Exam` disabled until typed, timer starts on start.
- **Save & Restore Progress:** all storage is namespaced by `EXAM_ID` — `<EXAM_ID>:state`, `<EXAM_ID>:attempts`, `<EXAM_ID>:sound` — plus the pending queue `pending:<EXAM_ID>:<attemptId>`; state restores after refresh (answers, current question, timer) and a submitted state restores straight to the results screen.
- **Pre-Submission Review:** `Submit Exam` opens a review dialog listing all 10 questions with answered/partly/not-answered chips and answered counts, with jump-back links — **no answers, explanations or correctness are revealed** before confirming.
- **Grading, Partial Credit & Lesson Distribution:** 1 mark per item (55 total), spelling-normalized vocabulary with accepted alternatives and ignored capitalization/leading articles, per-position partial credit on the ordering question, unanswered = 0, and a **“Marks by lesson”** card (6 rows, Lessons 1–6) on the results screen plus the full per-question review with explanations after submission.
- **Downloadable UTF-8 TXT Report:** BOM (`\uFEFF`) + CRLF, student name, date, time taken, score, band feedback, every item's answer/correct answer/mark/explanation and teacher contact — same report as the source.
- **Teacher Gate:** password `somer173` unlocks the answer key, marking criteria, printable key and the local attempts log with per-attempt review/print (unchanged from the source).
- **Google Sheets Integration (`grade5-math-unit1` contract):**
  - Exact 12-field payload (`token`, `attemptId`, `examId`, `examTitle`, `studentName`, `startAt`, `submitAt`, `elapsedSec`, `summary`, `lessons`, `details`, `reportText`) sent via `POST` with `Content-Type: text/plain;charset=utf-8`.
  - Up to 3 attempts with `2000 ms` and `5000 ms` retry delays and a `30000 ms` per-attempt timeout (`AbortController`).
  - Failed or interrupted submissions are stored under `pending:<EXAM_ID>:<attemptId>` (also saved on `pagehide`/hidden tab), flushed automatically on next load (`retryPending()`), and can be manually resent from the results screen (**Resend to teacher**) reusing the **same `attemptId`**.
  - Status line on the results screen: *sending / delivered / not sent yet*.
  - Automated tests use **Mock Fetch exclusively** — no live request is ever sent from the test suite, and **live Google Sheets delivery is not claimed** without a real submission and confirmed receipt.

## Local Commands

```bash
cd grade-4-english-l1-to-l6
npm ci
npm run typecheck   # tsc --noEmit
npm test            # vitest run (45 tests, Mock Fetch only)
npm run build       # single-file bundle -> dist/index.html
```

See [`VERIFICATION.md`](./VERIFICATION.md) for full verification results, SHA-256 source-integrity hashes and environment caveats.
