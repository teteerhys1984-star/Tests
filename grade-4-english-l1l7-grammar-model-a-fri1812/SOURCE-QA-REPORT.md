# QA report — English Exam – Grade 4

All checks below were executed on the final production build (`npm run build`, `tsc --noEmit` clean). Test harnesses are kept in `qa-tests/`; screenshots and downloaded sample files are in `qa-screens/`.

## Source inspection
- Curriculum: `jakm92331-debug/English-Curriculum-SY` → `syrian-english-curriculum-platform/src/data/grade4Lesson1.ts` … `grade4Lesson7.ts` (Pupil's Book, Workbook, Vocabulary and Grammar, Lesson Test).
- Grammar: `johntaylorjt8870-cell/English-Course` → `src/lessons/lesson*/data.ts` for lessons 1, 2, 3, 4, 5, 16, 17, 18, 19, 20, 21 and 22 (rules, examples, exercise banks).
- Every branch in `src/data/exam.ts` records the exact lesson, section/panel/rule and file. The teacher guide prints them all.

## Results
| Check | Result |
| --- | --- |
| TypeScript (`tsc --noEmit`) | clean |
| Production build | success, single self-contained HTML |
| Bank structure, source scope, language, uniqueness | all checks passed |
| Marking engine | all checks passed |
| Targeted ambiguity + UI checks | 32 passed, 0 failed |
| Desktop end-to-end (1440×900, Chromium) | 93 / 93 |
| Mobile + mixed script end-to-end (390×844, Chromium) | 28 / 28 |
| Final visual + print-media checks | 9 / 9 |
| Prohibited names (Khalil, Sara) in src + dist | 0 |
| Arena branding in src + dist | 0 |
| Arabic outside the 15 vocabulary prompts | 0 |

## Bank facts verified
- 20 main questions × 3 branches = 60 graded branches; 1 mark per branch; total 60.
- 10 curriculum questions (Grade 4 Lessons 1–7) and 10 grammar questions; pattern `CGCGCGCGGCGCCGCGCGCG` (no category run longer than 2).
- Curriculum: 5 vocabulary questions (15 distinct Arabic prompts → English), 2 reading questions (3 True/False each), 3 additional questions (sentence completion, ordering, matching).
- Grammar: 45 branches across the 12 allowed lessons (every allowed lesson used at least twice; no other lesson used).
- Passages are verbatim from the source files: "Dan's daily routine" (Lesson 3) and "Linda's dream house" (Lesson 4).
- Answer formats: Arabic→English typing, True/False, multiple choice, cloze/word-box typing, sentence ordering, correction.

## Functional checks executed in Chromium
- Student Name is the only field; starting without it shows a validation message.
- Autosave to localStorage; refresh restores the name, answers and the first incomplete question; a submitted exam restores the results page.
- Save data contains only name, answers and progress flags (plus attempts and the mute flag); no class/section fields and no time data.
- Submit Exam shows the results page immediately; no confirmation dialog, prompt or alert appeared in any run.
- Results: total, percentage, correct, incorrect, unanswered, 20 question rows, 60 branch reviews with the student's answer, the correct answer and an explanation.
- TXT report downloaded and inspected: UTF-8 with BOM, student name in the filename, 20 question lines, 60 part lines, partial marks, explanations, no timing lines.
- Start and submit sounds are generated locally with the Web Audio API; silent while muted; mute persists across refresh.
- Teacher Area: wrong password stays on the gate; `somer173` opens it; 20 key cards, 60 branches, marking criteria, partial-credit rules, both repositories, 12-row grammar coverage table, curriculum vs grammar badges, all 60 source references.
- Teacher print: attempt sheet and teacher guide contain 20 questions / 60 parts; PDFs are generated and multi-page.
- Mobile: no horizontal overflow on home, exam, results or Teacher Area; map collapses by default; first Arabic prompt appears within the first 390×844 screen; tap targets ≥ 44 px on the primary buttons.

## Visual review
Screenshots were opened and inspected for home, exam (vocabulary, choice, reading, ordering, cloze), results, partial results and Teacher Area on desktop and mobile. One defect found during review (mobile header pushing Question 1 too far down) was fixed and re-tested; the mobile info banner is now hidden and the first prompt starts inside the first screen.
