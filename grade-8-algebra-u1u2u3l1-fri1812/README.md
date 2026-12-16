# Grade 8 Algebra U1U2U3L1-FRI1812

Standalone Grade 8, Semester 1 Algebra exam. The student-facing title, index title, and report title are **Grade 8 Algebra U1U2U3L1-FRI1812**. The source directory is **`8th-Algebra-U1U2U3L1-FRI1812`**; that source name is used only to identify the original files and remains unchanged.

## Source and content

- All 30 tracked files in `8th-Algebra-U1U2U3L1-FRI1812` were checked, including React/TypeScript content, HTML/CSS, package files, and the verification script.
- The original question sequence, values, tables, styles, color palette, font declarations, layout, and marks are retained. The app has 15 questions, 45 scored branches (أ / ب / ج), 77 scored parts, and 100 marks.
- `src/index.css`, `src/styles/katex-lite.css`, and all components were copied without visual redesign.
- Arithmetic/answer checks were re-verified: `scripts/verify.ts` grades a full-score answer key (100/100) and validates every KaTeX expression.
- Pre-answer hints were removed (27 example-format placeholders that showed students the expected written form, plus strategy/format prompts embedded in question stems). All post-submission solutions, rules, and explanations remain.

## Features

- Isolated local-storage namespace (`grade-8-algebra-u1u2u3l1-fri1812:*`) for this exam; progress is saved and restored.
- Question navigation and an answer **review screen before submission**; final marks, percentage, Arabic achievement level, detailed breakdown, and full post-submission explanations.
- Downloadable TXT report.
- Teacher area (password gate) and class-wide result table.
- Google Sheets submission uses the established payload schema, `text/plain;charset=utf-8`, a 30-second per-attempt timeout, three attempts (2s then 5s delays), a persistent outbox under `pending:grade-8-algebra-u1u2u3l1-fri1812:<attemptId>`, automatic pending retries on opening, and manual resend with the same `attemptId`.
- The source directory is excluded from build/deployment; only this standalone exam is published under Grade 8 → Semester 1 → Mathematics (Algebra).

## Development and validation

```sh
npm ci
npx tsc --noEmit
npx --yes tsx scripts/verify.ts
npx --yes tsx tests/submit.ts
npm run build
```

See [`VERIFICATION.md`](VERIFICATION.md) for actual check results and [`SOURCE_SHA256SUMS.txt`](SOURCE_SHA256SUMS.txt) for SHA-256 digests of every source file.
