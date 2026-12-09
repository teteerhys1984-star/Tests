# Verification — 09-12-2026

## Source and scope

Source: `8th-Algebra-U1U2-Norm` at commit `77aee43778e867f53b686b895bed5d69256b36eb`. There are 28 source files, including code, styles, project configuration and QA; no separate image or attachment files. Original graphics are inline React/SVG. The copied question bank is byte-identical to the source. No hints were found in the source app. No answer-key or educational-content corrections were made; source independent answer-key QA passes. This does not replace an independent curriculum review.

- SHA-256 of `src/data/questions.ts`: `218ff47f9b1b8c5ba4b9e08024b94945ad5452779d7b9105b27c4ded7f9ed9d8`.
- SHA-256 of the sorted complete source-file checksum manifest: `f4a5a9b96328d7dcfd310b0783478efd75f62e64a8679ef1e771b185fa1d6821`. Reproduce from the source folder with `find . -type f -print0 | sort -z | xargs -0 sha256sum | sha256sum`.

## Counts and distribution

10 main questions, 32 parts, 40 marks. Each part has one source lesson reference; distribution below assigns each part once. Mixed questions spanning lessons are not counted more than once in the overall total.

| Unit / lesson | Parts | Marks |
|---|---:|---:|
| 1 — addition and subtraction | 4 | 6 |
| 1 — multiplication | 3 | 3 |
| 1 — division | 4 | 6 |
| 1 — exercises and problems | 2 | 3 |
| 2 — powers of 10 | 4 | 5 |
| 2 — rules of powers of 10 | 3 | 4 |
| 2 — integer powers of rational numbers | 6 | 6 |
| 2 — square roots | 5 | 5 |
| 2 — exercises and problems | 1 | 2 |
| **Total** | **32** | **40** |

Partial-credit parts retain the source grading. The source results screen groups partial answers with wrong answers in its three-way correct/wrong/blank count; individual results show partial credit. This is inherited behavior rather than an altered answer key.

## Checks actually run

- `npx tsc --noEmit` and `npm run build`: passed.
- `npx --yes tsx qa/check.ts`: passed source's independent keys, full/blank, equivalent fractions, ordering and partial-credit checks.
- `npx --yes tsx qa/katex-check.ts`: 225 expressions passed.
- `npx --yes tsx qa/render-test.tsx`: screen and TXT rendering passed.
- `npx --yes tsx tests/submit.ts`: mock fetch only; payload, three attempts, delay schedule, pending storage and same-ID resend passed. No real Sheets delivery was attempted or verified.
- `python3 -m unittest discover -s landing/tests -p 'test_generate.py'`: 85 run, 5 skipped; `test_build_exams.py`: 6 run, 1 skipped.
- `bash landing/scripts/build-exams.sh` and `python3 landing/generate.py _site`: passed; generated exam exists, source directory absent, and registration is Grade 8 / Semester 1 / Mathematics (the existing platform category for algebra), with fixed added date 09-12-2026.
- `python3 landing/scripts/verify-site.py _site`: failed one unrelated pre-existing check: compressed EXAM_ID detection for `grade-4-english-curriculum1n5-exam-23-11-2026` (830 of 831 checks passed). No unrelated exam was changed.
- `git diff --check`: passed.
