# Verification record

Executed final checks on the standalone exam:

- Source: 23 files inventoried; all recorded SHA-256 values verify against the untouched `7th-Physics-U1L1-4-Model-B-FRI1812/` source folder. The manifest is retained at `SOURCE_SHA256SUMS.txt`.
- `npm run typecheck`: passed.
- `npm test`: 3 Vitest files, 6 tests passed, including source-content/audit, RTL math CSS, Sheets payload shape and injected Mock Fetch.
- `npm run build`: passed; Vite produced the single-file `dist/index.html`.
- `python3 -m unittest landing.tests.test_generate landing.tests.test_build_exams -q`: 123 tests passed (9 skipped).
- Landing integration: generated `_site/index.html` from the built exam and verified exact title, folder and fixed `17-12-2026` date. Registry classifies it under Grade 7 / Semester 1 / Physics.
- Deployment exclusion: verified the source folder is in the skip list in both deploy workflow and simulated build script; `bash -n landing/scripts/build-exams.sh` passed.
- Source checks found no visible hint content. Built-in audit covers 10 questions, 30 branches, 100 marks, lesson distribution and key arithmetic. All original Model B components/CSS, Cairo font, diagrams and palette are retained, with a review overlay styled to that palette.
- Direction scan confirms Arabic RTL document and LTR-isolated mathematical notation/figures. No interactive browser/device screenshot review was performed.
- Google Sheets integration follows the `grade5-math-unit1` field shape, content type, timeout, retry delays and pending key. Tests use injected Mock Fetch only. No real Google Sheets receipt was tested or claimed.
