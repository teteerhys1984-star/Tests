# Verification — Grade 3 English-L1L9&Grammar-Model-A-FRI1812

Date: 18-12-2026 (UTC)

## Source review and integrity

- Source directory `3th-English-L1L9&Grammar-Model-A-FRI1812/` exists and contains **23 files**; every file was reviewed (React/TypeScript app: question bank, screens, components, libraries, styles, index page, project/build files). Every source file is SHA-256 hashed in `SOURCE_SHA256SUMS.txt` (23 entries); `sha256sum -c` passed both before and after integration and the source tree was never modified.
- The bank contains **20 main questions × 3 parts = 60 scored parts** and **66 marks** (`MAX_SCORE` is computed from the bank: 54 single-mark parts + 6 word-ordering parts × 2 marks). Nothing was assumed to be 100.
- **0 hints removed**: the source contains no `hint` fields, hint UI or hidden help (grep over the whole source tree plus an automated assertion in the test suite). Post-answer explanations/feedback were preserved untouched.
- Content QA of all 20 questions, options, answer keys, spelling, grammar and punctuation found **no confirmed errors**; no question content, option, key, ordering, marks or image was changed. Verified examples: the three clock faces (quarter past four / half past nine / quarter to seven), both True-False passages against their texts, word-order chips exactly matching their target sentences (including the two-`the` sentence of Q17c), possessive forms (cat's / girls' / children's), plural rules (boxes / babies / feet) and every accepted vocabulary alternative.
- Lesson attribution: each of the 60 scored parts carries exactly one verified source lesson, so marks are never counted twice. Distribution: Lesson 1: **2**, Lesson 2: **3**, Lesson 3: **6**, Lesson 4: **3**, Lesson 5: **1**, Lesson 6: **5**, Lesson 7: **7**, Lesson 8: **2**, Lesson 9: **4**, Grammar: **33** → total **66**. `lessonOverlap()` is 0; the same `lessonTotals()` function feeds the results page, the TXT report and the Sheets payload.

## Implementation

- Registered as **Grade 3 → Semester 1 → English** with fixed `addedAt: "18-12-2026"` (`landing/exams.json` override plus an `exam-added-at` meta tag; `register-exam-dates.py` confirms the date is kept, so it never changes on rebuild).
- New standalone project: `grade-3-english-l1l9-grammar-model-a-fri1812/`. All storage keys are prefixed with the `EXAM_ID` (session, attempts, teacher password, teacher unlock, `pending:<EXAM_ID>:<attemptId>`, `last:<EXAM_ID>`) so no other exam can collide.
- Added on top of the source app: an **answer-review step before submission** (student's own answers only — no correct answers, no hints), the platform **Google Sheets contract** (root/summary/lessons/details schema exactly as in `grade5-math-unit1`; `Content-Type: text/plain;charset=utf-8`; 30-second timeout; 3 attempts with 0/2/5-second spacing; failures saved under `pending:<EXAM_ID>:<attemptId>`; automatic retry when the app opens; resend button reuses the same `attemptId`), a **marks-by-lesson** section on the results page / TXT report / teacher overview, and Sheets status with resend on the results page.
- The source folder `3th-English-L1L9&Grammar-Model-A-FRI1812` is excluded from publication in `.github/workflows/deploy.yml`, `landing/scripts/build-exams.sh` and `landing/tests/test_build_exams.py` (`EXCLUDED_SOURCE_DIRS`).
- **Design preserved**: `src/data/exam.ts`, `src/index.css`, `Clock/Deco/Footer/SubQuestion` components, `ExamScreen`, `scoring.ts`, `sound.ts`, `main.tsx` and `vite.config.ts` are byte-identical to the source; only identity/isolation/review/Sheets/report wiring was added, using the source's own classes, colours, fonts and components. English LTR interface with explicit RTL for the Arabic vocabulary prompts; no external fonts, images or scripts (system font stack, single-file build).
- Teacher gate keeps the current password `somer173`.

## Checks executed (actual results)

1. **TypeScript** — `npx tsc --noEmit`: **passed** (strict, includes `tests/`).
2. **Vitest** — `npm test`: **6/6 passed**:
   - bank shape: 20 questions, 60 unique part ids, `MAX_SCORE = 66`, all marks > 0, no hint fields, `pending:<EXAM_ID>:` prefix, default password `somer173`;
   - full-key marking = 66/66 (100%), normalized typed answers accepted (case/punctuation/leading article);
   - blank = 0 (60 unanswered), wrong choice = 0, spelling partial = 0.5 (one-letter slip in a ≥5-letter word), ordering partial = 1 of 2 (half the words in place), fully wrong ordering = 0 — total 62.5 on the constructed mixed attempt;
   - lesson allocation: totals `[2,3,6,3,1,5,7,2,4,33]` sum to 66, awarded sums to 66, `lessonOverlap() = 0`, unmapped sources throw;
   - Sheets contract: exact root/summary/detail key sets, 60 detail rows, 10 lesson rows, `elapsedSec`, `gradeLabel`, report text; Mock Fetch proves `text/plain;charset=utf-8` POST, pending key saved on failure as `pending:<EXAM_ID>:<attemptId>`, `retryPending` delivers and clears it, `resendLastSubmission` reuses the same attemptId and rejects a different one;
   - storage isolation: only `<EXAM_ID>:session` written, session round-trip (including review/timestamps), a submitted session never re-enters review.
3. **Standalone build** — `npm run build`: **passed**, one self-contained `dist/index.html` (315.11 kB).
4. **Storage isolation & core functions** — covered by the tests above (2 dedicated tests plus payload/retry tests).
5. **Build/exclusion tests for source folders** — `python3 landing/tests/test_build_exams.py`: **6/6 passed, 0 skipped** (the previously skipped full-`_site` exclusion test now runs against the built site and passes).
6. **Platform index** — full build `bash landing/scripts/build-exams.sh`: **`BUILD_STEP_OK exam folders: 111`** (exit 0), printing `Skipping source folder (not a standalone exam): 3th-English-L1L9&Grammar-Model-A-FRI1812`; the app was rebuilt from the final lockfile afterwards and copied into `_site`. `landing/generate.py _site` generated the catalog with **111 exams**. Targeted checks: exactly **one** card for the exam inside `#g3/s1/english` (Grade 3 → Semester 1 → English), title `Grade 3 English-L1L9&Grammar-Model-A-FRI1812`, `data-added-at="18-12-2026"`, semester `s1`, EXAM_ID value present in the built page, and **no page or link for the source folder** anywhere in `_site`.
7. **Other exams unaffected** — `landing/tests/test_generate.py`: **120/120 passed**; `landing/tests/gate.test.mjs`: **10/10 passed**; full-site `landing/scripts/verify-site.py _site`: **1182 checks — 1178 passed, 4 failed**. The 4 failures are the same pre-existing EXAM_ID mismatches in four unrelated older exams (`5th-Arabic-spelling-All-Model-B-FRI1812`, `grade-4-english-curriculum1n5-exam-23-11-2026`, `grade-5-arabic-reading-comprehension-all-model-b-fri1812`, `grade-8-english-l1l6-model-a-fri1812`) that were already documented before this exam existed; the new exam passed all 8 of its identity/catalog checks.
8. **Browser visual check (desktop/mobile)** — **not run**: no Chromium or Firefox binary is available in this environment and the Playwright browser CDN is unreachable from this sandbox. As a substitute, the design-preservation claim rests on byte-identical design files plus the full build/index verification above.
9. **Question/option duplication or loss, marking correctness** — covered by the uniqueness/full/partial/blank/lesson assertions in the test suite (60 unique ids, no missing parts, marks sum exactly once).
10. **SHA-256** — see below.
- **`npm audit`**: **0 vulnerabilities** after bumping the dev-only Vite toolchain from the source-pinned `7.3.7` (critical advisory GHSA-p4f5-76q4-ffq7, fixed in 7.3.8) to `^7.3.8`; no visual or behavioural change.
- **Google Sheets status**: tested only with **Mock Fetch** in the automated tests. The request shape, retries and pending-storage behaviour are proven locally; a **real delivery to the Google Sheet was not performed and is not claimed**.

## SHA-256 source integrity

Run from the repository root:

```sh
sha256sum -c grade-3-english-l1l9-grammar-model-a-fri1812/SOURCE_SHA256SUMS.txt
```

All **23** source entries were recorded before integration and re-verified unchanged after it.
