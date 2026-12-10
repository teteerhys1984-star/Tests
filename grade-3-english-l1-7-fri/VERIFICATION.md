# Verification — Grade 3 English L1-7-FRI

Date recorded: **10-12-2026** (UTC).

## Source verification

- GitHub `origin/main` pointed to the checked-out base commit `1f4d7e3f4471bd6bb448b1c7f8c669d597d51e84` at inspection; `3rd-English-L1-7-FRI` contained **23 tracked files**, all present and reviewed. No separate image/font/media assets were present. There is no standalone source HTML file: original structure is supplied by the Next/React components and `src/app/globals.css`; map/book artwork is inline SVG. The source directory itself remains unmodified.
- The copied standalone stylesheet `src/index.css` is byte-for-byte identical to source `src/app/globals.css`; the standalone question data is byte-for-byte identical to source `src/lib/exam-data.ts`.
- `SOURCE_SHA256SUMS.txt` contains SHA-256 entries for all 23 source files; `sha256sum -c` passed for every entry. Manifest SHA-256: `2b3a7ac7d39889c06006a0055827b4735131e83542dbaa6f2271116f848c2608`.

## Content and grading reconciliation

- Source and standalone data agree on **16 ordered questions, 100 answer parts, and 100 total marks**. Each part is worth one mark. Vitest checks the ordered question IDs, part count, total marks, and that each answer key matches one accepted response after the same case/punctuation normalization used by the grader.
- The reading dialogue, timetable, inline school map, item prompts/options/answers, accepted alternatives, explanations, marks, and question order are retained. No confirmed educational/content or answer-key error was found; source question data was not edited.
- No `hint`/`hints` fields or student-facing hint elements were present in the source; **0 hints removed**. Explanations remain post-submission only.
- Fixed one implementation defect in the standalone copy: a doubly escaped Unicode-property regex in the answer input filter could reject valid English characters. This did not alter the question text or source folder.
- There are no fractional/weighted subparts requiring partial credit: each independently marked part is one point. Capitalization and punctuation normalization and the source-listed alternatives are covered by grading tests.

## Automated results

- `npm ci`: passed; 0 vulnerabilities reported.
- `npm run typecheck`: passed (`tsc --noEmit`).
- `npm test`: passed, **3/3 Vitest tests** (question/marks, grading normalization, complete Sheets payload with Mock Fetch).
- `npm run build`: passed; single-file `dist/index.html` generated (about 334 KB).
- Landing platform suite: **110 passed, 9 skipped** (`python3 -m unittest discover -s landing/tests -p 'test_*.py'`). The discovery/parity check verifies the new standalone is included and `3rd-English-L1-7-FRI` is excluded.
- General password-gate checks: **10/10 passed** (`node --test landing/tests/gate.test.mjs`).
- Generated-index spot check: passed; the entry is in Grade 3 / Semester 1 / English with its title and `EXAM_ID`.
- Both deployment build scripts explicitly skip the source directory; the standalone app directory remains an independent published project. No unrelated exam application files were changed.
- No real-browser visual check was performed in this run. Visual fidelity was source-checked through the exact CSS copy and source component/diagram preservation; the new review and Sheets status controls are additive and use the original palette.

## Google Sheets boundary

The payload shape, request content type, timeout/retry constants, pending key, and success handling are implemented to the `grade5-math-unit1` contract. Vitest uses **Mock Fetch only**, with a mocked positive acknowledgement. No live Google Sheets request was tested; therefore real delivery is **not verified**.
