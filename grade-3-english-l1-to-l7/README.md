# Grade 3 English L1-7 (`grade-3-english-l1-to-l7`)

Standalone interactive English examination for **Grade 3 · Semester 1 · Unit 1, Lessons 1–7**, built from the repository source folder `3rd-Eng-L1-7` and published under `/Tests/grade-3-english-l1-to-l7/`.

## Platform Metadata

| Field | Value |
|---|---|
| Source folder | `3rd-Eng-L1-7` (unchanged; excluded from `_site` build/deployment) |
| App folder / `EXAM_ID` | `grade-3-english-l1-to-l7` |
| Exam title | `Grade 3 English L1-7` |
| Grade / Semester / Subject | Grade `3` · Semester `1` · Subject `english` |
| `addedAt` | `04-12-2026` (fixed in `landing/exams.json` and `<meta name="exam-added-at">`) |
| Teacher password | `somer173` (client-side UI lock only) |

## Design & Content Preservation

- **Original Visual Identity Preserved:** Deep night palette (`#0a0f1e` / `#101830` / `#17223f`), warm amber accents (`#ffb648`), `Baloo 2` + `Nunito` + `Baloo Bhaijaan 2` typography, layered radial/dot ambient background, floating decorative exam cards, custom SVG icons (`icons.tsx`), and all five custom stimulus panels (`Sunshine School` map, weekly timetable, Lesson 6 flower frequency scale, TV likes chart, and `Adam's Week` reading passage) are preserved verbatim from `3rd-Eng-L1-7`.
- **Source Content Preserved:** `src/exam/data.ts`, `src/index.css`, `src/exam/icons.tsx`, `src/exam/ui.tsx`, `src/exam/Welcome.tsx`, and `src/exam/Teacher.tsx` are byte-for-byte identical to `3rd-Eng-L1-7`.
  - **10 main questions · 56 subparts · 56 marks · 40-minute timer** covering Lessons 1–7 (*Back to School*, *School Subjects*, *My Lovely School*, *My Five Senses*, *Revision 1*, *My Daily Routine*, *TV Programmes*).
  - **Zero Hints:** Source data contains no `hint`/`hints` fields (verified automatically in `src/__tests__/preservation.test.ts`), and no hints were added. All post-submission explanations and curriculum references are preserved.
  - **Confirmed Formatting Fix:** In Question 8 (*Vocabulary Translation*, 14 items), post-submission breakdown and TXT report labels now use numeric indices (`1.`–`14.`) matching the exam view instead of `a)`–`n)`. No educational content, choices, or answer keys needed alteration.

## Platform Features

- **Responsive Mobile & Desktop Layout:** Preserves the source responsive layout, preventing iOS input zoom on small screens and enabling horizontal scrolling for wide tables.
- **English LTR & Arabic RTL Support:** Main interface and English inputs render `dir="ltr" lang="en"`; Question 8 Arabic vocabulary prompts render `dir="rtl" lang="ar"` with `Baloo Bhaijaan 2`.
- **Save & Restore Progress:** Isolated under `grade-3-english-l1-to-l7:*` keys (`current`, `history`, `prefs`, `teacher`) and `pending:grade-3-english-l1-to-l7:*` so state never collides with other exams. Restores student name, answers, current question, and remaining timer across page reloads.
- **Pre-Submission Review Modal:** Clicking **Review Answers** or **Submit Exam** opens a review dialog showing answered/unanswered counts and per-question jump buttons without revealing answers or explanations before final confirmation.
- **Grading, Partial Credit & Lesson Distribution:** 1 mark per subpart (56 total), case/article/punctuation-normalized vocabulary checking with accepted spelling variants, per-question partial credit, unanswered tracking, and a **Lesson Distribution (Lessons 1–7)** card in both the Results screen and TXT report.
- **Downloadable UTF-8 TXT Report:** Includes BOM (`\uFEFF`), student name, timestamps, score, band, lesson distribution, every subpart's student answer, correct answer, mark, and explanation.
- **Google Sheets Integration (`grade5-math-unit1` Contract):**
  - Exact 12-field payload (`token`, `attemptId`, `examId`, `examTitle`, `studentName`, `startAt`, `submitAt`, `elapsedSec`, `summary`, `lessons`, `details`, `reportText`) sent via `POST` with `Content-Type: text/plain;charset=utf-8`.
  - Up to 3 attempts with `2000 ms` and `5000 ms` retry delays and a `30000 ms` per-attempt timeout.
  - Failed or interrupted submissions are stored under `pending:grade-3-english-l1-to-l7:<attemptId>`, flushed automatically on next load (`retryPending`), and can be manually resent from the Results banner (**Resend Result**) reusing the same `attemptId`.
  - Automated tests use **Mock Fetch** exclusively — no live requests are sent during testing.

## Local Commands

```bash
cd grade-3-english-l1-to-l7
npm ci
npm run typecheck   # tsc --noEmit
npm test            # vitest run (23 tests, Mock Fetch only)
npm run build       # single-file bundle -> dist/index.html
```

See [`VERIFICATION.md`](./VERIFICATION.md) for full verification results, SHA-256 source integrity hashes, and environment caveats.
