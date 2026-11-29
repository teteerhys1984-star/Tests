# Grade 5 English Grammar Test Lesson 1-5 & 18 (`grade-4-english-grammar-test-lesson-1-5-and-18`)

Standalone interactive English grammar exam built for the `teteerhys1984-star/Tests` platform from the source prototype in `Grade5-English-Grammar-Test/`, preserving its original visual identity, colors, Nunito typography, SVG illustrations, buttons, and question rendering.

## Platform Metadata & Isolation

- **Folder / `EXAM_ID`**: `grade-4-english-grammar-test-lesson-1-5-and-18`
- **Student-facing Title (`EXAM_TITLE`)**: `Grade 5 English Grammar Test Lesson 1-5 & 18`
- **Platform Index Placement (`landing/exams.json`)**: Grade 4 (`الصف الرابع`) → Semester 1 (`الفصل الأول`) → English (`اللغة الإنجليزية`)
- **Added Date (`addedAt`)**: `29-11-2026` (`DD-MM-YYYY`, persisted in `landing/exams.json` and `<meta name="exam-added-at" content="29-11-2026" />`)
- **Student Interface Language & Direction**: 100% English (`<html lang="en" dir="ltr">`)
- **Isolated `localStorage` Keys**:
  - Attempt state: `grade-4-english-grammar-test-lesson-1-5-and-18.attempt.v1`
  - Sound mute state: `grade-4-english-grammar-test-lesson-1-5-and-18.muted.v1`
  - Pending Google Sheets queue: `pending:grade-4-english-grammar-test-lesson-1-5-and-18:<attemptId>`
  - Sent Google Sheets marker: `sent:grade-4-english-grammar-test-lesson-1-5-and-18:<attemptId>`

## Exam Structure & Grading Blueprint

- **12 main questions · 92 branches · 100 marks**:
  - **Q1** (10 branches, 10 marks): Choose Subject, Verb, or Object (Lesson 1)
  - **Q2** (4 branches, 8 marks): Put the words in the right order (Lessons 1 & 4)
  - **Q3** (8 branches, 8 marks): Choose the right subject pronoun (Lesson 2)
  - **Q4** (10 branches, 10 marks): Choose `am`, `is`, or `are` (Lesson 2)
  - **Q5** (10 branches, 10 marks): Negatives and questions with Verb to Be (Lesson 3)
  - **Q6** (7 branches, 8 marks): Parts of Speech — Nouns, Adjectives, and Verbs (Lesson 4; `q6a` awards partial credit `max(0, 2 - errors)`)
  - **Q7** (10 branches, 10 marks): Choose `a`, `an`, or `— (no article)` (Lesson 5)
  - **Q8** (7 branches, 8 marks): Find the mistake and fix the article (Lesson 5; `q8a` awards partial credit `max(0, 2 - errors)`)
  - **Q9** (6 branches, 8 marks): Singular and Plural Nouns (Lesson 18)
  - **Q10** (8 branches, 8 marks): Complete the short dialogue (Lessons 1, 2, 4, 5, 18)
  - **Q11** (6 branches, 6 marks): Read the paragraph and answer (Lessons 1, 2, 4, 5, 18)
  - **Q12** (6 branches, 6 marks): Mixed Grammar Challenge (Lessons 1, 4, 5, 18)
- **Lesson Distribution (100 marks total)**:
  - Lesson 1 (Sentence Structure): 19 marks (17 parts)
  - Lesson 2 (Subject Pronouns & Verb to Be): 20 marks (20 parts)
  - Lesson 3 (Negatives & Questions with Verb to Be): 10 marks (10 parts)
  - Lesson 4 (Parts of Speech): 19 marks (17 parts)
  - Lesson 5 (Indefinite Articles `a` / `an`): 17 marks (16 parts)
  - Lesson 18 (Singular and Plural): 15 marks (12 parts)

## Key Features

- **Auto-Save & Refresh Recovery**: Every answer change, navigation step, and submission state is saved automatically in `localStorage` with a stable `attemptId` and timestamp-based elapsed timer (`HH:MM:SS`).
- **Pre-Submission Review & Incomplete Warning**: Interactive review screen summarizing answered/unanswered questions and branches, filterable by unanswered items, with one-click jump to any question or branch, plus an accessible custom confirmation banner before submitting incomplete attempts.
- **Google Sheets Integration**: Sends structured attempt results (`POST`, `text/plain;charset=utf-8`) to the shared Google Apps Script Web App with up to 3 attempts (0s → 2s → 5s), 30s request timeout, offline/failure queueing in `localStorage`, automatic retry on page load, manual `Resend Results` button, and `Download Backup Report` fallback.
- **UTF-8 TXT Report**: Generates and downloads a detailed plain-text English report with UTF-8 BOM (`\uFEFF`), full student vs. model answer breakdown, per-lesson scores, and grammar explanations.
- **Teacher Area (`#teacher`)**: Protected by password `somer173` (convenience gate to prevent accidental student access, not cryptographic security, because the entire exam bundles into a single static HTML file). Shows full model answers, accepted variations, grading notes, and lesson mark distribution.
- **Offline Self-Containment**: Bundles `Nunito` WOFF2 font (`src/assets/fonts/nunito-latin-wght-normal.woff2`), WAV sound effects (`src/assets/sounds/{start,submit}.wav`), and inline SVG illustrations directly into `dist/index.html` via `vite-plugin-singlefile`.

## Development & Build Commands

```bash
npm ci
npm run dev
npm run typecheck
npm test
npm run build
```
