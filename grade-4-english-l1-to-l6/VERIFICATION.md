# Verification — Grade 4 English L1-6 (`grade-4-english-l1-to-l6`)

All results below were **actually executed** on 04-12-2026 in the repository sandbox
(Node v22.22.3, npm 10.9.8, Python 3.11.2) on branch `arena/e1272769-tests`
(branched from `main` at `d06530b`; **merged with the latest `main` at `48aecf3`**
before the PR — which brought in PR #63 and the `5th-Math-U1-U2-L1-3` source
exclusion — and re-verified end-to-end afterwards).

## 1. TypeScript

```bash
cd grade-4-english-l1-to-l6 && npx tsc --noEmit
```

**Result: PASS (exit 0, no errors).**

## 2. Exam-specific & grading tests (Mock Fetch only)

```bash
cd grade-4-english-l1-to-l6 && npx vitest run
```

**Result: PASS — 4 files, 45/45 tests.**

| File | Tests | Covers |
|---|---|---|
| `preservation.test.ts` | 14 | SHA-256 of all 32 source files unchanged; exam data block byte-identical to source; head/style preserved (only the allowed internal id rename + appended platform CSS); zero `hint` tokens anywhere; EXAM_ID-namespaced storage; teacher password; Sheets endpoint/token parity with `grade5-math-unit1`; 12-field payload order; `text/plain` POST; 2000/5000 ms delays; 30000 ms timeout; pending-queue constants |
| `grading.test.ts` | 8 | 10 questions / 55 items / 55 marks / 6 lessons; full-credit 55/55 (100 %); documented partial scenario 47/55 (85.5 %) incl. `fridge`, `Grandma`, `A quarter past`, `brushes`, `interesting` alternatives; untouched ordering = 0; empty submission 0/55 (55 unanswered); per-question sums; lesson totals sum to 55 and to the awarded score |
| `workflow.test.ts` | 13 | welcome/start flow; EXAM_ID-isolated storage keys (no legacy `g4u1exam.*`); pre-submit review dialog (10 rows, answered state only, no answers/explanations/correctness); close/jump/confirm flows; results + 6-row lesson distribution card (55/55); 10 `.rq` / 55 `.ritem` / 55 `.rexpl` post-submission; UTF-8 BOM TXT report; new-attempt vs attempts log; mid-exam restore; submitted-state restore; teacher gate (`somer173`) + attempts detail; mute persistence; **duplicate-render guards** (item counts, `1.`–`n.` numbering, lesson headers, ordering badges, pills — each exactly once) |
| `submit.test.ts` | 10 | Mock Fetch only: exact 12-field payload + 11-field `summary` + `lessons`/`details` field sets; POST URL/method/content-type; production defaults (3 attempts, 2 s/5 s, 30 s); 3 failed attempts → pending saved under `pending:<EXAM_ID>:<attemptId>`; manual **Resend** reuses the same `attemptId` and clears pending; hung request aborted by timeout and retried; network rejection handled; **auto-resend on load** with same `attemptId` (success clears pending, failure keeps it); no live network call possible (fetch replaced before scripts run) |

**No live Google Sheets delivery is claimed** — every submission path in the suite
is served by an in-test mock. Live delivery requires a real browser submission and
a confirmed receipt from the Sheet, which was not performed.

## 3. Standalone build

```bash
cd grade-4-english-l1-to-l6 && npm ci && npm run build
```

**Result: PASS** — `dist/index.html` produced (324.33 kB single-file bundle,
96.87 kB gzip; contains the full embedded exam document, `EXAM_ID` and the
teacher gate). `npm ci` succeeded from the committed `package-lock.json`.

## 4. Landing / index & source-exclusion tests

```bash
python3 landing/tests/test_generate.py     # includes the new Grade4EnglishL1ToL6Index class
python3 landing/tests/test_build_exams.py  # includes 4th-Eng-L1-6 in EXCLUDED_SOURCE_DIRS
node landing/tests/gate.test.mjs           # global gate behaviour (unchanged)
```

**Result: PASS**

- `test_generate.py`: **58 tests OK** — card placed under **Grade 4 → الفصل الأول → English** with title `Grade 4 English L1-6` and fixed `addedAt` `04-12-2026`, stable across rebuilds, absent from every other grade/semester; all previously existing classes still pass.
- `test_build_exams.py`: **6 tests OK** — `4th-Eng-L1-6` skipped by both the `deploy.yml` script and `build-exams.sh` (fixture + real-repo parity), `grade-4-english-l1-to-l6` discovered and built, source-folder integrity assertions extended, `bash -n` syntax valid.
- `gate.test.mjs`: **10 pass / 0 fail** (global password behaviour untouched).

## 5. Full site build & index (end-to-end)

```bash
bash landing/scripts/build-exams.sh && python3 landing/generate.py _site
python3 landing/tests/test_generate.py     # now with the real _site (no skips)
python3 landing/tests/test_build_exams.py  # RealBuiltSiteExclusion executes
```

**Result: PASS**

- All **59 exam folders** built into `_site` (including the exams merged from
  the latest `main`); `_site/grade-4-english-l1-to-l6/index.html` present.
- `_site/4th-Eng-L1-6` does **not** exist; no `href="./4th-Eng-L1-6/"` anywhere in the index.
- `_site/index.html` links `./grade-4-english-l1-to-l6/` with title `Grade 4 English L1-6`.
- `test_generate.py`: **58/58 OK** with the real site (RealSite checks executed, not skipped).
- `test_build_exams.py`: **6/6 OK** (exclusion + presence assertions against the real `_site`;
  `4th-Eng-L1-6` **and** the newly merged `5th-Math-U1-U2-L1-3` both absent from `_site`).

## 6. Site verifier

```bash
python3 landing/scripts/verify-site.py _site
```

**Result: 694 / 696 checks pass.** The 2 failures are **pre-existing and
unrelated to this PR**: `grade-4-english-curriculum1n5-exam-23-11-2026` and
`8th-Chem-L1-3` do not embed their folder name / `EXAM_ID` anywhere in their
sources or builds (verified by grep), so the verifier's `EXAM_ID` presence check
can never pass for them on `main` either. Those unrelated exams were **not**
modified, per scope rules.

## 7. Source integrity

- SHA-256 of **all 32 files** in `4th-Eng-L1-6` recorded in
  `src/__tests__/preservation.test.ts` and re-checked after all builds:
  **0 mismatches — source untouched** (no file added, modified, deleted or moved).
- `git status` confirms changes are limited to: the new app folder,
  `landing/exams.json`, `landing/scripts/build-exams.sh`,
  `.github/workflows/deploy.yml`, `landing/tests/test_build_exams.py`,
  `landing/tests/test_generate.py`.

Key hashes (full list in the test file):

```
d08f0bf50e0801d2919075b8a71f45c4c2670550e4a151fd29c9bb612bf0669d  4th-Eng-L1-6/public/exam.html
549efbcd2be053a3a3d55c848b2ac535cde62b44eb88057fad57298511f203ff  4th-Eng-L1-6/index.html
a362cff2155ac0f604ef70f6679453f916f84237dbbb3fe1e8c006feb272ed0a  4th-Eng-L1-6/package.json
```

## 8. Hint removal

- The published exam contains **zero occurrences of `hint`/`hints`** (any case) —
  asserted by `preservation.test.ts` against the whole document and the data block.
- The source had no question-hint fields; its only `hint` token was the internal
  class/id of the “Answered X of 55 items” progress label, renamed internally to
  `submit-progress` (**zero visual or behavioural change**; the source stylesheet
  is otherwise byte-preserved).
- All post-answer/submission explanations and feedback are preserved (55 `.rexpl`
  elements after submission, TXT report, teacher key).

## 9. Browser visual checks — UNAVAILABLE

**Real desktop/mobile browser screenshots could not be produced in this
environment:** Playwright is installed but its browser binaries cannot be
downloaded (`npx playwright install chromium` fails — the browser CDN is outside
the sandbox's allowed hosts), and no system Chromium/Firefox binary exists.
Therefore:

- **Not executed:** real-browser desktop (≥1280 px) and mobile (≤420 px) visual
  comparison against the source shots.
- **Executed instead:** the full jsdom DOM suite above (which asserts structure,
  numbering, RTL wrapping, layout-relevant element counts, and renders every
  screen of the real document), plus the source project's original
  `4th-Eng-L1-6/shots/*.png` as the design reference (unchanged, hash-verified).

No screenshot-based claim is made.

## 10. Caveats

- Live Google Sheets delivery is **untested against the real endpoint** by design
  (tests use Mock Fetch only). The endpoint/token are copied verbatim from the
  `grade5-math-unit1` reference.
- The 1 pre-existing `verify-site.py` failure (§6) belongs to an unrelated exam.
- `landing/tests/test_build_exams.py::RealBuiltSiteExclusion` requires a built
  `_site` (it skips when absent); it was executed against a full real build here.
