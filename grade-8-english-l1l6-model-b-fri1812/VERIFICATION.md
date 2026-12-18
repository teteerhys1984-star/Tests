# Verification — Grade 8 English Model B (Lessons 1–6)

## Source and content review

- Reviewed the 12-file source project `8th-English-L1L6-Model-B-FRI1812`, including the question/key data, grading logic, React UI, stylesheet, inline SVG artwork, sound utility, HTML, and build configuration. The original source folder was left untouched; the standalone app is a separate copy.
- Reviewed all 45 prompts, options, answer keys, accepted-answer alternatives, explanations, lesson references, order, and marks. Verified 15 questions × 3 branches × 2 marks = **90 marks**. The 15 vocabulary items are distinct; two reading passages appear in Q4 and Q8.
- Confirmed corrections in the published copy only: (1) Q4 passage grammar/redundancy edits with meaning preserved; (2) Q5c now asks for the past participle and keys `finished` because `had` is already printed; (3) Q8 passage punctuation/grammar cleanup; and (4) removed Q8c's keyword-only full-credit shortcut. The focused content tests cover the Q5c key, Q8c contradictory-answer behavior, and answer/option consistency. No other question, choice, answer, explanation, order, or mark was changed.
- Source hint search (`rg -ni 'hint' 8th-English-L1L6-Model-B-FRI1812`) returned **0 matches**. The published UI has no pre-answer hint control; post-answer explanations remain in results, the teacher key, and TXT report.
- The published stylesheet is byte-identical to the source; the HTML differs only in its exam title. The original typography, colors, layout, inline graphics, sound cues, and English LTR UI were retained; only Arabic prompts are RTL.
- First-listed lesson maxima: L1 **22**, L2 **18**, L3 **12**, L4 **18**, L5 **14**, L6 **6** (90). Q14c also cites Lesson 4 as well as Lesson 6; with this shared part attributed to both, citation-inclusive maxima are **22, 18, 12, 20, 14, 6** (92). Q14c is still graded once, so the exam total remains 90.
- `SOURCE_SHA256SUMS.txt` contains per-file SHA-256 values for all 12 original source files. `sha256sum -c grade-8-english-l1l6-model-b-fri1812/SOURCE_SHA256SUMS.txt` → **12/12 OK**.

## Standalone app checks

- `npm ci`: **passed**; installed the locked dependencies. Resolved Vite to 7.3.8 and Vitest to 5.1.2 to address the audit findings; the resulting `npm audit --audit-level=low` reported **0 vulnerabilities**.
- `npm run typecheck`: **passed** (`tsc --noEmit`).
- `npm test`: **passed, 17/17 Vitest tests** (2 files). Coverage includes exam structure and total marks, content/key consistency, partial and blank grading, lesson-overlap accounting, Q5c/Q8c grading, EXAM_ID storage isolation, exact Sheets payload schemas, retry schedule and timeout, page-hide pending persistence, pending replay, and mock transport behavior.
- `npm run build`: **passed**; Vite emitted a single-file `dist/index.html` (**314.79 kB**, 89.86 kB gzip).

## Repository and publication checks

- `bash landing/scripts/build-exams.sh` completed the full **113-exam** build (`BUILD_STEP_OK exam folders: 113`). Existing lockfile-installed `node_modules` were reused for this build (the build command's repeated per-exam `npm ci` was skipped); every project's `npm run build` ran. The Grade 8 Model B source folder was skipped as a non-standalone source project.
- `python3 landing/generate.py _site`: **passed**, generated the index for 113 exams. Registry tests verify Grade 8 → Semester 1 → English, title `Grade 8 English-L1L6-Model-B-FRI1812`, fixed `addedAt` `18-12-2026`, and that only the standalone slug is listed.
- `python3 landing/scripts/verify-site.py _site`: **1,200 checks; 1,196 passed and 4 failed**. The new exam passed its applicable route, link, ID, and source-exclusion checks. The four failures are EXAM_ID checks in unrelated pages: `5th-Arabic-spelling-All-Model-B-FRI1812`, `grade-4-english-curriculum1n5-exam-23-11-2026`, `grade-5-arabic-reading-comprehension-all-model-b-fri1812`, and `grade-8-english-l1l6-model-a-fri1812`.
- `python3 -m unittest discover -s landing/tests`: **128/128 passed**, including registry, category/date, build-script/deploy-workflow source exclusion, and full-site link checks.
- `node landing/tests/gate.test.mjs`: **10/10 passed**.
- `git diff --check`, `bash -n landing/scripts/build-exams.sh`, `python3 -m json.tool landing/exams.json`, and source checksum verification: **passed**.

## Limits

- No browser executable was available, so phone/desktop visual checks and screenshots were not run.
- Google Sheets delivery was exercised with Mock Fetch only; **no live request or real student data was used**, so actual spreadsheet receipt is unverified.
