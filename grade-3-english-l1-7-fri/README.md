# Grade 3 English L1-7-FRI

Standalone **Grade 3 → Semester 1 → English** assessment, adapted from the complete repository source folder `3rd-English-L1-7-FRI`.

| Field | Value |
|---|---|
| Exam title | `Grade 3 English L1-7-FRI` |
| Source folder | `3rd-English-L1-7-FRI` (preserved; excluded from build and deployment) |
| App folder / `EXAM_ID` | `grade-3-english-l1-7-fri` |
| Grade / Semester / Subject | Grade 3 · Semester 1 · English |
| Stable `addedAt` | `10-12-2026` (`DD-MM-YYYY`) |
| Teacher password | `somer173` (client-side convenience gate) |

## Source, design, and content

All **23 tracked source files** were reviewed. The source has no standalone HTML file or external image files: its original page structure is in the React components, its original stylesheet is `src/app/globals.css`, and its illustrations/maps are inline SVG and markup in `src/components/exam-ui.tsx`. The standalone copies the original CSS and exam/question components and preserves their colors, layout, responsive behavior, English LTR text, Arabic RTL vocabulary prompts, tables, diagrams, icons, and source question order. Adaptations provide standalone navigation and the requested platform features; the exam has not been restyled from another exam.

- **16 main questions, 100 answer parts, 100 marks** (one mark per part; verified from the source data, not assumed).
- All questions, prompt text, options, order, stimulus passages/timetable/map, answers, accepted forms, explanations, and marks are retained.
- No confirmed question-content or answer-key error required changing the source data. A malformed escaped Unicode character-filter in the copied answer input was fixed so English letters can be entered normally; question data was not rewritten.
- **Zero student-facing hints** existed in the source; none were added or removed from required question content. Post-submission explanations remain available.
- Free-text marking normalizes case and punctuation and honors listed valid variants; each one-mark part is scored independently. The final score stays out of 100 only because the verified source maximum is 100.

## Student and teacher features

- Responsive desktop/mobile interface retaining the original source styling.
- EXAM_ID-isolated local storage for answers, current attempt, attempt history, sound preference, pending submissions, and saved resend payload. Active work resumes after reload.
- Before-submission review lists each question and answered-part count, allows navigation back to edit, and does not expose answers or explanations.
- Results provide raw score, percentage, achievement band, question/part status, correct answers, and explanations; a UTF-8 TXT report can be downloaded.
- Teacher area uses password `somer173`, with source-question/answer review and locally saved attempt tools. It is a UI gate, not server-side security.

## Google Sheets

Uses the `grade5-math-unit1` payload contract: root fields `token`, `attemptId`, `examId`, `examTitle`, `studentName`, `startAt`, `submitAt`, `elapsedSec`, `summary`, `lessons`, `details`, and `reportText`. Submission uses `text/plain;charset=utf-8`, a 30-second per-attempt timeout, three attempts with 2s and 5s retry delays, local pending records under `pending:grade-3-english-l1-7-fri:<attemptId>`, automatic retry on app open, and a manual resend that reuses the saved attempt ID. The app reports success only after a positive endpoint acknowledgement. Automated checks use **Mock Fetch only**; no live Google Sheets delivery was verified.

## Build and checks

```sh
npm ci
npm run typecheck
npm test
npm run build
sha256sum -c grade-3-english-l1-7-fri/SOURCE_SHA256SUMS.txt  # from repository root
```

The standalone bundle is produced as `dist/index.html`. See [`VERIFICATION.md`](VERIFICATION.md) for the actual check results, scope, source hashes, and visual-check limitation.
