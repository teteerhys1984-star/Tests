# Verification Report — `grade-5-english-l1-l2`

Date: `04-12-2026`  
Branch: `arena/3b0c774a-tests` (branched from `main` @ `23a81d99d91bbfa602fc7a4bb1865a082bb98920`; Arena session branch is pinned by platform rules and cannot switch/create another branch)

## 1. Exam Checks (`grade-5-english-l1-l2`)

| Check | Command | Result |
|---|---|---|
| TypeScript strict check | `npm run typecheck` (`tsc --noEmit`) | PASS (0 errors) |
| Automated unit & jsdom workflow tests | `npm test` (`vitest run`) | PASS (**23/23 tests across 4 files**, Mock Fetch only) |
| Standalone single-file build | `npm run build` (`vite build`) | PASS (`dist/index.html`, ~2.00 MB single-file bundle) |

### Test Suite Breakdown

- `src/lib/preservation.test.ts` (5 tests): deep-equals `EXAM`, `FUNCS`, `LESSON_LABEL`, and `SRC` against `5th-Eng-L1-2/standalone/exam-data.js` (10 questions, 49 parts, 50 marks), verifies zero `hint` keys in source or app data, checks no duplicated question/part labels, and verifies original CSS design tokens/selectors from `5th-Eng-L1-2/standalone/style.css`.
- `src/lib/grading.test.ts` (9 tests): 50/50 perfect score, 0/50 empty submission (49 unanswered), `q8a` multi-select partial credit (`+1` right, `-1` wrong, floor `0`), Question 5 vocabulary normalization (leading articles, case, spacing, synonyms), Question 9 strict word ordering & partial `some` state, lesson distribution (`L1`: 30, `L2`: 25), `grade5-math-unit1` grade thresholds, pre-submission review leak-prevention, and UTF-8 TXT report generation.
- `src/lib/submit.test.ts` (5 tests): Mock Fetch verification of `grade5-math-unit1` Google Sheets payload schema (12 top-level keys, 11 summary keys, `lessons`, `details`), `POST` with `Content-Type: text/plain;charset=utf-8`, `redirect: 'follow'`, 3 attempts with `[2000, 5000]` ms backoff, `duplicate: true` acceptance, 30s timeout abort, isolated `pending:grade-5-english-l1-l2:<attemptId>` storage, and deduplicated `retryPending()` startup flush. Real `fetch` is stubbed to throw and verified at 0 calls.
- `src/lib/workflow.test.ts` (4 tests, `jsdom`): student name validation, `EXAM_ID` localStorage key isolation, Review modal before submission + jump-to-part + confirm submit, Results view + Mock Sheets delivery, manual `Resend Result` preserving `attemptId` after initial failure, reload restoration of in-progress attempts, and Teacher Area gate (`somer173`).

## 2. Landing Index, Source Exclusion & Regression Checks

| Check | Command | Result |
|---|---|---|
| Landing generator & build-exclusion tests | `python3 -m unittest discover -s landing/tests -v` | PASS (**59 ran, 0 failures**, 8 pre-existing `_site` skips when `_site` is absent) |
| Platform entry gate tests | `node landing/tests/gate.test.mjs` | PASS (**10/10**) |
| Generated `_site` verification with built exam | `python3 landing/generate.py /tmp/_site_verify && python3 landing/scripts/verify-site.py /tmp/_site_verify` | PASS (**191/191 checks**, placed under Grade 5 → Semester 1 → English with `addedAt: 04-12-2026`) |
| Reference exam regression build | `(cd grade5-math-unit1 && npm ci && npm run build)` | PASS (`dist/index.html` built cleanly) |

- `landing/exams.json`: registered `grade-5-english-l1-l2` under `grade: 5`, `semester: 1`, `subject: "english"`, `title: "Grade 5 English L1 & L2"`, `addedAt: "04-12-2026"` (`DD-MM-YYYY`, stable across rebuilds).
- `.github/workflows/deploy.yml` & `landing/scripts/build-exams.sh`: added `"5th-Eng-L1-2"` to the excluded source-folder case list so it is never built or deployed as an exam.

## 3. Source Integrity (`5th-Eng-L1-2`)

`git status` confirms zero modifications, additions, or deletions inside `5th-Eng-L1-2/`. Pre- and post-work SHA-256 hashes match identically across all 13 files:

```text
0e8da4124acc6676259a127d342f93907cfa4a9ba3a05d034b30baa7ebb1b75f  5th-Eng-L1-2/package.json
18dd184b9091357fe23797ee047138e6af7663b59697ac45d6c3c219522db9fa  5th-Eng-L1-2/vite.config.ts
1a38fa88c4fb61581a7be900512f0ab1854f58c442416588809d12fd9bdcbe49  5th-Eng-L1-2/index.html
2a760f56fa49b96935783a2c3b4ce63d67e4547fdace88c4f4361a0c4fc10848  5th-Eng-L1-2/tsconfig.json
2f76c7962a15ffa6e2bdbf4d60da84dd18a957e3312c52dfc0b061c9565fc668  5th-Eng-L1-2/standalone/style.css
361c93d84c9d324ebe057b408dd0c1c0d0e64b3450000436a9804d18cdab196e  5th-Eng-L1-2/standalone/app.js
42070e0b45bb201b2b838a52aaaa6e965f964e0b542d97f1fe517fe59c4b75a8  5th-Eng-L1-2/src/index.css
69a6d279f552ebd2846ad923467007493ab0ae13bfb0f0e2b7ec3193d053b065  5th-Eng-L1-2/src/App.tsx
80f627c4672707f6e6fd01f9fe1b5fd2a22a4e5fb44d83930e6a8e4eba5c21f1  5th-Eng-L1-2/package-lock.json
c3f1478d97f3ef3047474868d64c29cac8fb1f94d90bcbea8ef51e4fa9e83ce3  5th-Eng-L1-2/standalone/exam-data.js
d1f1e0d62cb8d8d1e04c26e14de842d8a151f75812d81b046c65b5d1fe8e4b27  5th-Eng-L1-2/src/utils/cn.ts
d6c457acc50db02d12ae3cc9aa3c6b1e9f30dd04f9a34cc51b415ba20dd952bf  5th-Eng-L1-2/standalone/build.mjs
f268dc44f71240012de0cfb1569d8ac906265cccd45eb3a99059c1a663d2f830  5th-Eng-L1-2/src/main.tsx
```

## 4. Browser Visual Check & Live Delivery Caveats

- **Browser visual check unavailable**: No headless or GUI browser binary (`chromium`, `google-chrome`, `firefox`, or `playwright`) is installed in this sandbox environment, so live desktop/mobile screenshot rendering could not be executed. Visual fidelity was preserved by porting the exact source stylesheet (`5th-Eng-L1-2/standalone/style.css`), DOM structure, class names, and SVG assets directly, and verifying interactive flows via `jsdom` tests.
- **Google Sheets live delivery**: Verified strictly against Mock Fetch in automated tests (outbound internet in this sandbox is restricted to GitHub/npm/PyPI, and no real student submissions were sent). Live Google Sheets receipt is not claimed prior to deployment.
