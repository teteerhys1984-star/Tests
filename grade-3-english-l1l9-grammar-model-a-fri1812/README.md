# Grade 3 English-L1L9&Grammar-Model-A-FRI1812

Independent standalone exam for **Grade 3 · Semester 1 · English · Lessons 1–9 & Grammar (Model A)**.

- `EXAM_ID`: `grade-3-english-l1l9-grammar-model-a-fri1812`
- Source: `3th-English-L1L9&Grammar-Model-A-FRI1812/` (excluded from publication; this app is the deployable copy)
- Registered in the platform index as: Grade 3 → Semester 1 → English, fixed `addedAt` `18-12-2026`
- 20 main questions × 3 parts = **60 scored parts**, **66 marks** (54 single-mark parts + 6 word-ordering parts worth 2 marks each)
- Lesson distribution counted once per part: Lessons 1–9 = 33 marks, Grammar = 33 marks (see below)
- Original source design retained: colours, fonts, cards, decorations, clocks, word tiles, sounds and responsive layout
- English LTR interface; the 15 Arabic vocabulary prompts are explicitly RTL
- Includes answer autosave/recovery, **answer review before submit**, automatic marking with normalized
  written answers and partial credit, detailed explanations, TXT report, teacher access (`somer173`),
  isolated storage (all keys prefixed with the `EXAM_ID`) and the platform Google Sheets contract
  (`pending:<EXAM_ID>:<attemptId>` retry, same-attempt resend)

## Marks by lesson (66 total)

| Lesson | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | Grammar | Total |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Marks | 2 | 3 | 6 | 3 | 1 | 5 | 7 | 2 | 4 | 33 | 66 |

Every scored part carries exactly one verified source lesson, so no mark is counted twice even though
several main questions draw on more than one lesson.

Install and check locally:

```sh
npm ci
npm test
npx tsc --noEmit
npm run build
```

See [`VERIFICATION.md`](./VERIFICATION.md) for the checks actually executed and the source
SHA-256 manifest (`SOURCE_SHA256SUMS.txt`).
