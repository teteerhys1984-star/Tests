# Grade 5 English L1-4-FRI

Independent exam app: **Grade 5 → Semester 1 → English**. Direct app path: `grade-5-english-l1-4-fri/`.
The local storage and submission keys use `grade-5-english-l1-4-fri`; they are isolated from NORM/NORM2/NORM3.

## Source and content

Source: `5th-English-1-4-FRI`. All 29 tracked source files were non-empty UTF-8 and matched the checked-out
source at intake; the source tree was not modified. The source SHA-256 manifest is
[`SOURCE_SHA256SUMS.txt`](SOURCE_SHA256SUMS.txt) and `sha256sum -c` passed for all 29 entries. The source
content is Next.js/React (router, API routes, database dependency) and was not run as-is; its exam content and
answer key were ported verbatim into this standalone app.

The exam has **16 questions (8 Curriculum + 8 Grammar, interleaved), 97 scored sub-questions and 100 marks**.
Lesson attribution uses 16 buckets with no overlap and no double counting:

- Curriculum: Lesson 1 · At School = **15**, Lesson 2 · Family = **9**, Lesson 3 · Daily Routines = **14**,
  Lesson 4 · The Five Senses = **14** (subtotal **52**; the 12 vocabulary parts are split 3+3+3+3 across the
  four units).
- Grammar: L1 = **6**, L2 = **2**, L3 = **4**, L4 = **3**, L5 = **3**, L6 = **6**, L7 = **6**, L8 = **6**,
  L16 = **3**, L17 = **3**, L18 = **3**, L19 = **3** (subtotal **48**).

There are no student-facing hints in the source; answer explanations are shown only after submission.
No source question, option, key, mark or order was changed.

## Student and teacher features

- Autosaves and restores the student name, answers, review phase and timing under this exam's storage namespace.
- Answer review before final submission; results and explanations appear only after submitting.
- Scores every source part, applies the source grade bands, shows question/lesson breakdowns and downloads a UTF-8 TXT report.
- Teacher gate (session-only), answer key, mark table and local attempt history with per-attempt TXT reports.
- Uses the source palette, card layout and interaction patterns; decorative artwork is inline SVG/CSS only.

## Verified outcomes

- Standalone TypeScript check passed; **19/19 Vitest tests** passed (structure, grading, lessons, report,
  submission contract); Vite production build passed (single-file `dist/index.html`, **496.73 kB / 235.30 kB gzip**);
  `npm audit` found **0 vulnerabilities**.
- Full deployment build passed with **85 exam app folders**; the raw `5th-English-1-4-FRI` source folder is
  skipped by both `.github/workflows/deploy.yml` and `landing/scripts/build-exams.sh` (and by the landing
  exclusion tests). `landing/exams.json` registers `grade-5-english-l1-4-fri` once (Grade 5, Semester 1,
  English, `addedAt: "10-12-2026"`).
- `python3 landing/tests/test_build_exams.py` — PASS; `python3 -m unittest discover -s landing/tests` — PASS,
  110 tests (9 skipped). The generated `_site/index.html` links the new app exactly once under
  Grade 5 → Semester 1 → English.
- `python3 landing/scripts/verify-site.py _site` reported **one unrelated existing failure**:
  `grade-4-english-curriculum1n5-exam-23-11-2026` has an `EXAM_ID` mismatch; unrelated to this exam and not changed.
- Tests use synthetic data only (a synthetic “Test Student” submission); no real student data was used.

## Google Sheets and local checks

The payload follows the `grade5-math-unit1` field contract. Requests use `text/plain;charset=utf-8`,
a 30-second per-attempt timeout, three attempts (2s then 5s delays), and exam-scoped pending storage.
Pending records retry automatically on app open; manual resend reuses the same `attemptId`.

`npm run typecheck`, `npm test` and `npm run build` run the standalone checks. The tests inject **Mock Fetch**
only. No live student submission was made and no row arrival in Google Sheets was independently verified; the
app reports only an endpoint acknowledgement. No browser executable was available in the workspace, so no
browser-based visual inspection is claimed. See [`VERIFICATION.md`](VERIFICATION.md) for the full record.
