# Grade 8 Algebra-Model-B-REVIEW

A complete Arabic RTL React, Vite and TypeScript examination for Grade 8 Algebra (Model B, Review). The **original source design and content are preserved exactly**: the source application's layout, typography (Cairo), palette, question navigation, three-part workspace, scientific panel, illustrations, animations and responsive behavior are kept untouched. The platform integration layer (isolated storage, Google Sheets submission, TXT report, teacher gate) is added on top without replacing any working source functionality.

**Exam identity.** `EXAM_ID = grade-8-algebra-model-b-review`. Registered title: `Grade 8 Algebra-Model-B-REVIEW`. Registered under **Grade 8 → Semester 1 → Algebra (Mathematics) → Review**, with a stable `addedAt = 26-12-2026`.

## Run

```sh
npm install
npm run dev
```

Production:

```sh
npm run build      # produces a single self-contained dist/index.html
npm run preview
```

The production build is a single self-contained `dist/index.html` (vite-plugin-singlefile inlines the cover art and all fonts), which is what the platform deploy workflow publishes. The generated index should be served by a web server, not opened directly as a file.

## Examination

- **20 questions**, each with exactly **3 independent branches**: **60 branches**.
- Each question is worth **5 points** (distributed across its three branches). **Total: 100.**
- The 12 selected lessons each have primary branch references; a branch is attributed to its primary lesson once, so the exam total is not double-counted while lesson-level reporting stays accurate.
- Answer types: choice (MCQ), multiple-answer, true/false (several statements), judge-with-reason, mathematical input (blanks), matching, and ordering.
- KaTeX display, isolated LTR mathematics (`dir="ltr"` + `unicode-bidi` isolation via `<bdi>`), English numerals, and a local-font scientific keyboard for branches that need mathematical writing.
- Exact mathematical comparison, equivalent fractions and expressions, explicit field rubrics and partial-credit rules. Form requirements (reduced fraction, simplified radical, standard form, single power, simplified polynomial, full factoring) award full marks when met and half a field's mark for a correct value in the wrong form.
- Student name is the only requested student information. No timing is displayed or graded; only the attempt's start instant (a separate `startedAt` storage key) is kept to compute the elapsed seconds reported at submission.
- Answers and position persist in localStorage. Submission opens detailed results immediately, with a pre-submission review (question navigator shows complete / partial / unanswered).
- Detailed results, UTF-8 TXT download with bidirectional math isolation, and complete printing.
- **Every storage key is isolated behind this exam's ID** (`grade-8-algebra-model-b-review:`), so parallel exams on the same site never collide.

## Teacher Entry

Use the separate teacher entry in the header. The default password is `somer173`.

The teacher area contains all questions, solutions, criteria, partial-credit rules, pinned curriculum references, the coverage blueprint, local attempts, report/print access, and the score distribution.

Attempts are stored only in the browser that took the examination. There is no database, remote grading service or analytics. The password is a client-side interface gate, not server-side authentication; this application is not a secure proctoring system. Answer keys are never rendered in the student workspace before submission.

## Google Sheets submission

At submission the result is sent in the background to the teacher's Google Apps Script endpoint (the same contract as `grade5-math-unit1`; see `src/config.ts` and `src/submit.ts`):

- Payload fields: `token, attemptId, examId, examTitle, studentName, startAt, submitAt, elapsedSec, summary, lessons, details, reportText`. `summary` / `lessons` / `details` keep the platform's required structures; `lessons` attributes each branch to its primary lesson (no double counting), and `reportText` is the exact TXT report.
- Transport: `POST` with `Content-Type: text/plain;charset=utf-8` (avoids a CORS preflight that Apps Script would not answer); success only on `ok:true` or `duplicate:true`.
- Up to **3 attempts** with **2 s and 5 s** delays; each attempt has a **30 s timeout**; the page-exit hook saves the payload if the page closes mid-send.
- Failed submissions are stored under `pending:grade-8-algebra-model-b-review:<attemptId>` and silently retried on the next load; the results page offers a **manual resend** that re-uses the same `attemptId` (duplicate-safe).

Automated tests use **Mock Fetch only**; no real student data is sent and no delivery is claimed without a confirmed deployed receipt.

## Source preservation

The original source application (`src/exam/` data, grading, math parser, lessons, `src/Tools.tsx`, `src/main.tsx`, assets, and `src/index.css` design) is preserved byte-for-byte. The only additions are the integration layer (`src/config.ts`, `src/storage.ts`, `src/submit.ts`, `src/report.ts`), the wiring in `src/App.tsx` / `src/Results.tsx` / `src/Teacher.tsx`, additive CSS for the submission-status banner, the `index.html` title/meta, and the `tsx` test devDependency. No question, answer, explanation, image, or design element was deleted, shortened, rewritten, reordered, or omitted. **No question hints were present in the source** (the `hint` labels in the input components are input-type affordances, not answer hints), so none were removed.

## Checks

```sh
npx tsc --noEmit                 # TypeScript
npx tsx --test tests/*.test.ts   # grading, submit (Mock Fetch), storage
npm run build                    # production single-file build
npx tsx scripts/audit.ts         # source mathematical/grading audit
```

Verification details, actual results and the SHA-256 source integrity record are in `VERIFICATION.md`. Browser visual QA was not performed (no Chromium available in the environment); see `VERIFICATION.md` for the disclosed skipped checks.
