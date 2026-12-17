# Verification — Grade 8 Geometry-U1-U2-FRI1812

Recorded 2026-12-16. Results below are from commands actually run in this workspace.

## Source preservation and exam content

- Reviewed all **28 files** in `8th-Geometry-U1-U2-FRI1812/`; SHA-256 records are in `SOURCE_SHA256SUMS.txt`.
- `sha256sum -c ../grade-8-geometry-u1-u2-fri1812/SOURCE_SHA256SUMS.txt` from the source directory: **28/28 OK**. Combined sorted-content fingerprint (SHA-256 of the 28-file checksum list): `e87f826939ffab23a145c85020a7d98d0258cf2b03c7c88c0b811da7ee6f3b02`.
- Confirmed copied question data, figures, geometry engine, and core visual files match their source counterparts. `src/index.css`, `Board.tsx`, `FigureView.tsx`, `Tex.tsx`, geometry engine/figures and all three exam-data files remain byte-identical.
- Source's own `scripts/verify.ts` passed: **15 questions, 3 branches each, 45 branches, 100 marks**, question marks equal branch marks, U1 = 20 and U2 = 80; all 31 figure/spec checks pass, model answer = 100/100, blank submission = 0/100, alternatives/junk rejection and partial-credit checks pass.
- Lesson allocation counts each question once: U1 translation 10, U1 congruence 10, U2 lesson 1 37, lesson 2 21, lesson 3 7, lesson 4 15. The primary lesson maxima sum to **100**, with cross-lesson references only noted in detail labels (not double-counted).
- No duplicate question titles found. No student-facing hint fields were found in the source question data (**0 hints removed**). No confirmed mathematical, geometry, spelling, or language error requiring a content edit was identified; question statements, answers, marks, order, and figures were preserved unchanged.

## App and integration checks

- `npm run typecheck`: **passed**.
- `npm test`: **5/5 Vitest tests passed** (source totals/model grading, grade boundaries, required Sheets payload keys, retry policy, pending resend with stable attempt ID).
- `npm run build`: **passed**; Vite produced a single-file standalone `dist/index.html` (about 2.09 MB).
- Source figure/grading verification: **passed** (results above).
- `python3 -m unittest discover -s landing/tests -q`: **121 passed, 9 skipped**, no failures. Skips are tests requiring a full deployed `_site` build; deploy/build source-exclusion parity passed after registering the source folder in the parity fixture. The new index test verifies Grade 8 → First Semester → dedicated Geometry subject, title and fixed date.
- `node --test landing/tests/gate.test.mjs`: **10/10 passed**.
- Generated the landing page against a temporary site containing the built exam: title, unique link, fixed `addedAt: 16-12-2026`, and `view-exams-8-s1-geometry` all present. The new Geometry subject card is scoped to Grade 8; existing category styling and Cairo index font remain intact. The raw source folder is excluded by both deploy and build scripts.

## Direction, design, and visual verification

- **RTL correction follow-up (user screenshot):** the issue was that an equation, editable blank, and unit were separate bidi runs inside one RTL paragraph. The parser now recognizes bare Latin/math chunks as well as `$...$` math, and the renderer keeps adjacent equation + blank + unit together in one `dir="ltr"; unicode-bidi:isolate` run. This fixes the shown `OA = [blank] cm` / `OB = [blank] cm` layout and also plain `MN = [blank] cm` patterns. Regression tests render the actual question and assert that equation, input, and unit remain in the same ordered LTR wrapper. A corpus audit found zero Latin/number-bearing plain text tokens left unisolated across all 15 questions and 45 branches.
- The source's Arabic RTL / mathematical LTR treatment was preserved: math is rendered in `Tex` with `dir="ltr"`, and `.tex` retains `direction:ltr; unicode-bidi:isolate`; source Arabic paragraphs and line-direction classes remain unchanged. The review-before-submit view displays saved answers in the full source prompt without exposing model answers.
- Correction follow-up checks: **7/7 Vitest tests passed** (including 2 rendered RTL regression tests), TypeScript check passed, and standalone build passed.
- Original design preserved: the source CSS, colors, Cairo typography, figures, layout, drawing board, and visual components were not replaced or redesigned; only flow, storage isolation, submission, review, and result integrations were added.
- **Rendered phone/desktop inspection was not possible in this environment.** Playwright is present, but its Chromium executable is absent (`chromium.launch` reported “Executable doesn't exist”); no browser screenshots or claims of visual inspection are made. The source direction implementation and copied visual source files were checked statically.

## Google Sheets status

- Payload follows the reference contract and contains all required top-level, summary, lesson, and part-detail fields; `text/plain;charset=utf-8`, 30-second timeout, three attempts with 2s/5s waits, attempt-scoped pending storage, automatic retry on opening, and same-attempt resend are implemented.
- Vitest uses **Mock Fetch only**. No real student information was used, and no real Google Sheets record was checked; therefore real delivery is **unverified** and is not claimed as successful.
