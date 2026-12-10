# Grade 5 English L1-4-FRI verification record

## Source intake and provenance

- Source directory: `5th-English-1-4-FRI`; immutable target ID: `grade-5-english-l1-4-fri`; visible title: `Grade 5 English L1-4-FRI`.
- All 29 tracked source files were enumerated, non-empty and UTF-8. The SHA-256 manifest is
  [`SOURCE_SHA256SUMS.txt`](SOURCE_SHA256SUMS.txt); `sha256sum -c` reported no mismatches.
- The source was treated as read-only throughout: `git status -- 5th-English-1-4-FRI` reports no modifications.
- The source is a Next.js application (router pages, API routes, Drizzle/db dependency). It is **not** standalone-runnable
  and was not executed; its exam content (`content.ts`), answer key (`keys.ts`), grading rules, types and report logic
  were ported into this standalone Vite + React + TypeScript app unchanged.
- Task constraint respected: no source exam files were modified, moved or renamed.

## Content audit

- The source declares **16 questions and 100 marks**; all **97 independently scored parts total exactly 100**.
- `EXAM_ORDER` has 16 unique ids; meta categories are exactly 8 Curriculum + 8 Grammar, interleaved (max run of one category = 2).
- Lesson attribution uses 16 buckets (4 curriculum units + 12 grammar lessons). Curriculum subtotal **52**
  (15/9/14/14), grammar subtotal **48** (6/2/4/3/3/6/6/6/3/3/3/3). The 12 vocabulary parts are split 3+3+3+3
  across the four curriculum units via the answer-key `source` field. `lessonOverlap()` returns **0** and
  `lessonTotals()` throws on any duplicate counting, so no mark is counted twice.
- Content leak scan: no student-facing hint/clue/answer-revealing placeholder text in `content.ts`; UI
  placeholders are neutral (“Type your answer here”, “Tap the words below in the correct order.”).

## Standalone checks (this environment)

- `npm install` — OK (node v22.22.3, npm 10.9.8).
- `npm run typecheck` — PASS, zero errors.
- `npm test` — PASS, **2 files, 19 tests** (`tests/exam.test.ts`: structure, key validity, perfect-sheet = 100,
  empty = 0, accepted alternatives, exact partial-mark credits, named wrong-answer rejections, lesson split,
  report text; `tests/submission.test.ts`: payload contract, content type, 30s timeout, 3 attempts with 2s/5s
  delays, isolated pending replay, manual resend with the original `attemptId`).
- `npm run build` — PASS, single-file `dist/index.html` **496.73 kB** (**235.30 kB gzip**) via vite-plugin-singlefile.
- `npm audit` — **0 vulnerabilities**.

## Registry and deployment checks

- `landing/exams.json` — `grade-5-english-l1-4-fri` registered once (Grade 5, Semester 1, English,
  `addedAt: "10-12-2026"`).
- `.github/workflows/deploy.yml` and `landing/scripts/build-exams.sh` — both now exclude the source folders
  `5th-English-1-4-FRI` and `8th-English-L1-4-FRI` (the latter pre-existing on main); deploy skips reported 63 folder exclusions.
- `bash landing/scripts/build-exams.sh` — PASS, **85 exam folders** built and staged; raw source folder was skipped.
  `python3 landing/generate.py _site` — PASS, generated page links `./grade-5-english-l1-4-fri/` exactly once under
  الصف الخامس ← الفصل الأول ← اللغة الإنجليزية.
- `python3 -m unittest discover -s landing/tests` — PASS, **110 tests, 9 skipped**. Landing exclusion tests were
  extended to cover the new source folder.
- `python3 landing/scripts/verify-site.py _site` — **947/948 OK** with one unrelated pre-existing failure:
  `grade-4-english-curriculum1n5-exam-23-11-2026` has an `EXAM_ID` mismatch in its built inline bundle; unrelated
  to this exam and left unchanged.

## Google Sheets and visual verification limits

- The submission tests use **Mock Fetch only**; they exercise the `grade5-math-unit1` payload contract,
  `text/plain;charset=utf-8`, a 30-second per-attempt timeout, three attempts with 2s/5s delays, exam-isolated
  pending storage/replay, and manual resend reusing the original `attemptId` and report.
- **No live student submission was made and no row arrival in Google Sheets was independently verified.**
  An endpoint acknowledgement is not represented as confirmed spreadsheet delivery.
- Tests use synthetic data only (a synthetic “Test Student” submission); no real student data was used.
- No browser executable or browser automation package was available in the workspace.
  **No browser-based visual inspection is claimed.**
