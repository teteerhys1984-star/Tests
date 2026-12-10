# English Exam – Grade 4

A complete Next.js and PostgreSQL examination system with 16 mixed main questions, 100 individually marked parts, automatic marking, local progress restoration, UTF-8 reports, printable classroom materials, and an independent Teacher Area.

## Run locally

1. Install dependencies: `npm install`
2. Configure `DATABASE_URL` in `.env`.
3. Apply the database schema: `npx drizzle-kit push`
4. Start development: `npm run dev`
5. Open `/` for the student exam or `/teacher` for the Teacher Area.

For production, use `npm run build` followed by `npm run start`.

## Teacher Area

The default password is `somer173`. Set the `TEACHER_PASSWORD` environment variable to use a different password. The password gate is a basic interface barrier, not encryption or a full account security system.

The Teacher Area includes every question and answer, explanations, partial-mark rules, source repository/lesson/file references, mark distribution, stored student attempts, question-level performance, a printable examination, and a printable answer key.

## Curriculum inspection

Questions were authored after inspecting the selected lesson data, vocabulary, examples, exercises, and answer material in:

- `jakm92331-debug/English-Curriculum-SY`: Grade 4 lesson files 1–7 under `syrian-english-curriculum-platform/src/data/`.
- `johntaylorjt8870-cell/English-Course`: `src/lessons/lesson1/data.ts` through `lesson5/data.ts`, plus `lesson16/data.ts`, `lesson17/data.ts`, and `lesson18/data.ts` for the requested possessive and plural lessons.

The student exam payload is sanitized on the server. Correct answers and explanations are returned only after submission, or through password-gated teacher endpoints.

## Verification

Required checks:

```bash
npx next typegen
npm exec tsc -- --noEmit --pretty false
npm run build
```

Browser QA is available in `scripts/browser-qa.mjs`. With the production server running locally, install Chromium and run:

```bash
npx playwright install chromium
npx playwright install-deps chromium
node scripts/browser-qa.mjs
```

The suite exercises the running application at desktop and mobile sizes, captures screenshots in `qa/`, submits a complete exam, downloads and inspects the TXT report, verifies partial marking, checks both print documents, reviews the stored attempt in the Teacher Area, and removes its QA attempts afterward.
