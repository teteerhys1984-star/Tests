# Verification — Grade 4 English Model A

Date: 18-12-2026 (UTC)

## Source review and integrity

- Source directory exists and contains **62 files**: React/TypeScript app and question bank, project/build files, local fonts and illustration, QA scripts/report, and desktop/mobile screenshots and print preview. File inventory and every source file were SHA-256 hashed; `SOURCE_SHA256SUMS.txt` records all 62 and the source tree remained unchanged during this work.
- The source app's own `QA-REPORT.md` documents the original question review and browser QA (20 questions × 3 branches, 60 marks, source tracing, answer alternatives, spelling and ambiguity review, teacher guide, 93/93 desktop, 28/28 mobile, 9/9 print/visual checks). The report was retained as the source's record; those browser checks were not rerun here.
- The bank contains 20 numbered questions and 60 unique scored branches; full-key and blank / partial scoring are covered by the new test suite. No `hint` fields exist in the question bank or student views; **0 hints removed**. No question content or answer key was edited; no confirmed source language corrections were necessary.
- Lesson allocations: Lesson 1: 3, Lesson 2: 2, Lesson 3: 8, Lesson 4: 8, Lesson 5: 2, Lesson 6: 5, Lesson 7: 2, Grammar: 30. They sum to 60. Each scored branch has one source attribution; `lessonOverlap()` is 0. Reporting and Sheets payload both use the shared `lessonTotals()` function, and the results screen displays these totals without adding marks to the exam total.
- English interface direction is LTR (document language English); the Arabic prompts alone have `lang="ar" dir="rtl"`. No global RTL layout is applied. The existing mobile and desktop source screenshots were inspected; no new browser/viewport automation ran in this environment.

## Implementation

- Registered as Grade 4 → Semester 1 → English with fixed `addedAt: "18-12-2026"`.
- New standalone project: `grade-4-english-l1l7-grammar-model-a-fri1812/`. All progress, attempt and mute keys are prefixed with its `EXAM_ID`.
- The original source folder is explicitly excluded in both `.github/workflows/deploy.yml` and `landing/scripts/build-exams.sh`; the new app is discovered as its own deployable project.
- Sheets payload follows the existing contract (`token`, attempt/exam identity, timing, `summary`, `lessons`, `details`, `reportText`), POSTs `text/plain;charset=utf-8`, uses a 30-second timeout, retries immediately / after 2 / after 5 seconds, saves failures as `pending:<EXAM_ID>:<attemptId>`, retries pending submissions on open, and preserves `attemptId` on retry.
- Google Sheets was tested only with a **Mock Fetch** in automated tests. A real Sheets delivery was **not** verified.
- Original visuals and source assets were copied into the standalone project. Styling was not replaced by a shared template; only exam identity, isolated storage, Sheets status and lesson-total reporting were added.

## Checks executed

- `npm test`: **5 tests passed** (bank shape/uniqueness/no hints, normalized/full/partial marking, lesson allocation, payload schema and mocked Sheets request). The source `qa-tests/marking-engine.cjs` was also run against the integrated bank: full score, blank score, 40/60 partial script, normalized answers, accepted vocabulary alternatives and word order all passed.
- `npm run build`: **passed**, generated one self-contained `dist/index.html`.
- `npx tsc --noEmit`: passed after removing an unused import.
- Full platform build: `bash landing/scripts/build-exams.sh` built **110 exam folders**, including this exam; `landing/generate.py _site` generated the full catalog. The target is published, appears once under Grade 4 → Semester 1 → English with the fixed date, and the original source folder is absent.
- Platform catalog tests: `landing/tests/test_generate.py` — **120/120 passed** against the generated full site. Deploy discovery/exclusion tests: `landing/tests/test_build_exams.py` — **6/6 passed** against the full site. Landing gate tests: `node landing/tests/gate.test.mjs` — **10/10 passed**.
- Full-site `landing/scripts/verify-site.py _site` ran 1,173 checks: **1,169 passed, 4 failed** due to EXAM_ID mismatches in four unrelated pre-existing exams (`5th-Arabic-spelling-All-Model-B-FRI1812`, `grade-4-english-curriculum1n5-exam-23-11-2026`, `grade-5-arabic-reading-comprehension-all-model-b-fri1812`, `grade-8-english-l1l6-model-a-fri1812`). The new exam passed its identity and catalog checks. A separate target-only smoke verification passed **191/191** checks.
- Browser-driven UI test on this newly integrated app: not run; the included source QA evidence is historical source evidence, not a claim of a new run.
- Real Sheets delivery: not run.
- `npm audit`: **0 vulnerabilities** after updating the project's development-only Vite/Vitest toolchain to patched releases.

## SHA-256 source integrity

Run `sha256sum -c grade-4-english-l1l7-grammar-model-a-fri1812/SOURCE_SHA256SUMS.txt` from repository root. All 62 source entries were recorded before app integration and rechecked unchanged after it.
