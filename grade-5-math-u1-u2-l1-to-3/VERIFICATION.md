# Verification — 04-12-2026

## Executed results

| Check | Actual result |
|---|---|
| `npx tsc --noEmit` in app | PASS (application and Vite configuration) |
| `npm test` | PASS: logic, Mock Fetch submission, jsdom workflow |
| Additional submission tests after full suite | PASS: real short timeout simulation, 3 retries with 2000/5000ms delay hooks, persistence, same-ID manual resend |
| Original source `scripts/verify.mjs`, run against bundled adapted question data | 98 passed, 0 failed |
| `npm run build` | PASS, standalone single-file `dist/index.html`, 2,364.17 kB before gzip |
| `python3 -m unittest discover -s landing/tests -p 'test_*.py'` | 62 tests run; OK, 8 skipped by existing conditional regression tests |
| `node --test landing/tests/gate.test.mjs` | 10 passed, 0 failed |
| `sha256sum -c` original source manifest | All 40 source files match pre-work SHA-256 hashes |
| Byte comparisons | Question data, CSS and figure implementation exactly match source |
| `git diff --check` | PASS |
| Latest `main` inspection | Fetched `origin/main`; branch base is `6902dce015097d7bd0bfc550d021ca5b0a452788`, 0 commits behind at verification |

## Coverage

- 10 main questions; 43 branches; 50 raw marks. Per-question maxima: 4/4/4/4/4/5/8/4/7/6.
- Correct answers give 50/50; blank answers give 0/50 and 43 unanswered branches.
- Partial-credit tests cover multiple blanks, positional ordering, and the source's designated partial values.
- Independent arithmetic checks include place value, rounding, sums, subtraction, multiplication, LCM, graph calculations, angle and geometry values. The unmodified original verifier adds 98 structural/math/content checks.
- All 11 lessons covered. Q9 overlaps U1 lessons 7 and 8: 7 marks in each lesson, once overall. Lesson sum 57, raw exam maximum 50. Unit 1 unique maximum 32, Unit 2 maximum 18. Results/report/Sheets use common lesson calculations.
- No `hint` or `hints` fields exist in the preserved question data. No speculative content/answer corrections made.
- Mock Fetch: exact top-level contract, raw maximum, 43 detail rows, 11 lesson rows, text/plain POST, valid and duplicate acceptance, malformed reply retry, exhausted failure, pending load flush, timeout, manual same-ID resend. No live network delivery claimed.
- jsdom workflow: blank-name start disabled; student start; answer; exam-scoped storage; remount restore; pre-submit review without solution blocks or network send; back navigation; confirm; mock delivery success; UTF-8 TXT download; incorrect/correct teacher passwords.
- Landing registration explicitly tested under Grade 5 → Semester 1 → Math with stable `04-12-2026` metadata. Both deployment and local build exclusions now include only the additional source folder; every prior exclusion and override remains.

## Source integrity and visual limitation

`SOURCE_SHA256SUMS.txt` records every original source file (including supplied screenshots and scripts); run the integrity command from the repository root. The app reuses the source CSS, fonts, SVG figures, question rendering and math notation. Only required platform flow/results additions were introduced.

**Real desktop/mobile visual browser verification was not performed.** A Playwright Chromium launch was attempted and failed because its executable is absent (`chromium_headless_shell-1255`). The sandbox has no installed Chromium/Chrome and restricted outbound access. jsdom checks are functional DOM tests, not a visual substitute. Desktop/mobile visual review remains recommended before release. Source screenshots are references, not screenshots of the new app.

Generated build/test artifacts and dependencies are ignored and not committed. The PR is to remain unmerged; the documented Pages URL becomes available only after merge and successful deployment. No global password logic or unrelated exam was changed.
