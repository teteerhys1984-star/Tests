# Grade 8 English L1-4-FRI

Standalone, single-file Vite application for Grade 8 · Semester 1 · English. Public title and exam identifier are `Grade 8 English L1-4-FRI` and `grade-8-english-l1-4-fri`.

## Source fidelity and content

Built from the tracked source folder `../8th-English-L1-4-FRI` (36 files). Its source `src/app/globals.css` is carried forward as the app stylesheet and its question modules, order, marks, accepted answers, explanations, and grading rules are used directly. No source image files were present. The source defines 16 main questions, 157 scored parts, 165 marks, 13 integrated lesson sections, and 12 shared-vocabulary prompts. This is the source's total; it is not normalized to 100.

The build keeps the source's LTR English typography, slate/teal/gold palette, cards, hero, reading contexts, question navigation, and responsive layout. Student-facing feedback is only shown after submission. No separate student hint text/component was found in the source UI; therefore 0 hints were removed and no question information was deleted.

## Student and teacher features

- Separate namespaced local-storage keys using this exam's `EXAM_ID`.
- Autosaved answers, name, current question, active/review phase, and start timestamp; progress restores after reload.
- Question-map navigation and a pre-submit answer-only review; correct answers remain hidden until submission.
- Item-level grading using the source grading module, including source-supported equivalent answers and partial credit.
- Detailed score, percentage, grade description, per-question/per-part review, explanations, and downloadable UTF-8 TXT report.
- Teacher Area password: `somer173`. As with the static platform's other apps, this client-side gate is a convenience barrier, not server-side authentication; the answer data is in the app bundle.
- Google Sheets uses the `grade5-math-unit1` payload contract, text/plain UTF-8, 30-second per-attempt timeout, three attempts with 2/5-second delays, local `pending:<EXAM_ID>:<attemptId>` persistence, automatic retry on open, and same-ID manual retry. The UI reports confirmed only for a response body containing `ok: true` or `duplicate: true`.

## Development and validation

```sh
npm ci
npm run typecheck
npm test
npm run build
```

`EXAM_ADDED_AT` is fixed to `10-12-2026`. The original source folder is explicitly excluded from both the deployment workflow and the local build simulation; only this standalone app publishes.

See [`VERIFICATION.md`](VERIFICATION.md) for actual checks and [`SOURCE_SHA256SUMS.txt`](SOURCE_SHA256SUMS.txt) for the reviewed source-file digests.
