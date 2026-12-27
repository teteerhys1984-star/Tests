# Verification Report — Grade 4 English-EXAM

- **Exam ID:** `grade-4-english-exam`
- **Title:** `Grade 4 English-EXAM`
- **Source folder:** `4th-English` (preserved untouched, excluded from the Pages build)
- **Date:** `27-12-2026`
- **Branch:** `arena/6ed5de56-tests`

## 1. Source Verification

- `4th-English` verified as a complete Vite/React single-page application (no
  separate question/answer files — questions, answer keys, explanations, and
  grading logic are embedded in `src/examData.ts`, `src/utils/marking.ts`, and
  the component tree).
- **21 files inspected** (all source/config files). The source contains no
  external image assets — every illustration (street map, mini diagrams,
  compass rose) is inline SVG in `src/components/maps.tsx`, so no asset recovery
  was needed.
- No essential source content was missing; nothing was invented.

## 2. Structure & Mark Allocation

- **7 questions**, **14 subparts (A + B each)**, **50 items**, **100 total marks**.
- Mark allocation (sums to 100):
  - Q1 L7: 1A=8, 1B=6 (14)
  - Q2 L9: 2A=6, 2B=8 (14)
  - Q3 L5: 3A=8, 3B=6 (14)
  - Q4 L10: 4A=8, 4B=6 (14)
  - Q5 L8: 5A=8, 5B=8 (16)
  - Q6 L6: 6A=8, 6B=6 (14)
  - Q7 L8: 7A=8, 7B=6 (14)
- Exactly one reading passage (Question 5 — "Jenny's town", Lesson 8).
- Every item is worth 2 marks; Q4B splits 1+1 across `be` + `-ing`.

## 3. Hints Removed

- **3 hints removed** — the verb hints in Question 4 Part B
  (`sit`, `send`, `take`) shown to students as "Use: <hint> + -ing".
- Also removed the now-unused `hint` interface fields (`FillItem.hint`,
  `FillDoubleItem.hint`) and the teacher-area hint display.
- All explanations and post-answer feedback retained. The only remaining
  occurrence of the word "hints" is a teacher-only descriptive phrase in a
  `workbookPattern` string (metadata about the source workbook, not a displayed
  hint), which was left unchanged.

## 4. English Language Accuracy Audit

- Spelling, capitalization, punctuation, grammar, and Grade-4 vocabulary checked
  across all 50 items and the reading passage.
- Singular/plural and subject-verb agreement (Q1A present simple: I read,
  Sami loves playing, mother cooks, Rami takes).
- Prepositions (Q6A: in a city, on a farm, by the river, in a village).
- `-ing` spelling rules (Q4A: surf→surfing, write→writing, chat→chatting).
- Present continuous `be + -ing` (Q4B).
- Reading comprehension: every 5A/5B answer verified against the passage
  (south of Britain, walking around the city every morning, museum "old things
  from the past", cinema "between the museum and the post office", school next
  to house, crowded in the evening, library behind the park, library reason).
- MCQ answer keys: each intended answer is valid and unambiguous.
- Typed/word-bank answers accept case/space variants (verified in grading tests).
- Partial credit (Q4B 1+1, ordering 1 if first word correct) verified.
- Question totals and mark allocation verified (100/100, 14/14 subparts).
- **No genuine language, content, or answer-key errors required correction.**
  No source sentences were rewritten.

## 5. Platform & Google Sheets Integration

- All `localStorage` keys isolated under `grade-4-english-exam:*`
  (answers, student-name, submitted, result, attempts, muted, question,
  attempt-id, start-at, submit-at).
- Teacher password convention: `somer173` (unchanged from source).
- Registered in `landing/exams.json` under **Grade 4 → Semester 1 → English**
  with `title: "Grade 4 English-EXAM"`, `addedAt: "27-12-2026"`.
- `generate.py` indexing verified: the exam appears under
  `view-exams-4-s1-english` / `view-sem-4` with the correct title and date.
- Google Sheets submission (`src/utils/submit.ts`) matches the `grade5-math-unit1`
  contract:
  - `Content-Type: text/plain;charset=utf-8`
  - Payload fields: `token, attemptId, examId, examTitle, startAt, submitAt,
    elapsedSec, summary, lessons, details, reportText, studentName`
  - 30-second timeout, 3 attempts with 2s / 5s backoff
  - Failed payloads stored under `pending:grade-4-english-exam:<attemptId>`
  - Automatic retry on next load + manual resend (results page + teacher
    **Sheets** tab) reusing the same `attemptId`
- **Google Sheets live delivery:** Not performed with real student data. Only
  Mock Fetch was used in automated tests; no live submission receipt is claimed.

## 6. Corrections Documented

1. **Removed 3 question hints** (Q4B verb hints) and their interface/display
   plumbing, as permitted.
2. **Isolated all `localStorage` keys** under `grade-4-english-exam:` (the
   source used a non-isolated `g4-english-exam-*` prefix).
3. **Added Google Sheets submission** integration (the source had none).
4. **Fixed a pre-existing build-exclusion inconsistency:** `3rd-English` was in
   the `deploy.yml` skip list but missing from `landing/scripts/build-exams.sh`
   and `EXCLUDED_SOURCE_DIRS`, which made `test_real_repository_folder_discovery_parity`
   fail on `main`. Added `3rd-English` to both so the three lists are consistent.
   Added `4th-English` to all three lists (source folder exclusion for the new exam).

## 7. Checks Run

| Check | Result |
| --- | --- |
| `npx tsc --noEmit` | PASS (0 errors) |
| `npm run build` (single-file) | PASS (`dist/index.html`, 352.82 kB) |
| `tests/qa.ts` (grading/answer-key, via esbuild + node) | PASS (`ALL PASSED`) |
| `tests/submit.test.ts` (Mock Fetch contract, via esbuild + node) | PASS (`ALL PASSED`) |
| `landing/tests/test_generate.py` | PASS (143 tests, OK, 8 skipped) |
| `landing/tests/test_build_exams.py` | PASS (6 tests, OK, 1 skipped — `_site` based, see below) |
| `landing/generate.py` focused `_site` indexing | PASS (Grade 4 → Semester 1 → English, title + addedAt present) |
| Source exclusion in `deploy.yml` + `build-exams.sh` | PASS (`4th-English` skipped; parity test green) |
| SHA-256 source integrity (`4th-English`) | PASS (21 files unchanged) |
| Browser visual inspection (mobile/desktop) | SKIPPED — no browser/Playwright tooling in this environment |

Note: `RealBuiltSiteExclusion.test_*` is skipped unless a full `_site/` is built
for the whole repository. A focused `_site` containing the new exam was generated
and inspected directly to confirm indexing; the full all-exams production build
runs in CI (`.github/workflows/deploy.yml`).

## 8. Google Sheets Status

- **Mock Fetch:** Used for all automated tests (`tests/submit.test.ts`) —
  payload contract, headers, 3-attempt retry, pending save/clear, and auto-retry
  all verified.
- **Actual delivery:** Not performed. No real student data was submitted and no
  live receipt is claimed.

## 9. Source Integrity

- SHA-256 manifest of all 21 `4th-English` files computed before and after the
  build. Identical — the source folder was not modified.

## 10. PR

- **Branch:** `arena/6ed5de56-tests`
- **PR:** (created against `main`; not merged)
