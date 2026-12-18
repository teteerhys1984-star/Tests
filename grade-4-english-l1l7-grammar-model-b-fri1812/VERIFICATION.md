# Verification — 18-12-2026

## Source and content
- Inventoried 11 original files (including lock/config files); no image files or missing imported local assets were found. The React source contains the questions. `SOURCE_SHA256SUMS.txt` records all 11 hashes; its SHA-256 is `a294fffa5825fb1a29dcd5fb3d3674c32c233d33c1b7890e612b28bbd2a6dbb7`. Original `src/examData.ts`: `7b7b5a4fca45df6c4df5b5e916df88a78222b3097d240794c83bb2a8c7d005be`.
- Reviewed the 20 question groups and 60 prompts, choices and keyed answers; 1 mark per part, maximum 60. Compared the 15 vocabulary terms with the cited curriculum lesson files; Q4/Q14 passages and Q11 answers were checked against the cited curriculum content.
- Restored the omitted Q11 reading from the cited Lesson 6 source. Clarified Q7c, which lacked any context identifying the preposition, and specified the indefinite article in Q6a/b, where “the” could otherwise also be grammatical. Added defensible equivalent answers and fixed repeated/multiword reorder tiles. The original keyed answers, options, sequence and explanations remain.
- No pre-answer hint controls were found (0 removed). Prompts providing necessary question context are retained. The original design and source CSS remain the reference, with small functional additions for confirmation, lesson totals and send status; pixel identity was not measured.

## Checks actually run
- `npx tsc --noEmit`: passed.
- `npm test`: 5 Vitest tests passed (question/answer integrity, grading, totals, mocked sending/retry and storage-key isolation).
- `npm run build`: passed; standalone `dist/index.html` produced.
- `python3 landing/tests/test_build_exams.py`: 5 passed, 1 skipped (full `_site` not built); tests include deployment/build-script source exclusion and discovery parity.
- `python3 -m unittest discover -s landing/tests -p 'test_generate.py'`: 114 passed, 8 skipped.
- Generated a temporary landing site containing this built exam and verified the rendered card has grade 4, first semester, English and fixed date 18-12-2026. Full deployment of all exams was not run.
- `sha256sum -c SOURCE_SHA256SUMS.txt` from the original source directory: all 11 matched. `git diff --check` passed.
- `npm audit --audit-level=moderate`: no vulnerabilities after updating development dependencies.

## Limitations
- No browser executable was available, so no real desktop/mobile visual or end-to-end interaction check was performed. No complete regression build of every existing exam was run.
- Google Sheets was tested with mock fetch only. No real student data was used, and no real delivery to Sheets has been verified. The Apps Script response must be readable and explicitly acknowledge acceptance for the local pending entry to be removed.
