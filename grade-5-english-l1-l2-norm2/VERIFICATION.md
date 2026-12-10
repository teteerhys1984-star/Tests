# Verification — Grade 5 English L1 L2-NORM2

## Source integrity

- Checked the GitHub `main` recursive tree at `a44cb6103089f414386e60f0ac208ab918739d52`; the tree was not truncated and contained all **19 files** in `5th-English-L1-2-Norm2` (five nested source directories). Every file is non-empty, readable UTF-8, and its Git blob matches the checked-out source. `package.json` and `package-lock.json` parse and agree. There are no image files; icons are inline SVG and the font is a package dependency.
- The original source project passed `npm ci`, `npm run build`, and `npx tsc --noEmit -p tsconfig.json`. The raw source directory was not edited. **19/19 SHA-256 entries** pass `sha256sum -c`; see [`SOURCE_SHA256SUMS.txt`](./SOURCE_SHA256SUMS.txt).
- The copied question data compares byte-for-byte with the source after stripping only the new title comment and lesson-attribution metadata. Prompts, options, answer keys, explanations, question order, and marks are unchanged.

## Questions, answers, marks, and hints

| Question | Branches | Marks |
| --- | ---: | ---: |
| 1 | 4 | 8 |
| 2 | 5 | 5 |
| 3 | 12 | 24 |
| 4 | 3 | 9 |
| 5 | 2 | 6 |
| 6 | 4 | 8 |
| 7 | 3 | 12 |
| 8 | 3 | 8 |
| 9 | 4 | 8 |
| 10 | 6 | 12 |
| **Total** | **46** | **100** |

- An all-model-answer synthetic test earns exactly 100/100 across all 46 branches. No student data was used.
- Source lesson marks: **Unit 1 · At School 35**, **Unit 2 · Family 45**, **Shared grammar · Units 1 & 2 20**. Vocabulary branches are assigned to their cited lesson; Q9 and Q10 are source-tagged shared questions, totaling 20 marks and counted once. `lessonOverlap()` asserts that shared total, and `lessonTotals()` asserts the unique total remains 100.
- No student hints were present in the source (**0 removed**); pre-submit question and review views do not read answers, explanations, notes, accepted-answer lists, or rubrics. Explanations and model answers remain available after submission and in the teacher area. No content corrections were necessary.
- Grade labels use the requested thresholds: Excellent ≥95, Very Good ≥85, Good ≥75, Acceptable ≥65, Weak ≥50, Needs Support <50.

## Implementation and integration

- New standalone app: `grade-5-english-l1-l2-norm2/`; exact `EXAM_ID` and title are set in `src/config.ts` and `index.html`.
- The source palette, Nunito font, CSS, question layout, and existing inline artwork/components were retained. The new review screen reuses the source card and button styles. `src/index.css` and `QuestionView.tsx` are unchanged from the source.
- Student progress, answers, attempts, mute preference, teacher password/session, pending submissions, and last-send status use exam-specific keys. Automated tests confirm they do not read or overwrite NORM keys. The review screen precedes final submission; TXT results and detail screens remain available afterward.
- `landing/exams.json` registers Grade 5 → Semester 1 → English with the exact display title. The raw source folder is excluded by both the GitHub Pages workflow and `landing/scripts/build-exams.sh`; the standalone app is built and published at `./grade-5-english-l1-l2-norm2/`.

## Results

- `npm run typecheck` — passed.
- `npm test` — **10 Vitest tests passed** (grading, marks, lesson overlap, schemas, retry behavior, mock delivery, storage isolation, and pre-submit hint checks).
- `npm run build` — passed; one-file Vite output produced (`dist/index.html`, 361 KB).
- Full platform build and index generation — completed. The new app appears once under the expected Grade 5/semester 1/English route, with the exact title; `5th-English-L1-2-Norm2` is absent from `_site`.
- `python3 landing/tests/test_generate.py` — **98 tests passed**. `node landing/tests/gate.test.mjs` also passed in the full build/test chain.
- `landing/scripts/verify-site.py _site` — **884/885 checks passed**. The single failure is unrelated to this addition: existing `grade-4-english-curriculum1n5-exam-23-11-2026` has no matching `EXAM_ID` value in its minified page. The new exam passes the site checks; the unrelated project was not modified.
- SHA-256 — all **19/19** source-file hashes match; no source file changed.
- Visual browser inspection — **not performed**: Chromium, Chrome, and Firefox executables are not available in this environment.

## Google Sheets

Payload fields match the `grade5-math-unit1` contract, including the exact `summary`, `lessons`, and `details` shapes. Requests use `text/plain;charset=utf-8`, a 30-second timeout, and up to three attempts with 2-second and 5-second delays. Failed submissions are stored as `pending:grade-5-english-l1-l2-norm2:<attemptId>`, retried on app open, and can be manually resent with the same `attemptId`.

Only Mock Fetch was used for tests; no real Google Sheets receipt was verified. The UI reports confirmation only when the server reply is accepted.
