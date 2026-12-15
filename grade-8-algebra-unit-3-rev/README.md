# Grade 8 Algebra Unit 3-REV

Standalone Grade 8, Semester 1 Algebra exam. The student-facing title, index title, and report title are **Grade 8 Algebra Unit 3-REV**. The source directory is **`8th-Algebra-Unit2-Review`**; that source name is used only to identify the original files and remains unchanged.

## Source and content

- All 26 tracked files in `8th-Algebra-Unit2-Review` were checked, including the original React/TypeScript content, HTML/CSS, package files, and both JPEG design assets.
- The original question sequence, values, diagrams/assets, styles, section layout, and marks are retained. The app has 15 questions, 23 scored branches, and 100 marks.
- The source artwork, color palette, font declarations, paper/card layout, and responsive styles were copied without visual redesign. `src/index.css` and both image assets match the source byte-for-byte.
- Five pre-answer instructional hints/placeholders were removed; all answer explanations and solutions remain available after submission.

## Features

- Isolated local-storage namespace for this exam; progress is saved and restored.
- Question navigation and answer review before submission; final marks, percentage, Arabic achievement level, detailed breakdown, and answer explanations after submission.
- Downloadable TXT report and teacher area (password `somer173`).
- Google Sheets submission uses the platform payload schema, `text/plain;charset=utf-8`, a 30-second per-attempt timeout, three attempts (2s then 5s delays), a persistent pending outbox, automatic retries on opening, and manual resend with the same `attemptId`.
- The source directory is excluded from build/deployment; only this standalone exam is published.

## Development and validation

```sh
npm ci
npm run verify
npm run build
```

See [`VERIFICATION.md`](VERIFICATION.md) for actual check results and [`SOURCE_SHA256SUMS.txt`](SOURCE_SHA256SUMS.txt) for SHA-256 digests of every source file.
