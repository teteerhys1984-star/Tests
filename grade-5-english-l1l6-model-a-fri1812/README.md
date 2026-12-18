# Grade 5 English-L1L6-Model-A-FRI1812

Standalone Grade 5 English exam, Semester 1, Lessons 1–6. `EXAM_ID`: `grade-5-english-l1l6-model-a-fri1812`.

## Source and scoring

Content, options, keys and explanations were extracted from the source React/TypeScript application in `5th-English-L1L6-Model-A-FRI1812/src/data/exam.ts`; its components and grading/storage/report modules were also reviewed. There are 15 main questions, 45 one-mark subparts and 45 marks total. Source lesson attribution maps all marks directly to Lessons 1–6. There are no cross-lesson shared-mark items, so lesson overlap is 0 and lesson maxima sum to 45. No hints were present in the question data or UI. The original Baloo 2/Nunito typography, violet/pink palette, decorative SVG art, card layout and interaction styling have been retained.

## Run and checks

```sh
npm ci
npm run typecheck
npm test
npm run build
```

The separate `src` application is published as one standalone `dist/index.html`; source inputs remain outside the build output. The English interface is LTR; vocabulary prompts use isolated RTL Arabic. Device-specific screenshot assets from the source are retained in the original source folder and not shipped as exam content.

Submissions use the approved Sheets JSON contract, `text/plain;charset=utf-8`, a 30-second request timeout, three attempts (2s then 5s), and a pending key prefixed `pending:grade-5-english-l1l6-model-a-fri1812:`. Failed payloads are retried on app open; the app does not represent mock verification as proof of live delivery. Teacher password: `somer173`.

See [`VERIFICATION.md`](VERIFICATION.md) for executed checks and source hashes.
