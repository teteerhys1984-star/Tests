# Verification — Grade 8 English L1-4-FRI

Run on 10-12-2026 (UTC). No real student details were used.

## Source check

- Queried GitHub `main` at `1b4cf402677c1cc3d62444f92408a405fc899fdb`. The source folder exists; GitHub's recursive tree contains 36 file blobs. The 36 remote file paths exactly match the 36 tracked local source files.
- Reviewed the source README, question modules, grading and QA source, application component, and original `src/app/globals.css`. There are no image files in the source folder. The original stylesheet is carried into this app; the source question modules and scoring engine are imported as copied modules.
- SHA-256 check: all 36 entries in `SOURCE_SHA256SUMS.txt` passed `sha256sum -c`. SHA-256 of the manifest: `9d8a0d6eb32038acd4372ecfa9138dce56c3be885d9db97545f8bb192dddc0ab`.

## Content and scoring

- **16** main questions, **157** scored parts, **165** total marks, **13** integrated lesson sections, and **12** vocabulary prompts. The source total is retained; it is not changed to 100.
- No confirmed English/content/key error was found by the source checks; no source question or answer key was rewritten. The source's accepted equivalents and partial-credit rules are retained. Model answers produce 165/165; blank answers produce 0/165; checks cover partial credit and contractions.
- No student-facing hint component or separate hint text was found in the source UI. **0 hints removed**; question instructions and essential wording are preserved.
- Pre-submit review shows responses only. Correct answers and explanations become available after submission.

## Automated checks

- `npm run typecheck`: **passed**.
- `npm test` (Vitest): **5/5 passed** across source structure, model keys, accepted alternatives, unanswered/partial-credit examples, and Mock Fetch retries/receipt handling.
- `npm run build`: **passed**, one-file output `dist/index.html` (339.83 kB; 101.75 kB gzip).
- `python3 landing/tests/test_generate.py`: **104 passed, 8 skipped**. The skipped checks require a full prebuilt platform site/browser or similar data not produced by this focused check.
- `python3 landing/tests/test_build_exams.py`: build-script parity and exclusion checks passed (5 passed; the full-site-only assertion was skipped because this task did not rebuild every existing app).
- Generated an isolated one-exam site from this build, then ran `landing/scripts/verify-site.py`: **191 checks passed**. Verified exact folder/title, Grade 8 → Semester 1 → English placement, `addedAt=10-12-2026`, matching `EXAM_ID`, and that the source folder is absent from output. The full multi-exam platform build was not run.
- No browser-driven or visual inspection was performed. Existing standalone apps were not rebuilt; no existing exam content was edited.

## Google Sheets

The application uses the agreed root payload fields and `text/plain;charset=utf-8`, with a 30-second timeout per request, up to three attempts (2-second then 5-second delays), pending storage at `pending:grade-8-english-l1-4-fri:<attemptId>`, automatic retry on app open, and manual same-ID resend. Vitest validates this with **Mock Fetch only**. **No live Google Sheets request or actual receipt was verified**; success is shown only when the endpoint returns `ok: true` or `duplicate: true`.

## Platform and source exclusion

The catalog entry is fixed as Grade 8, Semester 1, English, title `Grade 8 English L1-4-FRI`, date `10-12-2026`. `8th-English-L1-4-FRI` is excluded explicitly in both `.github/workflows/deploy.yml` and `landing/scripts/build-exams.sh`; parity/exclusion tests pass. The published target is the independent `grade-8-english-l1-4-fri` folder.
