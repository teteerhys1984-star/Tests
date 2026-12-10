# Grade 4 English L1-7-FRI

Standalone interactive English exam (Grade 4, Semester 1) built as a Vite + React + TypeScript single-file app.

## Exam metadata

- **Exam title:** Grade 4 English L1-7-FRI
- **EXAM_ID:** `grade-4-english-l1-7-fri`
- **Folder:** `grade-4-english-l1-7-fri/`
- **Grade / Semester / Subject:** Grade 4 / Semester 1 / English
- **Source folder (reference, not published):** `4th-English-L1-7-FRI/`
- **Platform reference:** `grade5-math-unit1` (submission contract / Vite SPA pattern)

## Content

- 16 main questions (8 curriculum + 8 grammar), 100 sub-parts, **100 marks total** (1 mark per part).
- Content ported faithfully from `4th-English-L1-7-FRI/src/lib/exam/bank.ts`.
- Only intentional content-facing change: removed student-facing hints (see VERIFICATION.md).
- Explanations/feedback remain and are shown after submission (and in the teacher area).

## Features

- Original visual design preserved (source `globals.css` + component structure ported).
- Responsive layout (mobile + desktop).
- Isolated localStorage progress save/restore (`grade-4-english-l1-7-fri:state:v1`).
- Pre-submit review screen (shows answered/unanswered parts per question before final submit).
- Final detailed result: score, percentage, grade label, per-part correct answer and explanation.
- Downloadable TXT report.
- Teacher portal (password: `somer173`) with question bank, answer key, marking guide, printable exam/key, and local attempt list.
- Google Sheets submission contract aligned with `grade5-math-unit1` (text/plain, 30s timeout, 3 attempts with 2s/5s backoff, pending queue `pending:grade-4-english-l1-7-fri:<attemptId>`, auto-retry on open, manual resend with same attemptId).

## Run / build

```bash
npm install
npm run typecheck
npm run test
npm run build
```

Build output: `dist/index.html` (single-file).
