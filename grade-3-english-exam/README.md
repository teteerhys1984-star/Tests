# Grade 3 English-EXAM

Standalone interactive English exam for **Grade 3 · Semester 1 · English** (`EXAM_ID = grade-3-english-exam`).

- Built from source folder `3rd-English` with original design, assets, questions, answer keys, and explanations preserved.
- **7 questions / 14 subparts / 100 total marks.**
- Progress saving/restoring in `localStorage` (isolated under `grade-3-english-exam:*`).
- Pre-submission checklist, detailed results review, printable view, and downloadable TXT report.
- Teacher dashboard at `#/teacher` (default password: `somer173`).
- Google Sheets submission integration with 30s timeout, 3 attempts (2s/5s delays), offline queue (`pending:grade-3-english-exam:<attemptId>`), auto-retry on load, and manual resend.

## Commands
```bash
npm ci
npx tsc --noEmit
npm run build
```
