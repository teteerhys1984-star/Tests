# Norm3 verification record

## Source and content audit

- Source directory: `5th-English-L1-2-Norm3`; immutable target ID: `grade-5-english-l1-l2-norm3`; visible title: `Grade 5 English L1 L2-NORM3`.
- Audited all 21 tracked source files: each was non-empty UTF-8 and matched the corresponding checked-out Git object at intake. The source SHA-256 manifest is [`SOURCE_SHA256SUMS.txt`](SOURCE_SHA256SUMS.txt); `sha256sum -c` passed for all 21 entries.
- The source production build passed before porting. The source has no external raster/image assets; its decorative artwork is CSS and inline SVG.
- Source content declares 10 questions and 100 marks. All 42 independently scored parts total exactly 100. Lesson totals are **45** for Unit 1 · At School and **55** for Unit 2 · Family. The 12 vocabulary parts in Question 1 are split 6 + 6 between the lessons, with no overlap or duplicate counting.
- Compared source and target data: English prompt wording/order, passages, dialogue, options, marks, and explanations were preserved. Confirmed answer-key corrections only: the Question 3 `have got` response was removed because the prompt already contains `got`; possessive answers missing required apostrophes are no longer full-credit alternatives in Question 9; the invalid doubled family-word response was removed from Question 10. One confirmed mixed-language typo (`besideها`) was corrected in an Arabic instruction. The source has no student-facing `hint` fields; curriculum references remain in the teacher area, and feedback/explanations are shown after submission.
- Retained the source palette, font stacks, cards, spacing, icons (including the Question 8 location badge), CSS/inline-SVG artwork, and responsive layout. The student-facing interface copy is in English; source question prompts are preserved.

## Standalone app and regression checks

- A clean dependency install plus TypeScript check, Vitest suite, production build, and audit passed after pinning the test runner to a patched release. After the final UI badge restoration, `npm run typecheck && npm test && npm run build` passed again: **2 files, 13 tests**; Vite 7.3.7 produced a single-file `dist/index.html` of **320.43 kB** (**93.03 kB gzip**). `npm audit` reported **0 vulnerabilities**.
- NORM regression: `npm ci --quiet && npm run typecheck && npm test` in `grade-5-english-l1-l2-norm` — **PASS**, 5 tests. NORM2 same command in `grade-5-english-l1-l2-norm2` — **PASS**, 10 tests. NORM2's existing development-dependency audit reports 3 vulnerabilities; no NORM2 dependencies were changed.
- Tests use synthetic data only (a synthetic “Test Student” submission); no real student data was used.

## Registry and deployment checks

- `bash landing/scripts/build-exams.sh` — **PASS**, all **79** published exam app folders built and staged; the raw `5th-English-L1-2-Norm3` source folder was skipped. After the final UI-only app change, the Norm3 standalone build was rerun, its current HTML copied into `_site`, and the landing page regenerated.
- `python3 landing/tests/test_build_exams.py` — **PASS**, 6/6 tests against the generated site, including source exclusion and built-route checks.
- `python3 landing/tests/test_generate.py` — **PASS**, 100/100 tests against the generated site; Norm3 appears once under Grade 5 → Semester 1 → English with the exact title and app link.
- `node landing/tests/gate.test.mjs` — **PASS**, 10/10. No platform-wide gate implementation was changed.
- A temporary focused landing smoke test also confirmed the Grade 5 Semester 1 English view, exact title once, relative Norm3 app link, and no raw source-folder link.
- `python3 landing/scripts/verify-site.py _site` reported **one unrelated existing failure**: `grade-4-english-curriculum1n5-exam-23-11-2026` has an `EXAM_ID`/folder mismatch. The Norm3 ID/link/build checks passed; the unrelated Grade 4 exam was not changed.

## Google Sheets and visual verification limits

- The submission tests use **Mock Fetch only** and exercise the `grade5-math-unit1` payload contract, `text/plain;charset=utf-8`, a 30-second per-attempt timeout, three attempts with 2s/5s delays, exam-isolated pending storage/replay, and manual resend with the original `attemptId` and report.
- No live student submission was made; no row arrival in Google Sheets was independently verified. An endpoint acknowledgement is not represented as confirmed spreadsheet delivery.
- No browser executable or browser automation package was available in the workspace. No browser-based visual inspection is claimed.
