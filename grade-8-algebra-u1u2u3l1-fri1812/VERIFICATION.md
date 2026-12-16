# Verification — Grade 8 Algebra U1U2U3L1-FRI1812

**Date:** 16-12-2026  
**Source folder:** `8th-Algebra-U1U2U3L1-FRI1812` (kept unchanged)  
**Exam ID:** `grade-8-algebra-u1u2u3l1-fri1812`

## Source verification

- The source folder exists in the repository at the branched-from commit and contains **30 files** (392 KB). Complete file inventory and SHA-256 digests are in [`SOURCE_SHA256SUMS.txt`](SOURCE_SHA256SUMS.txt).
- Reviewed the source app/data, HTML, CSS, TypeScript grading, reporting, storage, and UI, plus `scripts/verify.ts`.
- The separate published project folder is `grade-8-algebra-u1u2u3l1-fri1812`. `8th-Algebra-U1U2U3L1-FRI1812` is added to the exclusion list in both `.github/workflows/deploy.yml` and `landing/scripts/build-exams.sh`, and to `EXCLUDED_SOURCE_DIRS` in `landing/tests/test_build_exams.py`.

## Content and grading review

- **15** questions in original order, each with three branches (أ / ب / ج) → **45 branches**, **77 scored parts**, **100 total marks** (unchanged). Per-question marks: 7, 5, 8, 6, 6, 8, 7, 5, 7, 8, 6, 7, 5, 7, 8.
- Corrected one confirmed error in the key (`src/data/key.ts`, q14b "common mistakes"): the mis-signed line `E=12-36-16=-40` was replaced by `E=12-36+16=-8 (نسيان إشارة الحد الأخير)`. The graded answer key, marks, accepted forms, and partial-credit rules were otherwise left intact.
- Equivalent answer forms (fractions, powers, radicals, decimals with Arabic/Latin digits, standard form) and step-based partial credit remain as implemented in the original grading engine (`src/lib/mathExpr.ts`, `src/lib/grade.ts`).
- Removed **pre-answer hints** while keeping all givens and symbols:
  - 27 `مثال على الكتابة: …` format-example placeholders in `src/data/questions.ts`.
  - 3 strategy/format hints embedded in prompts/stems (`استفد من علاقة B بـ A`, `يمكنك الاختصار قبل الضرب`, `يمكنك كتابة 0.0049 = 49/10000`).
  - 3 method-coaching phrases neutralised (q1a `لنعرف…نحسب الخارج`, q6 stem `تأمّل الأسس ثم أجب`, q14a `نعوّض…أولاً`).
- All solutions, rules, and explanations remain and are shown only after submission.

## Technical and platform checks

- `npx tsc --noEmit` — passed (exit 0).
- `npx --yes tsx scripts/verify.ts` — passed: **100/100** sample answers correct (45 branches correct), **699** KaTeX expressions rendered with strict error checking, **3812 checks, 0 failures**.
- `npx --yes tsx tests/submit.ts` — passed: payload has the 12 top-level keys, 11 `summary` keys, 77 `details`, `lessons` max sums to 100, `Content-Type: text/plain;charset=utf-8`, 3 identical POST bodies, `[2000,5000]` ms delays, `{ok:true}`/`{duplicate:true}` only, HTML/`{ok:false}` rejected, pending saved under `pending:<EXAM_ID>:<attemptId>`, flush reuses the same `attemptId` + current token, other-exam pending keys untouched.
- `npm run build` — passed; single-file `dist/index.html` (~1.12 MB).
- `python3 -m unittest discover -s landing/tests -p 'test_generate.py'` — 108 tests run, OK (8 skipped: environment-dependent). New `Grade8AlgebraU1U2U3L1Fri1812Index` class passes (card under Grade 8 → Semester 1 → Mathematics, title, `data-added-at="16-12-2026"`, source excluded).
- `python3 landing/tests/test_build_exams.py` — 6 tests run, OK (1 skipped requiring a prebuilt `_site`).
- Focused generated-index check: with the built artifact placed under `_site/grade-8-algebra-u1u2u3l1-fri1812/`, `landing/generate.py` produced a card under الرياضيات — الصف الثامن, الفصل الأول with the exact title, `data-added-at="16-12-2026"`, and no mention of the source folder.
- No browser-based visual inspection was performed; this report does not claim browser rendering was inspected. Visual design was retained from the source files.

## Google Sheets status

The payload root and nested fields follow the established `grade5-math-unit1` contract (same endpoint and token as the reference exam). Tests use **Mock Fetch only** and verify request encoding, acknowledgement handling (`ok:true` / `duplicate:true`), timeout configuration, retry timing, pending storage, and resend by `attemptId`. **No live request was made, and actual Google Sheets receipt has not been verified.**

## Source fingerprints

- `SOURCE_SHA256SUMS.txt` — SHA-256 for all 30 source files.
- SHA-256 of `SOURCE_SHA256SUMS.txt`: `9b50cc99653e1df77c387d499e73451b86728b606848d4953b35d4eb5e5f4482`

## Index metadata

`landing/exams.json` override for `grade-8-algebra-u1u2u3l1-fri1812`: grade 8, semester 1, subject `math`, title `Grade 8 Algebra U1U2U3L1-FRI1812`, fixed `addedAt` `16-12-2026` (DD-MM-YYYY).
