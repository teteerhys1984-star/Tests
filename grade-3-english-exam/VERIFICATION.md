# Verification Report — Grade 3 English-EXAM

- **Exam ID:** `grade-3-english-exam`
- **Title:** `Grade 3 English-EXAM`
- **Source folder:** `3rd-English` (preserved untouched, excluded from Pages build in `.github/workflows/deploy.yml`)
- **Date:** `27-12-2026`
- **Branch:** `arena/dffbffcb-tests`

## 1. Source Verification
- `3rd-English` verified with **30 files** (including 7 `.jpg` image assets).
- No question hints were present in the source; 0 hints removed.
- All original layout, colors, typography, illustrations, passages, questions, answer keys, explanations, and marking rules preserved verbatim.

## 2. Structure & Mark Allocation
- **7 questions**, **14 subparts (A & B each)**, **52 items** (53 input blanks counting 5A's 4 blanks).
- **Total marks:** `100`
  - Q1: 1A=5, 1B=8 (13)
  - Q2: 2A=9, 2B=6 (15)
  - Q3: 3A=8, 3B=9 (17)
  - Q4: 4A=4, 4B=8 (12)
  - Q5: 5A=4, 5B=6 (10)
  - Q6: 6A=8, 6B=8 (16)
  - Q7: 7A=8, 7B=9 (17)
- Exactly one reading passage ("TV time", Lesson 7).

## 3. English Language Accuracy Audit
- Verified spelling, capitalization, punctuation, grammar, Grade 3 vocabulary, reading comprehension alignment, MCQ uniqueness, time parsing variants, and partial credit rules.
- No confirmed language or answer-key errors required modification.

## 4. Platform & Google Sheets Integration
- All `localStorage` keys isolated with `grade-3-english-exam:` prefix.
- Teacher password default: `somer173`.
- Registered in `landing/exams.json` under Grade 3 → Semester 1 → English with `addedAt: "27-12-2026"`.
- Google Sheets submission (`src/lib/submit.ts`) matches `grade5-math-unit1` contract:
  - `Content-Type: text/plain;charset=utf-8`
  - Payload fields: `token, attemptId, examId, examTitle, startAt, submitAt, elapsedSec, summary, lessons, details, reportText, studentName`
  - 30-second timeout, 3 attempts with 2s / 5s backoff
  - Failed payloads stored under `pending:grade-3-english-exam:<attemptId>`
  - Automatic retry on next load + manual resend using the same `attemptId`
- **Google Sheets live delivery:** Not performed with real student data (no live submission receipt claimed).

## 5. Checks Run
| Check | Result |
| --- | --- |
| `npx tsc --noEmit` | PASS (0 errors) |
| `npm run build` (single-file) | PASS (`dist/index.html`, 377.58 kB) |
| `tests/qa.ts` (via esbuild + node) | PASS (`ALL PASSED`) |
| `landing/generate.py` | PASS (1 exam in Grade 3 / Semester 1 / English) |
| Source exclusion in `deploy.yml` | PASS (`3rd-English` added to skip list) |
| SHA-256 source integrity (`3rd-English`) | PASS (unchanged) |
| Browser visual inspection | SKIPPED (no Playwright/browser check executed in this fast pass) |
