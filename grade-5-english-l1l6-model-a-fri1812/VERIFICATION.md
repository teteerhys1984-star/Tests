# Verification — Grade 5 English Model A

## Source and integrity

- Read/reviewed all 22 non-screenshot source files and identified all 15 supplied QA screenshots (37 files total). Exam questions and keys were in `src/data/exam.ts`; grading logic in `src/lib/grading.ts`; UI, reports, persistence, teacher tools and SVG decoration in the remaining application files.
- Source contains 15 main questions, 45 subparts, 1 mark each = 45 total marks. Lesson membership follows each source item's explicit `source.lesson` (Lessons 1–6); totals are generated centrally. No overlap: 0 marks; lesson maxima sum to 45.
- Hint audit: no `hint` data or pre-answer hint component was present; 0 hints removed. Post-answer explanations retained.
- No confirmed English error requiring an editorial content change was found in assessed content. Exact lesson reading passages were retained. Normalization was improved to ignore case and ordinary punctuation for typed answers.
- Original student UI CSS/colors/fonts/SVG design retained; source's screen captures stayed in the original source directory. RTL is restricted to Arabic vocabulary prompts; exam content otherwise is LTR. Automated browser screenshot/device testing was not available/executed.
- `SOURCE_SHA256SUMS.txt` contains SHA-256 digests of the 22 non-screenshot source files; generated before test/app work. Verification command: `sha256sum -c grade-5-english-l1l6-model-a-fri1812/SOURCE_SHA256SUMS.txt` from repository root.

## Executed checks

- `npm run typecheck`: passed (TypeScript `tsc --noEmit`).
- `npm test`: passed, 3/3 Vitest tests (question totals, no hints, grading, lesson totals/overlap and Sheets payload shape).
- `npm run build`: passed; Vite produced a single-file `dist/index.html` (323.98 kB in the final app build).
- Full deployment build passed for the then-current 108 exam folders. After fast-forwarding the latest `origin/main` (which added a separate Grade 8 English app), that new app was built individually and the updated site/index generated with 109 published exams. The new exam is present at `_site/grade-5-english-l1l6-model-a-fri1812/index.html`; the source folder is excluded. Index registration is Grade 5 / Semester 1 / English with the fixed date.
- Platform tests: `python3 -m unittest discover -s landing/tests -v` passed 126/126 after the site build. The site verifier ran 1,155 checks but exited nonzero on three existing EXAM_ID checks in unrelated older published folders (`5th-Arabic-spelling-All-Model-B-FRI1812`, `grade-4-english-curriculum1n5-exam-23-11-2026`, `grade-5-arabic-reading-comprehension-all-model-b-fri1812`); the new exam route was included and the source remained excluded. Live-browser/device tests were not run.
- Sheets transport has only been verified structurally by tests; no live Google Sheets request was made. Therefore delivery to the real spreadsheet is unverified.
- `npm install` reported 1 critical severity dependency advisory; no automatic force upgrade was applied.
