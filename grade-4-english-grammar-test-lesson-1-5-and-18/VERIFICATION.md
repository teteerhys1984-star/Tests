# Verification Report — `grade-4-english-grammar-test-lesson-1-5-and-18`

Date: `29-11-2026` (UTC)  
Branch: `arena/be0a3606-tests` (branched from `main` at `a67dead56a46aad3e3c753926858a6b4f6a593b8`)

---

## Environment & Browser Disclosure

- **Available Runtimes**:
  - Node.js `v22.22.3`
  - npm `10.9.8`
  - Python `3.11.2`
- **Real Browser Availability**:
  - **No real browser binaries are installed** in this sandboxed environment (`chromium`, `chromium-browser`, `google-chrome`, `firefox`, `webkit`, and Playwright browser caches under `~/.cache/ms-playwright` / `/root/.cache/ms-playwright` were all checked and confirmed absent; outbound internet access is restricted to GitHub/npm/PyPI, so browser binaries cannot be downloaded).
  - Accordingly, **no real-browser visual rendering check is claimed**. Instead, full interactive DOM/UI workflow verification was performed with **Vitest + `jsdom` + `@testing-library/react`** (`src/exam/workflow.test.tsx`), and CSS/asset preservation was verified directly by byte-for-byte preservation of `src/index.css` and `src/components/Art.tsx` from `Grade5-English-Grammar-Test` plus inspection of the built `dist/index.html` single-file bundle.

---

## Audit of Source Folder (`Grade5-English-Grammar-Test`)

All 30 files in `Grade5-English-Grammar-Test` were inspected in full before implementation:

1. **Untouched Source Guarantee**: `git diff --stat main -- Grade5-English-Grammar-Test` and `git status` confirm **0 changes** and **0 untracked files** inside `Grade5-English-Grammar-Test/`.
2. **Visual Fidelity**:
   - `src/index.css`, `src/components/Art.tsx`, `src/components/PartInput.tsx`, and `src/components/Footer.tsx` preserve the exact color palette (`--sky`, `--blue`, `--teal`, `--amber`, `--green`, `--coral`, `--plum`), card layout, responsive `@media (max-width: 720px)` rules, inline SVG artwork, buttons, badges, and typography from `Grade5-English-Grammar-Test`.
   - Local assets missing from git in the source prototype (`src/assets/fonts/nunito-latin-wght-normal.woff2` and `src/assets/sounds/{start,submit}.wav`) were placed **only** inside `grade-4-english-grammar-test-lesson-1-5-and-18/src/assets/` (`start.wav` and `submit.wav` generated via the source prototype's own `scripts/make-sounds.mjs`, and `nunito-latin-wght-normal.woff2` copied from a local repository font asset) and inlined as base64 data URIs into `dist/index.html`.
3. **Question Bank & Answer Review**:
   - All **12 main questions**, **92 branches**, and **100 marks** across Lessons 1, 2, 3, 4, 5, and 18 were preserved in exact order with original wording, options, hints, explanations, and SVG scenes.
   - **Single documented linguistic refinement**: In `q5h` (*"Answer with a negative short answer: Are they happy? → ______, ______ ______."*, Lesson 3), `"No they're not"` was added alongside `"No they are not"` and `"No they aren't"` in `accepted` so both standard English negative contractions (`they aren't` / `they're not`) receive full credit, matching `q5d`'s acceptance of both `"She is not a doctor"`, `"She isn't a doctor"`, and `"She's not a doctor"`.

---

## Execution of All 13 Verification Steps

### 1. TypeScript Typecheck (`npx tsc --noEmit`)
- **Command**: `npm run typecheck` (`tsc --noEmit`) in `grade-4-english-grammar-test-lesson-1-5-and-18/`
- **Result**: Passed with exit code `0` and `0` errors.

### 2. Grading Engine & Accepted Variations (`src/exam/grading.test.ts` & `src/exam/exam.test.ts`)
- **Command**: `npm test` (`vitest run`)
- **Result**: **54/54** grading tests + **36/36** structure/metadata/isolation/report tests passed (`100 / 100` full marks for primary model answers, `100 / 100` for contracted/alternate accepted forms including `"No, they're not."`, `0 / 100` with `92` unanswered on empty submission, partial credit `max(0, 2 - errors)` verified on `q6a` and `q8a`, punctuation/apostrophe/case normalization verified, and `Do`/`Does` rejection verified).

### 3. Google Sheets Payload Contract (`src/exam/submit.test.ts`)
- **Command**: `npm test` (`vitest run`) — **Mock Fetch only** (zero live network requests)
- **Result**: Verified exact JSON payload shape (`token`, `attemptId`, `examId: "grade-4-english-grammar-test-lesson-1-5-and-18"`, `examTitle: "Grade 5 English Grammar Test Lesson 1-5 & 18"`, `studentName`, `startAt`, `submitAt`, `elapsedSec`, `summary`, `lessons`, `details`, `reportText`), `POST` method, `Content-Type: text/plain;charset=utf-8`, all 92 `details` items, all 6 `lessons` items, and all 6 Arabic teacher grade thresholds (`ممتاز` ≥95, `جيد جدًا` ≥85, `جيد` ≥75, `مقبول` ≥65, `ضعيف` ≥50, `يحتاج إلى دعم` <50).

### 4. Retry Logic, Local Pending Queue, and Resend (`src/exam/submit.test.ts` & `src/exam/workflow.test.tsx`)
- **Command**: `npm test` (`vitest run`) — **Mock Fetch only**
- **Result**: Verified 3-attempt retry schedule (`0ms`, `2000ms`, `5000ms`), 30-second abort timeout, persistence under `pending:grade-4-english-grammar-test-lesson-1-5-and-18:<attemptId>` when all attempts fail, automatic `retryPending()` flush when `<App />` mounts on a subsequent visit, manual `Resend Results` button recovery on the Results screen, and deduplication via `sent:grade-4-english-grammar-test-lesson-1-5-and-18:<attemptId>`.

### 5. TXT Report Generation & UTF-8 Encoding (`src/exam/exam.test.ts` & `src/exam/workflow.test.tsx`)
- **Command**: `npm test` (`vitest run`)
- **Result**: Verified report content includes literal exam title `Grade 5 English Grammar Test Lesson 1-5 & 18`, student name, elapsed time, total score, percentage, branch breakdown (correct/partly correct/wrong/unanswered), lesson marks, and per-branch student/correct answers + explanations; verified `Blob` MIME type `text/plain;charset=utf-8` and UTF-8 BOM bytes `[0xef, 0xbb, 0xbf]`, plus `Download Report (.txt)` and `Download Backup Report` triggers.

### 6. End-to-End Student & Teacher Workflow (`src/exam/workflow.test.tsx`)
- **Command**: `npm test` (`vitest run`)
- **Result**: **5/5** full interactive `jsdom` workflow tests passed:
  - Start screen validation → starting exam → answering choice/match/typed/word-order/multi-select parts → auto-saving to `localStorage` → restoring progress and `attemptId` across simulated page refresh → opening pre-submit Review screen → filtering unanswered items → jumping directly to an unanswered branch → custom incomplete-submission confirmation banner → immediate submission when all 92 branches are answered → Results breakdown + Google Sheets status/resend + TXT download → starting a new attempt → `#teacher` gate rejecting wrong passwords and unlocking with `somer173`.

### 7. Responsive Layout & Visual Preservation Check
- **Method**: Static CSS & DOM verification (real browser unavailable, as disclosed above).
- **Result**: Verified `index.html` includes `<meta name="viewport" content="width=device-width, initial-scale=1.0" />`, `src/index.css` retains the complete responsive ruleset (`@media (max-width: 720px)` grid/topbar/button/score-panel adaptations, `overflow-wrap` safe flex-wrap containers, touch-friendly `min-height: 48px` controls, and `@media (prefers-reduced-motion: reduce)`), and `exam.test.ts` confirms zero Arabic characters or platform branding in student-facing files.

### 8. Clean Install & Production Build (`npm ci && npm run build`)
- **Command**: `npm ci && npm run build` in `grade-4-english-grammar-test-lesson-1-5-and-18/`
- **Result**: Built self-contained `dist/index.html` (`516.81 kB`, gzip `231.37 kB`) with inlined JS, CSS, `data:font/woff2;base64,...`, and `data:audio/wav;base64,...`, and `0` external `<script>`, `<link>`, `<img>`, or `<iframe>` URLs.

### 9. Full Platform Build & Source Folder Exclusion
- **Command**: `bash landing/scripts/build-exams.sh && python3 landing/generate.py _site`
- **Result**:
  - `Skipping source folder (not a standalone exam): Grade5-English-Grammar-Test`
  - `Build exam: grade-4-english-grammar-test-lesson-1-5-and-18` → `_site/grade-4-english-grammar-test-lesson-1-5-and-18/index.html`
  - `BUILD_STEP_OK exam folders: 48`
  - `Generated _site/index.html — 48 exam(s) across 6 grade(s)`

### 10. Build Exclusion Parity Tests (`python3 landing/tests/test_build_exams.py`)
- **Command**: `python3 landing/tests/test_build_exams.py` (with `_site` present)
- **Result**: `Ran 6 tests in 2.370s — OK` (`0` skipped, `0` failed). Verified exact parity between `.github/workflows/deploy.yml` and `landing/scripts/build-exams.sh`, exclusion of `Grade5-English-Grammar-Test`, presence of `grade-4-english-grammar-test-lesson-1-5-and-18`, and non-fabrication of assets inside `Grade5-English-Grammar-Test`.

### 11. Landing Generator & Gate Tests
- **Commands**:
  - `python3 landing/tests/test_generate.py` → `Ran 47 tests in 1.384s — OK` (`0` skipped, `0` failed)
  - `node landing/tests/gate.test.mjs` → `10 / 10 passed`
- **Result**: Verified card placement solely under Grade 4 → Semester 1 → English (`view-exams-4-s1-english`), literal title `Grade 5 English Grammar Test Lesson 1-5 & 18`, fixed `addedAt` `29-11-2026` persisting across repeated `generate.py` runs, and intact platform password gate & Cairo font configuration.

### 12. Full Site Verification (`python3 landing/scripts/verify-site.py _site`)
- **Command**: `python3 landing/scripts/verify-site.py _site`
- **Result for `grade-4-english-grammar-test-lesson-1-5-and-18` (8/8 passed)**:
  - `✓ grade-4-english-grammar-test-lesson-1-5-and-18 ← له رابط`
  - `✓ ./grade-4-english-grammar-test-lesson-1-5-and-18/ ← الصفحة موجودة`
  - `✓ grade-4-english-grammar-test-lesson-1-5-and-18 ← قيمة EXAM_ID موجودة (بناء مضغوط)`
  - `✓ grade-4-english-grammar-test-lesson-1-5-and-18 ← بطاقة واحدة (1)`
  - `✓ grade-4-english-grammar-test-lesson-1-5-and-18 ← مشهد اختبارات واحد (1)`
  - `✓ grade-4-english-grammar-test-lesson-1-5-and-18 ← الفصل على البطاقة يطابق مشهده (s1)`
  - `✓ grade-4-english-grammar-test-lesson-1-5-and-18 ← الصف 4 والمادة english معلنان في البيانات`
  - `✓ grade-4-english-grammar-test-lesson-1-5-and-18 ← صفحة الاختبار تفتح مباشرة بلا بوابة`
- **Pre-existing Baseline Note (`614 / 615` total checks passed)**:
  - The single failing check across the entire repository is `grade-4-english-curriculum1n5-exam-23-11-2026 ← قيمة EXAM_ID موجودة (بناء مضغوط)`.
  - Confirmed pre-existing on `main` (`a67dead56a46aad3e3c753926858a6b4f6a593b8`): `grep -rn "EXAM_ID" grade-4-english-curriculum1n5-exam-23-11-2026/` returns empty on `main`. Per repository rules, existing published exams were not modified.

### 13. Git Status & Untouched Source / Existing Exams Check
- **Commands**:
  - `git status`
  - `git diff --stat main -- Grade5-English-Grammar-Test`
- **Result**:
  - `Grade5-English-Grammar-Test/` and all previously published exam folders have **0 modifications**.
  - Only `grade-4-english-grammar-test-lesson-1-5-and-18/` and the minimal indexing/exclusion files (`.github/workflows/deploy.yml`, `landing/exams.json`, `landing/scripts/build-exams.sh`, `landing/tests/test_build_exams.py`, `landing/tests/test_generate.py`) are modified/added.
