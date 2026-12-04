# VERIFICATION — `grade-3-english-l1-to-l7`

Date: `04-12-2026` (UTC) · Node `v22.x` / Python `3.x` in Arena sandbox.

## 1. Automated Checks Run & Results

| Check | Command | Result |
|---|---|---|
| TypeScript strict check | `cd grade-3-english-l1-to-l7 && npm run typecheck` | ✅ Pass (`0` errors) |
| Exam, grading, preservation, Sheets & workflow tests | `cd grade-3-english-l1-to-l7 && npm test` | ✅ Pass (`4` files, `23/23` tests, Mock Fetch only) |
| Standalone single-file build | `cd grade-3-english-l1-to-l7 && npm ci && npm run build` | ✅ Pass (`dist/index.html` = `333,358` bytes) |
| Landing index & source-exclusion tests | `python3 -m unittest discover -s landing/tests -v` | ✅ Pass (`59` ran, `0` failures, `8` pre-existing `_site` skips) |
| Landing password gate regression test | `node landing/tests/gate.test.mjs` | ✅ Pass (`10/10` pass) |
| Generated `_site` verification with built exam | `python3 landing/generate.py "$TMP_SITE" && python3 landing/scripts/verify-site.py "$TMP_SITE"` | ✅ Pass (`191/191` checks passed) |
| Reference exam regression builds | `npm ci && npm run build` in `grade5-math-unit1` and `grade-8-english-l1-to-l4` | ✅ Pass |

### Breakdown of `vitest` Suites (`grade-3-english-l1-to-l7/src/__tests__/`)

1. `preservation.test.ts` (6 tests): Verifies `EXAM_ID`, `EXAM_TITLE`, Grade 3 / Semester 1 / English constants, teacher password `somer173`, byte-for-byte equality of `src/exam/data.ts`, `src/index.css`, `src/exam/icons.tsx`, `src/exam/ui.tsx`, `src/exam/Welcome.tsx`, and `src/exam/Teacher.tsx` with `3rd-Eng-L1-7`, absence of any `hint` keys, 10 questions / 56 subparts / 56 marks, and zero duplicated labels/numbers/options.
2. `grading.test.ts` (7 tests): Verifies vocabulary normalization (case, whitespace, punctuation, leading `a/an/the`), accepted spelling variants (`lab`/`laboratory`, `cartoon`/`cartoons`, `basket ball`/`basketball`, `smells`/`smell`, `quiz show`), full score `56/56`, empty attempt `0/56` (`56` unanswered), partial credit without negative marking, review summary without answer/explanation leakage, `EXAM_ID`-isolated storage keys, and UTF-8 BOM `.txt` report generation with lesson distribution.
3. `submit.test.ts` (7 tests): Verifies exact `grade5-math-unit1` Google Sheets payload keys/types, Arabic grade labels and status strings, `POST` `text/plain;charset=utf-8`, `[2000, 5000]` ms retries, `30000` ms timeout with `AbortController`, `ok:true` and `duplicate:true` handling, `pending:grade-3-english-l1-to-l7:<attemptId>` queueing, automatic `retryPending()` deduplicated flush with refreshed token, and broken-storage resilience — all using **Mock Fetch** (zero network requests).
4. `workflow.test.tsx` (3 jsdom end-to-end tests): Verifies student name gate, 10-question navigation and answering across all 4 widget types (`mcq`, `select`, `match`, `vocab`), pre-submission review modal, final confirmation, `56/56` results & lesson distribution, storage isolation, reload restoration of in-progress state & question index, teacher gate (`somer173`), and manual **Resend Result** reusing the original `attemptId`.

## 2. Source Folder Integrity (`3rd-Eng-L1-7`)

`git status` confirms zero modifications or untracked files inside `3rd-Eng-L1-7`. All 20 files match their initial SHA-256 hashes before and after verification:

```text
d8c5a8f4755cc1b63664fc09ec0ed5a587ded10cb9b22005687e7a42b66688f6  3rd-Eng-L1-7/index.html
3618dbfce2aa639b1f45e8ff1237cd089b30f4d02f342587027846dbe921ea45  3rd-Eng-L1-7/package-lock.json
b0f49f655da6cf2d1ab6a55b970bf4c02556cccdc6eb5ed7ba6157d2949f1af6  3rd-Eng-L1-7/package.json
753ea3bdf44b6a6314e4a114a60055cab123829fa90b328ac3781d65ad03af2a  3rd-Eng-L1-7/scripts/run-tests.mjs
7d854e99601b3554d03707e39cd7fc7dfa283e7f06b259755d60c99fded100be  3rd-Eng-L1-7/scripts/test-entry.tsx
46c0e228551f1e18fb836e633985b7978f9ef0ecf44017c16f49a7e389d5849b  3rd-Eng-L1-7/scripts/visual-check.mjs
e058aa40a61bcf10ca6a8c25e9d1c59a3659a565c580381c1949dbc169821699  3rd-Eng-L1-7/src/App.tsx
336577a1b49daa03d99f282bbd6846bdbd8e5022e4bfd7f511019aaf6c9f1a55  3rd-Eng-L1-7/src/exam/ExamView.tsx
9b91d35113a627ab5ed798a60b5a94e18f39aab0601dadbdaad9876d09de6cd9  3rd-Eng-L1-7/src/exam/Results.tsx
58d9b376b1d57559696f477a0966be2ea2d2e1dd9a0c1ad1942af6fb3b24fecc  3rd-Eng-L1-7/src/exam/Teacher.tsx
c96deeadc805729aa1dc9f239ce85a5742374a0ea901391985f8a865121a504d  3rd-Eng-L1-7/src/exam/Welcome.tsx
58e4b15ace9da0b6e273094531edfdf079f3334778faa63ff5028ced37e4ca81  3rd-Eng-L1-7/src/exam/data.ts
e0d67cf6525e9c61fb77edecd9f7a5c4da7cb2c973e99c153c0dfa62c37889b7  3rd-Eng-L1-7/src/exam/engine.ts
c72b1326680dbcd2d1f8b0c631f32d3c64f20eeccaa5f2cd741c3f3620ee4079  3rd-Eng-L1-7/src/exam/icons.tsx
a682775839f95119d05bd3009dd03a6dc1e6bcdb094164dd4e092f7670ce3f94  3rd-Eng-L1-7/src/exam/ui.tsx
bcc4a3182cd154d34f8881d6d1bbe554e81d4b97045485bad2e333c3f1a19b2d  3rd-Eng-L1-7/src/index.css
f268dc44f71240012de0cfb1569d8ac906265cccd45eb3a99059c1a663d2f830  3rd-Eng-L1-7/src/main.tsx
d1f1e0d62cb8d8d1e04c26e14de842d8a151f75812d81b046c65b5d1fe8e4b27  3rd-Eng-L1-7/src/utils/cn.ts
2a760f56fa49b96935783a2c3b4ce63d67e4547fdace88c4f4361a0c4fc10848  3rd-Eng-L1-7/tsconfig.json
18dd184b9091357fe23797ee047138e6af7663b59697ac45d6c3c219522db9fa  3rd-Eng-L1-7/vite.config.ts
```

## 3. Caveats & Checks Not Performed

- **Browser Visual Check Unavailable:** Neither Chromium/Chrome nor Playwright browser binaries are installed in this sandbox environment (`which chromium google-chrome playwright` returned none, and outbound internet is restricted to GitHub/npm/PyPI). Visual fidelity is preserved by keeping `src/index.css`, `Welcome.tsx`, `Teacher.tsx`, `icons.tsx`, and `ui.tsx` byte-identical to `3rd-Eng-L1-7`, and functional rendering was verified via `jsdom` end-to-end tests.
- **Google Sheets Live Delivery Not Claimed:** Per platform rules and sandbox network restrictions, automated tests used **Mock Fetch** only; live Google Apps Script receipt was not executed.
- **Pinned Session Branch:** Arena Agent Mode pins this session to `arena/c0b9dd19-tests` (branched directly from `main` at `23a81d99d91bbfa602fc7a4bb1865a082bb98920`) and forbids switching branches. The PR to `main` is opened directly from `arena/c0b9dd19-tests` and contains only the changes for `grade-3-english-l1-to-l7`.
