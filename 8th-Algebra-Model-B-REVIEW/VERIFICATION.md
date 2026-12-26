# VERIFICATION — Grade 8 Algebra-Model-B-REVIEW

`EXAM_ID = grade-8-algebra-model-b-review` · source folder `8th-Algebra-Model-B-REVIEW` · branch `arena/7fe20b89-tests`

## 1. Source folder verification

The source folder `8th-Algebra-Model-B-REVIEW` exists and contains the complete extracted application (a full React + Vite + TypeScript + Tailwind project, not just a data dump):

- Config/build: `index.html`, `package.json`, `package-lock.json`, `tsconfig.json`, `vite.config.ts`
- Scripts: `scripts/audit.ts`, `scripts/model.ts`
- Source: `src/App.tsx`, `src/Results.tsx`, `src/Teacher.tsx`, `src/Tools.tsx`, `src/main.tsx`, `src/index.css`, `src/vite-env.d.ts`, `src/utils/cn.ts`
- Exam: `src/exam/{index,types,lessons,mathparse,grade,data1,data2,data3}.ts`
- Assets: `src/assets/art1.jpg` … `art4.jpg`

**Files/assets inspected: 21 source files** (all listed above), including every question, answer key, explanation, grading rule, math parser, lesson catalog, and the four cover illustrations. The source is a complete React application with embedded questions and answers; no separate question/answer files are required and none were missing. No recovery was needed.

## 2. Questions, sub-questions, total marks

- **20 questions**, each with exactly **3 branches (sub-questions)** → **60 branches**.
- Each question = **5 marks**; **total = 100 marks** (verified from the data, not assumed).
- Answer-type distribution: blanks 40, mcq 4, multi 3, tfs 5, match 3, order 2, tfj 3.
- All 12 selected lessons (U1L1–U1L4, U2L1–U2L5, U3L1–U3L3) have primary branch references; a branch is attributed to its primary lesson once, so the exam total is not double-counted while lesson-level reporting stays accurate.

## 3. Confirmed corrections

No mathematical, grading, or content errors were found. The source's own `scripts/audit.ts` (20 questions, 60 branches, total 100, unique sequential ids, model answers = full marks, empty = zero, all 12 lessons covered, no Unit 3 lessons 4–6, no units above 3, all pages valid, all 457 math chunks parse + render in KaTeX, all answer keys parsable, form/partial-credit probes) passed with **zero failures**.

The only changes made were platform integration (see §5). **No question, answer, explanation, image, expression, or design element was corrected, deleted, shortened, rewritten, reordered, or omitted.** No speculative changes were made.

## 4. Hints removed

**0.** No question hints exist in the source. The three `className="hint"` labels in `src/Tools.tsx` ("يمكن اختيار أكثر من إجابة", "التعليل المناسب", "لكل سطر موضع واحد مختلف عن بقية الأسطر") are input-type affordances/instructions, not answer hints; they are part of the original design and were preserved. Explanations and post-answer feedback were retained in full.

## 5. Original design and content preservation

Preserved exactly: original layout, colors, typography (Cairo), spacing, dimensions, backgrounds, borders, buttons, cards, illustrations (`art1–4.jpg`), animations, and responsive behavior; every question, sub-question, choice, answer, explanation, image, diagram, mathematical expression, and feature; original question order, wording, structure, and marks.

`git diff --stat HEAD` confirms the exam **content** files are byte-identical to the original source (no changes):

```
src/exam/data1.ts, data2.ts, data3.ts, grade.ts, mathparse.ts, types.ts, lessons.ts, index.ts
src/Tools.tsx, src/main.tsx, src/utils/cn.ts, src/vite-env.d.ts
scripts/audit.ts, scripts/model.ts
src/assets/art1.jpg, art2.jpg, art3.jpg, art4.jpg
```

The integration layer was **added on top** without replacing working source functionality:
- **New:** `src/config.ts`, `src/storage.ts`, `src/submit.ts`, `src/report.ts`, `tests/*`
- **Wiring only** (JSX/design preserved): `src/App.tsx` (isolated storage + submit + retry-on-load + resend), `src/Results.tsx` (status banner + resend; `summarize`/`downloadReport` moved to `report.ts`), `src/Teacher.tsx` (import path for `summarize`)
- **Additive CSS** only: `.send` submission-status banner styles in `src/index.css` (31 insertions, 0 deletions to existing rules)
- `index.html`: title + `exam-added-at`/theme/description meta (classification + convention)
- `package.json`/`package-lock.json`: `tsx` devDependency + `test` script
- `landing/exams.json`: registration entry

## 6. Algebra and grading verification

The full mathematical audit passed (see §3). Highlights verified independently in `tests/grading.test.ts`:

- **Like/unlike terms & simplification:** `q1b` `4a − 3b + 2 − (2a − 3b + 5) = 2a − 3` (the `b` terms cancel); form `poly` accepts `2a-3` and `−3+2a` (equivalent ordering), awards 0.5 for the correct but unsimplified `4a-3b+2-2a+3b-5`, 0 for `2a+3`.
- **Distributive property / brackets / order of operations:** `q9a` ordering of `A = 7x − 3(x − 4)` → `7x − 3x + 12` → `(7−3)x + 12` → `4x + 12`; `q16a` `4(3x+2) = 12x+8` (full) vs `4(3x+2)` (0.5, not expanded).
- **Fractions / signs / exponents / powers:** `q3a` `3/4 × (−8/9) = −2/3` (reduced; `-4/6` → 0.5); `q13b` `(−2/3)^(−3) = −27/8`; `q18a` `(−2)^3 × (−2)^(−5) = (−2)^(−2) = 1/4`; sign of product `q15a` (4 negative factors → positive).
- **Identities/formulas:** `q9b` factoring `6x + 18 = 6(x+3)` (full) vs `3(2x+6)` (0.5, incomplete) vs `6x+18` (0.5, not factored); `q14b` `(2a)^3 = 8a^3`, `(a/2)^3 = a^3/8`.
- **Substitution/evaluation:** `q1c` `P = 4·2 − 3·(−1) + 2 = 13`, opposite `−13`, `P − (2a−3b+5) = 1`; `q7c` `C = 2(−8) − 4 + 5 = −15` at `x = −2`.
- **Equations/inequalities:** `q19a` symbolic equality test (①② true for all x, ③ false); `q19b` substitution `x = 1` gives LHS 6 ≠ RHS 0.
- **Equivalent forms:** `a/2`, `0.5a`, `1/2a` all accepted for `1/2 a`; `−6ab` ≡ `−6ba`; `−27/8` ≡ `27/−8`.
- **Partial credit:** branch score rounded to the nearest quarter; `tfj` split 0.4 (verdict) / 0.6 (reason); multi-answer `(tp − fp)/ans.length`. Verified: `q7b` one-right = 1, `q3c {0,1,3}` = 0.5, `q12b` right-verdict-wrong-reason = 0.75.
- **Correct totals/marks:** every question = 5, total = 100; model answers grade full, empty grades zero.

**RTL/LTR math:** Arabic text remains RTL; all `|math|` segments render LTR inside `<bdi dir="ltr">` with KaTeX. No page-wide LTR, no manual reversal. All 457 math chunks parse and render without error on the parser/KaTeX path.

## 7. Tests / build results

Run from `8th-Algebra-Model-B-REVIEW/`:

| Check | Command | Result |
|---|---|---|
| TypeScript | `npx tsc --noEmit` | **PASS** (exit 0, no errors) |
| Exam tests | `npx tsx --test tests/*.test.ts` | **28/28 pass**, 0 fail, 0 skipped |
| Grading tests | `tests/grading.test.ts` (in suite) | PASS (structure, model answers, partial credit, form checks, equivalence, coverage, KaTeX render) |
| Submit tests (Mock Fetch) | `tests/submit.test.ts` (in suite) | PASS (payload contract, success, retry 2s/5s, pending save, retry-on-load, timeout, duplicate, manual resend) |
| Storage tests | `tests/storage.test.ts` (in suite) | PASS (EXAM_ID isolation, read/write/remove, invalid-value filtering) |
| Source audit | `npx tsx scripts/audit.ts` | **ALL AUDIT CHECKS PASSED** |
| Production build | `npm run build` | **PASS** — single self-contained `dist/index.html` (3,165,956 bytes ≈ 3.1 MB) |
| Platform indexing | `python3 landing/generate.py _site` | Exam indexed under **Grade 8 · الفصل الأول · الرياضيات**, `addedAt 26-12-2026` |
| Platform build parity | `python3 landing/tests/test_build_exams.py` | **OK** (6 tests, 1 skipped — full-site assertion needs all exams built) |
| Landing generator | `python3 landing/tests/test_generate.py` | **OK** (skipped=8 are full-site-dependent cases) |

**No failures.**

**Skipped / unavailable checks (disclosed):**
- **Browser visual QA (mobile/desktop):** not performed — no Chromium/Playwright browser is available in this environment. The responsive behavior and RTL/LTR math rendering were verified at the code/CSS level and via the KaTeX parse/render audit, but no screenshots were captured. (Same limitation as the sibling `8th-Algebra-Model-A-REVIEW` exam.)
- **Full-platform `_site` build of every exam:** not run (would build ~150 exams). The deploy workflow parity test confirms `8th-Algebra-Model-B-REVIEW` is discovered and built as a standalone exam (has `package.json`, not in the source-exclusion skip list), and a targeted `_site` build + `generate.py` confirmed correct indexing.

## 8. Google Sheets status

- **Implementation:** complete and follows the exact `grade5-math-unit1` contract (`src/submit.ts`). Payload fields: `token, attemptId, examId, examTitle, studentName, startAt, submitAt, elapsedSec, summary, lessons, details, reportText`. `Content-Type: text/plain;charset=utf-8`. 3 attempts with 2 s and 5 s delays, 30 s per-attempt timeout, `pending:grade-8-algebra-model-b-review:<attemptId>` storage, automatic retry on next load, and manual resend reusing the same `attemptId`.
- **Tests:** all use **Mock Fetch** (a fake in-test fetch; the real `fetch` is disabled and asserted never called). No real student data is sent.
- **Actual delivery:** **NOT verified.** No real submission was made to the deployed Google Apps Script endpoint, and no receipt was confirmed. The endpoint URL/token reuse the platform's existing `grade-8-algebra-model-a-review` contract values. **Mock Fetch ≠ actual delivery** — no actual Google Sheets delivery is claimed.

## 9. SHA-256 source integrity

The preserved source content files are byte-identical to the original (`git diff --stat HEAD` empty for all of them). SHA-256 of the preserved content:

```
765de4fc40f54d30592a73f4a4191e52fb656889b347190990dfc8c402516a8e  src/exam/data1.ts
49b6f78d72a7e5fe7d0545a9a4e7dec07d9e0fef46c95031929f78fc9e3df948  src/exam/data2.ts
abc2b6340e8f8e009223f47d9eea68c02a0014150d666b5d144909e055a74f0b  src/exam/data3.ts
e5ca84906880aaccfb9e57bd698f22fba0e9ee5d5ce3f6fcc57040e05fbf60f8  src/exam/grade.ts
b0e15eff74af931cf99dca4be2c3b078dd6a6c3c16b4bcbc394e170a816a8a32  src/exam/mathparse.ts
57b757086a27a6e426d215d12a6745c5495d7061fc8ae635c57481603546134a  src/exam/types.ts
7c129756dec1fc5175a602e03af482ed8dd1d340e68e5c837b1643b3187c471d  src/exam/lessons.ts
b66bcc74f63cad22e21a14a26ab53bf0cce4b861bc1f9116c3b508d229cab3ac  src/exam/index.ts
12775e7526fa0da1826fa6780ca78ca3a4a088c59307c5f4b04f98ded449ab73  src/Tools.tsx
f268dc44f71240012de0cfb1569d8ac906265cccd45eb3a99059c1a663d2f830  src/main.tsx
d1f1e0d62cb8d8d1e04c26e14de842d8a151f75812d81b046c65b5d1fe8e4b27  src/utils/cn.ts
65996936fbb042915f7b74a200fcdde7e410f32a669b1ab9597cfaa4b0faddb5  src/vite-env.d.ts
364cf821c96e06eb7c2231e958954e864c310b1a7f6138e5231820c2d91f0436  scripts/audit.ts
cef2f7722e4dbf073735677ce672ba624e1138f454e53bc72fa7726802355b84  scripts/model.ts
7f51e2b5ad08d61236af36c0ede50f1981f9bb0d73c3ca099b4da21400b4dadf  src/assets/art1.jpg
5ef3921de305cd009738ca470d9012c653f51f5190e8b1f6727684b1b6c9534d  src/assets/art2.jpg
0ae105aca5a95b5b4fd772e59d7e2c51ec36245c3036d982288d9a525af1045d  src/assets/art3.jpg
3588b7fe821dc125c7f2c57f29a190a7b714beb99dd94e1ae015f20529b3fe38  src/assets/art4.jpg
```

Result: **source integrity verified** — all exam content, grading, math parser, lessons, design components, and assets are unchanged; only the integration layer was added.

## 10. PR, branch, mergeability

- **Branch:** `arena/7fe20b89-tests` (session branch, branched from `main` @ `bb360d8`).
- **PR:** one pull request targeting `main` (created via `gh`; **not merged**).
- **Mergeability:** see the PR status in the final report / GitHub checks. The change is additive to a single exam folder plus one registration line in `landing/exams.json`, so it does not touch shared platform behavior, other exams, the landing-page design, or deployment workflows.
