# Verification record

**Execution date:** 17 December 2026 (UTC)

**Exam ID:** `grade-7-physics-u1l1-4-model-a-fri1812`

**Source:** `../7th-Physics-U1L1-4-Model-A-FRI1812`

Only checks actually run in this work session are recorded below. "Not run" and "not verified" are explicit, not inferred from other passing checks.

## Passed checks

| Check | Result |
|---|---|
| Independent project TypeScript | `npm run typecheck` — passed. |
| Independent project unit tests | `npm test` — 27/27 passed across 6 Vitest files (`content`, `direction`, `grading`, `report`, `store`, `submit`). Content checks include all ten question entries, order, part counts, 10 marks per question, total 100, and lesson sequence `[2, 1, 4, 3, 1, 2, 4, 1, 3, 2]`; direction tests render Arabic prose around a KaTeX equation/unit and assert the RTL document and isolated LTR contexts; report tests check all ten questions and 30 branches plus marks, grade, explanation, and timing. |
| Independent single-file production build | `npm run build` — passed with patched Vite 7.3.8; produced the self-contained `dist/index.html` (1,088,586 bytes; 1,088.59 kB, 532.48 kB gzip). |
| Source snapshot integrity | `sha256sum -c SOURCE_SHA256SUMS.txt` against the source directory — all 46 files passed; source directory has 46 files; `git diff --quiet -- 7th-Physics-U1L1-4-Model-A-FRI1812` confirmed no source changes. The checksummed source `src/data/exam.ts` is SHA-256 `650b6b7a78672a29e3ec68d69282578e60d48b3f2994a688842183cc202d7ed9`. The SHA-256 of the sorted 46-entry checksum manifest (and therefore the recorded tree digest) is `2551d9dc28b6821950bc8ceb8e3e33bf798d8569142a5acb0dfc92a9f736f63a`. |
| Source content / marks / lessons | Inspected exam data; 10 questions, 30 answer parts, 100 total marks. Lesson distribution: lesson 1: 3 questions / 30 marks; lesson 2: 3 / 30; lesson 3: 2 / 20; lesson 4: 2 / 20. No confirmed science, arithmetic, or language error requiring a question/key change was found. The independent content test checks the explicit source-order sequence listed above. |
| Displayed hint scan | A case-insensitive scan of source exam data and student input/flow components for `hint(s)` and `تلميح/تلميحات` returned zero matches. Explanations and feedback remain in the answer keys and report. |
| Writing direction | `tests/direction.test.ts` checks the source document `lang="ar" dir="rtl"`, the CSS `direction:ltr; unicode-bidi:isolate` rule, server-rendered Arabic prose surrounding an isolated LTR KaTeX equation with an `m/s` unit, and explicit LTR calculation-entry/scale contexts. Visual bidi rendering was not tested in a browser. |
| LaTeX font assets | Checked all 20 local KaTeX CSS URL references; none are missing. All 20 bundled `.woff2` font files have the WOFF2 signature. |
| Catalogue classification and date | `python3 landing/tests/test_generate.py` — 117 passed, 0 skipped with the full `_site` present. Includes the new exam's grade/term/subject/title/date assertions. `landing/exams.json` parsed as valid JSON. Date: `17-12-2026`. |
| Full deployment build | `bash landing/scripts/build-exams.sh` — passed; built 94 standalone exam folders including this exam. After the final scoring/report refinements, reran this app's production build and refreshed its `_site/<EXAM_ID>/index.html`; `python3 landing/generate.py _site` then regenerated the catalogue for 94 exams across 6 grades. |
| Source exclusion and deployed links | `python3 landing/tests/test_build_exams.py` — 6/6 passed with no skips; built-site assertions confirm the original source directory is absent and links resolve. Direct checks also confirmed `_site/grade-7-physics-u1l1-4-model-a-fri1812/index.html` exists and `_site/7th-Physics-U1L1-4-Model-A-FRI1812` does not. `.github/workflows/deploy.yml` also excludes the source path. |
| Existing platform gate | `node landing/tests/gate.test.mjs` — 10/10 passed. |
| Diff hygiene | `git diff --check` — passed at time of execution. |

## Explicit limits

- **Real Google Sheets delivery:** not verified. Submission tests use Mock Fetch only, with synthetic data; no claim is made that any row reached a sheet. The adapter keeps the reference request contract, `text/plain;charset=utf-8`, a 30-second timeout, three total attempts with 2- and 5-second delays, durable `pending:<EXAM_ID>:<attemptId>` storage, and automatic/manual retries using the same attempt ID.
- **Full-site validation:** `python3 landing/scripts/verify-site.py _site` inspected the generated website and reported **1 failure out of 1,029 checks**, in the pre-existing, otherwise unmodified `grade-4-english-curriculum1n5-exam-23-11-2026` page: the validator could not find its `EXAM_ID` in that project's built HTML. The new Grade 7 Physics page and its catalogue link passed. This unrelated project was not changed. The dedicated source-exclusion suite passed 6/6.
- **Visual inspection:** not run. No Chromium, Chrome, Firefox, Playwright, or Puppeteer executable/driver was available in the workspace. Therefore desktop/mobile appearance, browser interaction, and visual bidi rendering are not claimed as visually verified.
- **Dependency audit:** initial `npm install --save-dev vitest` surfaced one critical Vite advisory (`GHSA-p4f5-76q4-ffq7`, affected range `>=7.0.0 <7.3.8`). Upgraded the independent app's direct Vite dependency to 7.3.8; `npm audit` then reported **0 vulnerabilities** for this project. During the full-site build, several other existing exam projects printed their own audit warnings; they were outside this change and were not modified.

## Reproduction

From this directory, run `npm ci && npm run typecheck && npm test && npm run build`. From the repository root, reproduce the full deployment checks with `bash landing/scripts/build-exams.sh`, `python3 landing/generate.py _site`, `python3 landing/tests/test_generate.py`, `python3 landing/tests/test_build_exams.py`, `node landing/tests/gate.test.mjs`, and `python3 landing/scripts/verify-site.py _site` (the last command currently reports the unrelated Grade 4 validation failure recorded above). To verify the source snapshot, run from the source directory:

```bash
sha256sum -c ../grade-7-physics-u1l1-4-model-a-fri1812/SOURCE_SHA256SUMS.txt
```
