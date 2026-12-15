# Verification — Grade 8 Algebra Unit 3-REV

**Date:** 15-12-2026  
**Source folder:** `8th-Algebra-Unit2-Review` (kept unchanged)  
**Exam ID:** `grade-8-algebra-unit-3-rev`

## Source verification

- The source folder exists in the checked-out GitHub repository at the branched-from commit and contains 26 tracked files; the working tree contains all 26. The complete file inventory and SHA-256 digests are recorded in [`SOURCE_SHA256SUMS.txt`](SOURCE_SHA256SUMS.txt).
- Reviewed the source app/data, HTML, CSS, TypeScript grading and results/teacher UI, package/build scripts, and all source assets. The two JPEG assets are present and copied exactly. Source `src/index.css` is byte-identical to the standalone copy.
- The separate published project folder is `grade-8-algebra-unit-3-rev`. `8th-Algebra-Unit2-Review` is excluded in both deployment and the local exam build script; the build-exclusion test passes.

## Content and grading review

- **15** questions in original order: 6 multiple-choice, 5 fill-in questions with 8 blanks, and 4 multi-part problems with 9 parts.
- **23 scored branches** (6 + 8 + 9); **100 total marks**, unchanged. The original MCQ key is `ACBBBB`.
- Rechecked the exponent/root/geometry calculations and all stored accepted answers. The existing mathematical prompts and answer key require no change.
- Corrected an invalid step-matching token (`1212^9`) and tightened overly broad step-matching fallbacks that could award work credit for an isolated result (notably the equation-solving and volume/perimeter parts). A regression test now rejects isolated `72`, `1212^9`, and `384` as substitutes for the required working. Partial marks remain available for supported, meaningful work; question 15's two correct area steps without factoring now receive 9/18, rather than credit for an unrelated `9x` substring.
- Removed **5** pre-answer hints/prompts: three section-level tips, one input-format tip, and one step-field placeholder. No problem data or mathematical symbols were removed. Post-submission solutions and feedback remain.

## Technical and platform checks

- `npm run typecheck` — passed.
- `npm test` — **7/7 Vitest tests passed**, including full-score grading, source counts/key, equivalent answer formats, payload schema, mock response handling, retry timing, automatic pending resend, and pending storage.
- `npm run verify:source` — passed: 15 question order, source marks, 100-point full score, blank submission, partial credit, report, all 120 tested KaTeX expressions, and the question/branch/key checks.
- `npm run build` — passed; produced the standalone single-file `dist/index.html` (3,777.43 kB).
- `python3 -m unittest discover -s landing/tests -q` — **112 tests run (103 passed, 9 skipped)**; the new index placement/date/title and source exclusion checks passed. Skips are existing tests that require a complete prebuilt `_site` or optional environments.
- `npm audit` — 0 vulnerabilities after upgrading the standalone app's KaTeX dependency to 0.18.2; tested all 120 math expressions after the upgrade.
- A focused generated-index check using the built exam artifact confirmed the exact title and exam route appear in the index under Grade 8 / Semester 1 / Mathematics, and the source-folder route is absent.
- No browser-based visual inspection was performed. Visual design was retained from the source files; this report does not claim browser rendering was inspected.

## Google Sheets status

The payload/root and nested fields match the established `grade5-math-unit1` contract. Tests use **Mock Fetch only**: they verify request encoding, explicit server acknowledgement handling, timeout configuration, retry timing, and storage. **No live request was made, and actual Google Sheets receipt has not been verified.** The student UI reports success only when a readable server response includes `ok: true` or `duplicate: true`; otherwise it keeps the attempt pending.

## Source fingerprints

- SHA-256 manifest: `17237639d257a57c32ecbb4ad7a126886192d3816d308a7a87b7248a0c08cd50` (`SOURCE_SHA256SUMS.txt`)
- Manifest contains SHA-256 entries for all 26 source files.

## Index metadata

`landing/exams.json` registers the exact exam title with grade 8, semester 1, Algebra's existing Mathematics subject category, and fixed `addedAt` value `15-12-2026` (`DD-MM-YYYY`).
