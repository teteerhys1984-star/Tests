# Grade 8 English-L1L6-Model-B-FRI1812

Standalone Grade 8 English exam for Semester 1, Lessons 1–6, Model B. `EXAM_ID`: `grade-8-english-l1l6-model-b-fri1812`. Registered under Grade 8 → Semester 1 → English with fixed `addedAt` `18-12-2026`.

## Source, content, and marks

The untouched source project is `8th-English-L1L6-Model-B-FRI1812` (12 files). The exam text, choices, keys, explanations, UI artwork, and sound logic are in its React/TypeScript app; there are no separate image files. The published app is a separate copy in this folder, and the source project is excluded from both deployment build paths.

The exam contains **15 main questions, 45 parts, 2 marks per part, and 90 marks total**. Every question has three branches. Formats: 15 vocabulary translations, 14 multiple-choice items, 7 short-answer/completion items, 3 True/False items, 3 matching items, and 3 ordering items. Two questions use the source reading passages: “Schools in the Past, Present and Future” (Q4) and “Iguazu Falls” (Q8).

| Lesson attribution | L1 | L2 | L3 | L4 | L5 | L6 | Total |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| First-listed lesson | 22 | 18 | 12 | 18 | 14 | 6 | 90 |
| Citation-inclusive lesson maximum | 22 | 18 | 12 | 20 | 14 | 6 | 92 |

Q14c (the word *unique*) cites both Lesson 6 and the Iguazu text in Lesson 4. The part is counted once in the exam score and attributed to both lessons in the lesson report, so the citation-inclusive lesson maxima intentionally sum to 92 while the exam remains 90 marks.

**Content audit.** All 45 prompts, choices, answers, accepted alternatives, explanations, lesson citations, and marks were reviewed. The source ordering and valid content were retained. Confirmed edits in the published copy only:

- Q4 reading: removed redundant/ungainly phrasing and corrected “At that period” and “The 21st century schools” to grammatical equivalents without changing the passage’s facts.
- Q5c: the source blank already printed “had already” but accepted “had finished,” which would duplicate the auxiliary. The prompt now requests the past participle and the exact full-credit key is `finished`.
- Q8 reading: corrected confirmed punctuation/grammar in the Iguazu passage (location phrasing, place-name articles, list punctuation/parallelism, capitalization of “River,” and the missing result connector “so”).
- Q8c’s keyword-only full-credit shortcut was removed; accepted answer alternatives remain, and an incorrect/contradictory phrase cannot receive full credit solely for containing “magnificent.”

No other questions, choices, answer keys, explanations, or marks were changed. No pre-answer hints were present in the source (0 removed); post-answer explanations remain on the results screen, teacher key, and TXT report. The source stylesheet is byte-identical in the published app. The source HTML differs only in the document title; the source layout, palette, typography, inline SVG artwork, interaction styling, and English LTR presentation are retained. Arabic vocabulary prompts remain RTL.

## App behavior

- Responsive English LTR interface, original source styling, SVG graphics, and sound cues.
- Exam data drives the question/part/mark counts and progress indicator.
- Progress, student name, attempt metadata, muted state, and results use the `grade-8-english-l1l6-model-b-fri1812:v1:` local-storage namespace; other exams' keys are not read or cleared.
- Review all answers before final submission; return to the exam and edit responses until confirmation.
- Objective choice items are full-or-zero. Vocabulary and short answers support the listed equivalents and bounded one-mark partial credit for close spelling/partial responses; ordering supports documented partial credit. Results show the final score, percentage, question/part totals, per-part answer/key/marks, and explanations.
- Download a UTF-8 TXT report with the detailed answers, keys, explanations, source citations, and lesson attribution.
- Teacher password: `somer173`.

## Google Sheets contract

The payload root fields are `token, attemptId, examId, examTitle, studentName, startAt, submitAt, elapsedSec, summary, lessons, details, reportText`. `summary` fields: `total, max, percentage, gradeLabel, fullQuestions, partialQuestions, wrongQuestions, correctSubparts, partialSubparts, wrongSubparts, unansweredSubparts`. Each lesson has `{title, awarded, max}`; each detail has `{q, qTitle, lessons, label, status, awarded, marks, studentAnswer, correctAnswer}`.

Requests use `text/plain;charset=utf-8`, a 30-second per-attempt timeout, and at most three attempts separated by 2 seconds and 5 seconds. Failed or interrupted requests are saved under `pending:grade-8-english-l1l6-model-b-fri1812:<attemptId>`, replayed when the exam opens, and removed after an accepted response. The retry button reuses the same `attemptId`. Tests use Mock Fetch only; **no real Google Sheets submission was made**, so delivery to the spreadsheet is unverified.

## Development and checks

```sh
npm ci
npm run typecheck
npm test
npm run build       # single-file dist/index.html
```

See [`VERIFICATION.md`](VERIFICATION.md) for the exact executed checks and outcomes. [`SOURCE_SHA256SUMS.txt`](SOURCE_SHA256SUMS.txt) records the SHA-256 digest of each of the 12 source files; verify from the repository root with:

```sh
sha256sum -c grade-8-english-l1l6-model-b-fri1812/SOURCE_SHA256SUMS.txt
```
