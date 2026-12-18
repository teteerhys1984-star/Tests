# QA harnesses used for this exam

These are the actual Node/Playwright scripts that were executed against the production build (`dist/`, served by `python3 -m http.server`).

| File | What it verifies |
| --- | --- |
| `bank-structure.cjs` | 20 main questions, 3 branches each, 60 branches, 10 curriculum + 10 grammar, mixed order, 15 distinct Arabic vocabulary prompts, authentic passages verbatim from the source files, allowed source lessons only, all 12 grammar lessons covered, Arabic confined to the 15 prompts, no prohibited names |
| `marking-engine.cjs` | 60/60 = 100%, blank = 0, half-correct paper = 40/60 = 66.7% with 20 incorrect, normalisation, accepted alternatives, order-index answers |
| `targeted-ui.cjs` | Ambiguity fixes and rejected alternatives for the revised items; on-screen checks that answers are not revealed; in-page Undo/Clear; mobile cloze rendering |
| `e2e-desktop.cjs` | Full student flow at 1440×900: name validation, save/restore, 60 answers, Submit Exam, results, TXT download, mute, sound, Teacher Area, print, attempt handling |
| `e2e-mobile-mixed.cjs` | Full student flow at 390×844 with a mixed script (partial credit, wrong answers, blanks), TXT report, Teacher Area on a phone, PDF page count |
| `final-visual-print.cjs` | Mobile first-screen position, choice/reading screenshots, print-media rendering, multi-page PDF |

Prerequisites for re-running: `npx esbuild src/data/exam.ts --bundle --platform=node --format=cjs --outfile=/tmp/exam.cjs`, then serve `dist/` on ports 4182/4183/4184 (as used by the scripts). The scripts were written for this sandbox and use absolute paths under `/home/user/sandbox`.
