# Grade 8 Algebra Examination

A complete Arabic RTL React, Vite and TypeScript examination. The primary reference's Cairo typography, split welcome composition, header, question navigation, three-part workspace, scientific panel and contact footer are adapted to the requested orange/yellow palette and a new locally stored creative cover.

## Run

```sh
npm install
npm run dev
```

Production:

```sh
npm run build
npm run preview
```

Deploy the entire `dist/` directory, including its local images, fonts and sound files. The generated index should be served by a web server, not opened directly as a file.

## Examination

- Exactly 20 questions, with exactly 3 independent branches each: 60 branches.
- Each question is worth 5 points, distributed 1 + 2 + 2. Total: 100.
- Each of the 12 selected lessons has exactly 5 primary branch references.
- Choice, true/false with justification, numbers, fractions, expressions, construction, matching, ordering, error correction, contexts and structured working.
- KaTeX display, isolated LTR mathematics, English numerals and a local-font MathLive editor.
- Local scientific keys are attached only to branches needing mathematical writing. Numeric fields include a sign toggle for phone keyboards without a minus key.
- Exact mathematical comparison, equivalent fractions and expressions, explicit field rubrics and partial-credit rules. Construction accepts different valid answers.
- Student name is the only requested student information. No examination timing is collected or stored.
- Answers and position persist in localStorage. Submission opens real results immediately, without a confirmation dialog.
- Detailed results, UTF-8 TXT download with bidirectional math isolation, complete printing and locally generated WAV sounds.

## Teacher Entry

Use the separate teacher entry in the header. The requested default password is `somer173`.

The teacher area contains all questions, solutions, criteria, partial-credit rules, exact pinned curriculum references, the coverage blueprint, local attempts, report/print access, grade overrides and review comments.

Attempts are stored only in the browser that took the examination. There is no database, remote grading service, analytics or Google Sheets integration. The password is a client-side interface gate, not server-side authentication; this application is not a secure proctoring system. Keys are never rendered in the student workspace before submission.

## Curriculum

Authoritative source: https://github.com/teteerhys1984-star/Interactive-Algebra-Grade8

Pinned revision: `d7a44e848d6ca0d0dc93c46c43eda10bd5606e37`.

The selected actual lesson contents and relevant imported data, teacher solutions and source audits were inspected before authoring. No questions assess Unit 3 lessons 4-6 or Unit 4. The unnumbered Unit 2 exercise source is cited by original exercise number and exact supporting file, without invented page numbers.

See `docs/CURRICULUM-BLUEPRINT.md`, `docs/SOURCE-INSPECTION.md` and the in-application teacher blueprint.

## Checks

```sh
npx tsx --test tests/*.test.ts
npx tsc --noEmit
npm run build
```

With the application running on port 5173:

```sh
npx tsx tests/browser-qa.ts
npx tsx tests/extra-browser-qa.ts
```

To test a production preview on port 5175:

```sh
APP_URL=http://localhost:5175 npx tsx tests/browser-qa.ts
APP_URL=http://localhost:5175 npx tsx tests/extra-browser-qa.ts
```

The browser checks use Playwright Chromium. Install its browser and operating-system libraries if needed with `npx playwright install --with-deps chromium`.

Verification details, actual screenshots and print PDFs are in `docs/`. Browser QA uses isolated synthetic attempts; no demonstration attempts are seeded into the application.