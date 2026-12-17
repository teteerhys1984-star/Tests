# Verification record

**Execution date:** 17 December 2026 (UTC)

**Exam ID:** `grade-7-chemistry-l1-model-a-fri1812`

**Source:** `../7th-Chemistry-L1-Model-A-FRI1812`

Only checks actually run in this work session are recorded below.

## Passed checks

| Check | Result |
|---|---|
| Independent project TypeScript | `npm run typecheck` — passed. |
| Independent project unit tests | `npm test` — 19/19 passed across 4 Vitest files (`content` 5, `grading` 5, `submit` 7, `report` 2). Content: 12 questions in order, 3 branches each, 36 branches, total 100, distribution 2×16/3×12/4×8, 4 distinct options + valid key + explanation per branch, no hints, storage keys isolated under EXAM_ID. Grading: all-correct=100, empty=0/36 unanswered, all-wrong=0, single branch earns exactly its marks, out-of-range = unanswered. Report: contains student, 100/100, all 36 branches, explanation, no raw `$`. |
| Independent single-file production build | `npm run build` — passed (Vite 7.3.8, single-file); `dist/index.html` = 2,167,726 bytes (2,167.73 kB, gzip 1,203.36 kB); built `<title>` is `Grade 7 Chemistry-L1-Model-A-FRI1812` and EXAM_ID is embedded. |
| Source snapshot integrity | `grade-7-chemistry-l1-model-a-fri1812/SOURCE_SHA256SUMS.txt` lists all **22** source files; `sha256sum -c` from the source directory — all 22 OK; `git diff --quiet -- 7th-Chemistry-L1-Model-A-FRI1812` confirmed the source is unchanged. Checksummed source `src/exam/data.ts` SHA-256 `9627925f8dfbd32bae76577380c50fa0278556e99c7438a9b38a0a2424381eed`; SHA-256 of the sorted checksum manifest `c37c8378733796aca6b3a811452dccbbe779cd144826b85ee76f28031136cbf0`. |
| Design preservation | `diff -rq` source vs standalone `src/`: `exam/data.ts`, `exam/types.ts`, `index.css`, `components/*` (Figures/Icons/Rich/Shared), `lib/scoring.ts`, `lib/report.ts`, `lib/sound.ts`, `utils/cn.ts`, `App.tsx`, `main.tsx` are byte-identical. Only `lib/storage.ts` (EXAM_ID keys + attempt timing fields), `pages/StudentApp.tsx` (review screen + Sheets status/resend), `pages/TeacherApp.tsx` (password now imported from config, same value) differ; `src/config.ts` and `src/lib/submit.ts` are new. No CSS hiding of duplicated text was used (none existed). |
| Science / marks audit | Read all 36 branches in `data.ts`: prompts, options, keys, explanations, figures (atom p/n/e counts, scale 1/100000, table X/Y/Z, card data) and every calculation (A=Z+N, N=A−Z, Fe 56/26 → 30 neutrons/82 particles, Na 23/11, Q12 neutrons 14+7=21, differences 6/7/6, radius model 100000 cm) are internally and scientifically consistent. **No confirmed science/arithmetic/language error requiring a change was found; no question, answer, mark, explanation or figure was altered.** Total is the source's actual 100 (not assumed). |
| Hint scan | Case-insensitive scan of the whole source `src/` for `hint` and `تلميح` — **zero matches**; the content test also asserts this over the question data. **Hints removed: 0 (none existed).** Post-answer explanations/feedback retained unchanged. |
| Catalogue classification and date | Assembled a `_site` containing only this exam and ran `python3 landing/generate.py _site` — generated 1 exam (grade 7), semester s1, card links to `./grade-7-chemistry-l1-model-a-fri1812/`, title `Grade 7 Chemistry-L1-Model-A-FRI1812`, and date `17-12-2026` shown (from `landing/exams.json` override: grade 7, semester 1, chemistry). `_site` was removed afterwards (not committed). |
| Landing test suites | `python3 landing/tests/test_generate.py` — 117 passed, 8 skipped (exit 0). `python3 landing/tests/test_build_exams.py` — 5 passed, 1 skipped, after adding this source to `EXCLUDED_SOURCE_DIRS` and fixing one pre-existing omission (`7th-Physics-U1L1-4-Model-B-FRI1812`, already excluded in deploy/build scripts, was missing from the test list and failed parity before this change). `node landing/tests/gate.test.mjs` — 10/10 passed. |
| Source exclusion | `7th-Chemistry-L1-Model-A-FRI1812` added to the skip case in both `.github/workflows/deploy.yml` and `landing/scripts/build-exams.sh` (kept in parity by the suite above); the source folder is absent from the generated `_site` and no link to it exists in the catalogue. |
| Diff hygiene | `git diff --check` — passed. `npm audit` in the new project — 0 vulnerabilities after upgrading Vite 7.3.7 → 7.3.8 (GHSA-p4f5-76q4-ffq7) and adding Vitest. |

## Explicit limits

- **Real Google Sheets delivery:** not verified. Submission tests use Mock Fetch with synthetic data only; the global real `fetch` is stubbed to throw, proving tests never touch the network. No claim that any row reached a sheet. The adapter keeps the reference contract, `text/plain;charset=utf-8`, 30 s timeout, 3 attempts with 2 s/5 s delays, durable `pending:<EXAM_ID>:<attemptId>` storage, automatic resend on open, and a manual resend button reusing the same `attemptId` (all exercised by the 7 submit tests).
- **Full-site build:** not run (SUPER FAST path). `bash landing/scripts/build-exams.sh` (all ~95 exams) and `verify-site.py` were not executed; consequently 1 test in `test_build_exams.py` (built-`_site` exclusion) and 8 in `test_generate.py` were skipped for lack of a full `_site`. The standalone build, mini-`_site` catalogue generation, and the mock-build parity suite above were run instead. No claim is made about a full-site pass.
- **Visual inspection:** not run. No browser automation was used; desktop/mobile appearance is claimed only insofar as the source design files are byte-identical (see Design preservation) plus the added review/status screens reusing the source's existing classes. No screenshot claim.
- **Partial credit:** all branches are single-answer MCQ in the source, so scoring is all-or-nothing per branch exactly as in the source; no partial-credit rule existed to add, and none was invented. The payload summary still reports `partialQuestions`/`partialSubparts` (always 0 for this exam) per the reference contract.

## Reproduction

From this directory: `npm ci && npm run typecheck && npm test && npm run build`.
From the repository root: `python3 landing/tests/test_generate.py`, `python3 landing/tests/test_build_exams.py`, `node landing/tests/gate.test.mjs`.
Source snapshot: from the source directory, `sha256sum -c ../grade-7-chemistry-l1-model-a-fri1812/SOURCE_SHA256SUMS.txt`.
