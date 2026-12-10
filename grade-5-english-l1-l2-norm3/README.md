# Grade 5 English L1 L2-NORM3

Independent exam app: **Grade 5 → Semester 1 → English**. Direct app path: `grade-5-english-l1-l2-norm3/`.
The local storage and submission keys use `grade-5-english-l1-l2-norm3`; they are isolated from NORM and NORM2.

## Source and content

Source: `5th-English-L1-2-Norm3`. All 21 GitHub source files were non-empty, readable UTF-8 and matched the checked-out Git blobs. The source builds successfully. It contains no raster/image assets; its decorative art is CSS and inline SVG. Source hashes are recorded in [`SOURCE_SHA256SUMS.txt`](SOURCE_SHA256SUMS.txt), and the validation record is in [`VERIFICATION.md`](VERIFICATION.md).

The exam has **10 questions, 42 parts and 100 marks**. Source-based lesson totals are **45** for Unit 1 · At School and **55** for Unit 2 · Family. Question 1’s 12 vocabulary parts are split 6 + 6 by lesson; no marks overlap or count twice. There were no student-facing hints in the source. The answer key was corrected where the source accepted a duplicated “got”, possessives without required apostrophes, or an invalid doubled family term. One mixed-language typo in an Arabic source instruction was also corrected.

## Student and teacher features

- Autosaves and restores the student name, answers, review phase and timing under this exam’s storage namespace.
- Includes an answer review before final submission; correct answers and explanations are shown only on the results screen.
- Scores every source part, applies the required grade bands, shows lesson/question/part breakdowns and downloads a UTF-8 TXT report.
- Includes the source-style teacher gate, answer key, mark table and local attempt history.
- Uses the original source palette, fonts, cards, spacing, icons and responsive layout; no NORM/NORM2 stylesheet was reused.

## Verified outcomes

- Standalone TypeScript check passed; **13/13 Vitest tests** passed; Vite production build passed (single-file HTML, 320.43 kB / 93.03 kB gzip); `npm audit` found **0 vulnerabilities**.
- NORM regression tests passed (5/5), and NORM2 regression tests passed (10/10).
- Full deployment build passed with **79 exam apps**. The generated landing page registered Norm3 exactly once; its route/source-folder exclusion checks passed (6/6). Landing-generator tests passed (100/100) and the unchanged platform gate tests passed (10/10).
- `verify-site.py _site` reported one unrelated existing `EXAM_ID` mismatch in `grade-4-english-curriculum1n5-exam-23-11-2026`; all Norm3 checks passed. That unrelated exam was left untouched.
- No browser was available for visual inspection. Tests use synthetic data and Mock Fetch only; no real Google Sheets delivery was verified.

## Google Sheets and local checks

The payload follows the `grade5-math-unit1` field contract. Requests use `text/plain;charset=utf-8`, a 30-second per-attempt timeout, three attempts (2s then 5s delays), and exam-scoped pending storage. Pending records retry on app open; manual resend reuses the same `attemptId`.

`npm run typecheck`, `npm test` and `npm run build` run the standalone checks. The tests inject **Mock Fetch** only. No live student submission was made and no row arrival in Google Sheets was independently verified; the app reports only an endpoint acknowledgement.
