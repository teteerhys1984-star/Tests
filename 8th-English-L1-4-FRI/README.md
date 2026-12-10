# English Exam – Grade 8 (Version B)

A complete Next.js and PostgreSQL examination system with 16 interleaved main questions, 157 individually graded sub-questions, and exactly 165 marks. Every original question is preserved. Grammar Lessons 6–15, 25, 26, and 31 are integrated as 13 clearly labelled lesson sections inside those 16 main questions, with no sub-questions removed.

## Application areas

- `/` — name-only student entry, autosaving interactive examination, local sound controls, and question navigation. Contact information appears at both the top and bottom of every screen.
- `/results/[id]` — calculated score, item-level review, correct answers, explanations, partial credit, printing, and UTF-8 TXT download.
- `/teacher` — server-checked Teacher Area login, live structure audit, full source map, answer keys, alternatives, marking rules, and stored attempts.
- `/teacher/print/exam` — printable examination without answers.
- `/teacher/print/key` — printable answer key with alternatives.
- `/teacher/print/guide` — printable marking guide with explanations and partial-credit criteria.

The default Teacher Area password is `somer173`. It can be replaced with the `TEACHER_PASSWORD` environment variable. Login uses an HTTP-only session cookie; student answers and results are graded on the server.

## Curriculum inspection

Question development was based on the actual source modules, not just lesson titles:

- `grade8Lesson1.ts` through `grade8Lesson4.ts` in `jakm92331-debug/English-Curriculum-SY`.
- `lesson1/data.ts` through `lesson18/data.ts`, plus `lesson25/data.ts`, `lesson26/data.ts`, and `lesson31/data.ts`, in `johntaylorjt8870-cell/English-Course`. The exam uses the originally requested lessons together with the later addition of Lessons 6–15, 25, 26, and 31.

The shared vocabulary task is allocated to Lesson 4 for the two-questions-per-lesson structure. Its teacher-only reference note identifies the original lesson for each group of three prompts.

## Data and persistence

In-progress answers, the current question, student name, and sound preference are restored from browser localStorage. Submitted attempts are graded on the server and stored in PostgreSQL through Drizzle ORM. No client-supplied score is trusted.

Apply the schema with:

```bash
npx drizzle-kit push
```

## Quality assurance

The executable QA files are included:

```bash
npx tsx qa/content-qa.ts
node qa/browser-qa.mjs
```

`content-qa.ts` checks exact structure, original and added lesson coverage, English-only content outside the 12 prompts, all model answers, all accepted alternatives, a 165/165 model submission, blank submission, and partial-credit behavior.

`browser-qa.mjs` expects the production application on `http://localhost:3000` (override with `QA_BASE_URL`). It checks welcome, navigation, saving/restoration, sound controls, immediate submission, exact result calculations, report download, teacher login, print routes, print invocation, mobile layouts, Arabic direction, and horizontal overflow. Screenshots are written to `qa/screenshots/`.
