# Verification — Grade 3 English Model B

Date: 20-12-2026 (UTC)

## Source review and integrity

- Reviewed all **17 files** in `3th-English-L1L9&Grammar-Model-B-FRI1812/` (React/TypeScript app, components, data, scoring, sound, styles, index and package/build metadata). There are no separate image files; artwork is implemented in source components/CSS. Original directory was not edited.
- The bank has **20 questions × 3 parts = 60 parts**; the configured item marks sum to **68**, not 100: 52 one-mark parts and 8 two-mark ordering parts.
- All 60 prompts, options, answer keys, explanations, order tokens, lessons and marks were checked against the source data. No confirmed content errors were found; no question, answer, option, marks, order or lesson attribution was changed. Source answer explanations remain post-answer feedback.
- No hint fields, hint controls, hint labels or pre-answer clues were present in the source; **0 hints removed**.
- Source lesson totals (each part credited to its own singular source lesson): L1 **4**, L2 **5**, L3 **4**, L4 **5**, L5 **1**, L6 **4**, L7 **1**, L8 **1**, L9 **8**, Grammar **35**; sum **68**. No overlapping lesson marks are double-counted.
- `sha256sum -c SOURCE_SHA256SUMS.txt` validates all 17 unmodified source files.

## Implementation

- Standalone folder: `grade-3-english-l1l9-grammar-model-b-fri1812/`; stable exam-specific keys for session, attempts, sound, last submission and pending payloads.
- Source design retained by copying the source application as the base. Source `src/index.css`, SVG/decorative component system, original question bank, source ordering and animations are preserved; changes extend only state flow/submission/results presentation and append lesson-score styles in the same visual language.
- Added an answer-only review step before final submit. Correct answers are not exposed until after submission, when the original detailed feedback is available.
- Added Sheets fields matching the platform contract: root object, summary, 10 lesson rows and 60 detail rows. Requests use `text/plain;charset=utf-8`, 30-second timeout, immediate/2-second/5-second retry schedule, pending key `pending:<EXAM_ID>:<attemptId>`, automatic retry at app open and same-attempt resend button.
- `addedAt` is fixed at `20-12-2026` in `landing/exams.json`; catalog placement is Grade 3 → Semester 1 → English.
- Teacher password retained as `somer173`; session unlock state is also keyed by the exam ID.

## Checks run

1. `npx tsc --noEmit` — passed.
2. `npm test` — **3/3 passed**: 20/60 shape, unique IDs, 68-mark total, no hint fields, full/wrong/unanswered/partial scoring, accepted answers, exact lesson sums, Sheets root/summary/detail keys, mocked content type, pending storage and same-ID resend.
3. `npm run build` — passed; Vite single-file output `dist/index.html`, **320.03 kB** (recorded final build).
4. `npm audit` — passed, 0 vulnerabilities. `npm ci` — passed from the committed lockfile.
5. `python3 landing/tests/test_generate.py` — **124 tests, all active tests passed; 8 skipped** (tests that require full `_site` output). Includes the new grade/category/title/fixed-date test. A targeted generated catalog from the standalone `dist/index.html` placed the single entry under Grade 3 → Semester 1 → English, with the exact title and date.
6. `python3 landing/tests/test_build_exams.py` — **5 passed, 1 skipped**; deploy/build source-folder exclusion parity passed. The full-site assertion is skipped because a complete `_site` was not built. Separately, the target-only generated site contained the standalone slug, not the original source folder or a source-folder link.
7. Browser visual test on phone/desktop — **not run**; no browser binary was available. Source CSS/decorations/components and question order are retained; this does not substitute for an actual browser check.
8. Google Sheets — **Mock Fetch only** in tests. No real Google Sheets delivery was performed or confirmed.
9. SHA-256 — 17 original source file hashes are in `SOURCE_SHA256SUMS.txt`; `sha256sum -c` passed.
