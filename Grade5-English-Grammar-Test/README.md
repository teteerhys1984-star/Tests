# English Foundation Exam

An interactive, mobile-first beginner English exam (12 questions, 100 marks) built with React, TypeScript, Vite and Tailwind CSS.

It covers only these lessons of the English-Course repository:
Lesson 1 (Sentence Structure), Lesson 2 (Pronouns and Verb to Be), Lesson 3 (Verb to Be: Affirmative, Negative and Questions),
Lesson 4 (Nouns and Articles), Lesson 5 (Adjectives and Descriptive Sentences) and Lesson 18 (Singular and Plural).

## Commands

```bash
npm ci               # or: npm install
npm run dev          # start a local dev server
npm run typecheck    # TypeScript check
npm test             # automated tests (Vitest)
npm run build        # production build -> dist/index.html (single file, all assets inlined)
```

## Project structure

```text
src/
  App.tsx                 app state: start -> exam -> results, hash route for the teacher area
  exam/
    bank.ts               all 12 questions and every branch (answers, explanations, lesson, skill, marks)
    grading.ts            answer validation, scoring, submission eligibility
    time.ts               HH:MM:SS formatting and timestamp-based elapsed time
    storage.ts            localStorage save / restore, name validation
    report.ts             TXT report and backup report builders and download helper
    teacher.ts            client-side teacher password gate
    sound.ts              plays the bundled start / submit sounds
    *.test.ts             automated tests
  components/             StartScreen, ExamScreen, PartInput, Results, Teacher, Footer, Art (SVG art and icons)
  assets/                 locally bundled font and original sound effects
scripts/make-sounds.mjs   generates the two original sound files (no third-party audio)
```

## How the exam behaves

- The student name is required (English letters). The stopwatch starts only when **Start Exam** is pressed.
- Time is calculated from saved timestamps, so refreshing or switching tabs never changes it.
- Answers are saved in localStorage after every change. A refresh restores the unfinished attempt; it never starts a second one.
- No scores, hints or correct answers are shown during the exam.
- **Submit Exam** stays disabled until every branch is answered. Pressing it shows the results at once, with no confirmation dialog.
- A new attempt starts only from an explicit restart button, and asks for the name again.
- The results page and the downloadable UTF-8 TXT reports (full and backup) list every branch with marks, the student's answer, the correct answer, an explanation, and the lesson and skill.

## Marking rules

Each branch is marked on its own. Typed answers ignore capital letters, extra spaces and punctuation. The "tap all" branches (6a and 8a)
give partial credit (1 mark lost for each missing or extra word); every other branch is all-or-nothing.

## Teacher area

Open the page with `#teacher` on the end of the address, or use the link at the bottom of the start and results screens.
The answer key is behind a password check. **This is client-side protection only. It is not real authentication or encryption**;
anyone who can read the page code can find the password.
