# Verification

## Executed Checks

| Check | Result |
| --- | --- |
| `npx tsx --test tests/*.test.ts` | 16 tests passed, 0 failed |
| `npx tsc --noEmit` | Passed |
| `npm run build` | Passed; complete production output in dist/ |
| `npm audit --omit=dev` | 0 vulnerabilities |
| Production Chromium workflow: `tests/browser-qa.ts` | Passed all workflow groups, no browser errors |
| Additional production checks: `tests/extra-browser-qa.ts` | Passed, no browser errors or external service requests |

The production browser scripts were executed against the built application at `http://localhost:5175`, not just a development mockup.

## Curriculum And Mathematical Audit

- Exactly 20 main questions, 3 branches each, 60 unique branches.
- Every question totals 5 points; every branch has a positive mark; the total is exactly 100.
- All 12 selected lessons have exactly 5 primary branches. Each main question mixes three different lesson references.
- All branch references resolve to selected source blocks; Unit 3 lessons 4-6 and Unit 4 are excluded.
- Every branch contains its own answer, worked explanation, criteria and partial-credit rules.
- All mathematical source strings in prompts, options, labels, explanations and answer displays pass strict KaTeX rendering checks.
- All 60 stored answer keys receive exactly full credit. Every numerical/algebraic key is also compared with a separately written calculation from its prompt.
- Fully numeric equality chains in worked explanations are independently checked.
- Equivalent fractions, decimal/rational forms, reordered symbolic expressions, signs and square roots are tested.
- Finite approximations are not accepted as exact recurring fractions. Very small nonzero values are not treated as zero.
- Construction accepts different positive integer coefficients, including large exact integers, and grades the opposite of the student's actual expression. Harmless expression labels such as P= are accepted.
- Standard form, factored form, simplified radicals, written common-denominator work and expanded/reduced forms are assessed separately from mathematical value.
- Ordering and matching have independent partial credit. Notes alone never earn automatic credit from keywords.

## Actual Browser Interaction Audit

- Mandatory name-only start, name validation, telephone href and clickable SVG WhatsApp link.
- Local start and submission WAV playback calls; working persistent mute/unmute.
- All 60 branches filled through their real interactive fields on desktop, and again in an emulated touch-phone context.
- All answer mechanisms tested: choices, judgments, numeric answers, mathematical fields, construction, matching, ordering and intermediate working.
- Real physical-keyboard typing and scientific-panel insertion tested, including fractions, powers, roots, symbols, deletion, undo and both cursor buttons.
- Different mathematical fields within the same branch retain independent values. New branches receive their own editor bindings.
- Mathematical panels are absent for choice, true/false, ordering, matching and simple numeric-only branches.
- On mobile, the writing panel expands directly below its answer fields; measured bounds confirm it does not overlap them.
- Numeric sign toggles work for phone keyboards without a minus key.
- Navigation, completion indicators, previous/next, localStorage saves and restoration of all answers and the exact position tested.
- No timing fields, student ID, class or section data are created in stored attempts.
- No correct-answer UI, source references or solutions appear in the student workspace before submission.
- Submission immediately opens actual results without a confirmation dialog.
- A full-correct attempt produces 100/100 and 60 correct branches. A final-answer-only partial attempt produces 1/100, with 0 full, 1 partial and 59 unanswered branches.
- Actual UTF-8 TXT download verified, including the Arabic filename/name, all 60 branches, keys, explanations and criteria. Mathematical TXT content uses LTR isolation.
- Browser printing is invoked and complete result/blank-exam print PDFs were generated.
- Wrong teacher password rejected; somer173 accepted. All 20 questions, 60 solutions, exact source references, 12-lesson coverage table and local attempts verified.
- Teacher grade overrides and comments persist and update the student's result after reload.
- The teacher's printable exam contains all 20 questions and 60 branches without answer keys.
- Malformed storage and denied storage are covered by automated regression tests.

Machine-readable browser records: `browser-qa-results.json` and `extra-browser-qa-results.json`.

## Responsive And Visual Review

Actual Chromium screenshots were produced and inspected at desktop (1440 x 1000), tablet (820 x 1180), mobile (390 x 844) and narrow mobile (320 x 740). Mobile interaction checks use touch emulation. Screenshot capture waits for the welcome/question entrance animations to settle.

The welcome screen, header, footer, navigation, exam workspace, mathematical editor, scientific panel, teacher login, teacher area, coverage table and results were reviewed. Horizontal overflow checks run for every branch at desktop and phone widths.

The primary source application was also run. Reference welcome screenshots at three sizes and reference exam, math panel, login, teacher and results captures are retained for comparison.

Examples in `screenshots/`:

- `welcome-desktop.png`, `welcome-tablet.png`, `welcome-mobile.png`, `welcome-small-mobile.png`.
- `exam-desktop.png`, `exam-tablet.png`, `exam-mobile.png`.
- `math-desktop.png`, `math-tablet.png`, `math-mobile-expanded.png`.
- `teacher-login-desktop.png`, `teacher-login-tablet.png`, `teacher-login-mobile.png`.
- `teacher-desktop-viewport.png`, `teacher-tablet-viewport.png`, `teacher-mobile-viewport.png`.
- `coverage-desktop.png`, `coverage-tablet.png`, `coverage-mobile.png`.
- `results-desktop-viewport.png`, `results-tablet-viewport.png`, `results-mobile-viewport.png`.
- `results-print.pdf` and `exam-paper-print.pdf`.

The requested creative cover and orange/yellow palette intentionally differ from the original blue artwork. The original Cairo-based layout language is preserved. No claim of 100% pixel equivalence is made.

## Scope Of Verification

Browser tests use real headless Chromium, including emulated touch input, not physical phones or Safari/Firefox. No physical-device certification is claimed. The teacher password is a local interface gate rather than server authentication. Attempts remain in the browser that created them; no external persistence or proctoring is implemented or claimed.

The unnumbered Unit 2 review sheet cannot honestly be given textbook page numbers. Its original exercise numbers, exact block IDs and pinned supporting source links are provided instead.