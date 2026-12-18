# Verification — Grade 5 Arabic Spelling Model B

Date: 18-12-2026 (UTC)

## Source inspection

Inspected all 9 files in the source folder: HTML, package manifest and lock, React app, question bank, CSS, entry point, utility, TypeScript config, and Vite config. The source contains an ordered bank of 15 questions / 45 branches. Every branch has an explicit `correct` key and explanation; text branches may declare `accepted` forms. The app evaluates choice, select, text, multi-select, and order types, including fractional credit on multi/order. Maximum score is 45 (one point per branch). No `hint`/`hints` fields or pre-answer hint UI were found. No content corrections were made because review found no definite answer/key error warranting a change.

## Changes and checks

- Preserved source app UI and CSS; source files remain unchanged (check `SOURCE_SHA256SUMS.txt` against the source folder).
- Namespaced session, attempt, and mute storage keys to `grade-5-arabic-spelling-all-model-b-fri1812`.
- `npm run typecheck`: PASS.
- `npm run test`: PASS, 3 tests (question order/count, answer-key and no-hints integrity, option/order-key validity).
- `npm run build`: PASS (Vite single-file build).
- RTL: source HTML declares `lang="ar" dir="rtl"`; source stylesheet uses Arabic-capable font fallbacks. Browser rendering / mobile and desktop viewport checks were not performed.
- Source checksums: recorded for all 9 source files; verification is reproducible with `sha256sum -c` from repository root using the generated file after adjusting paths (the manifest records source-relative-to-root paths).
- No full-platform build/catalog index exists in this checkout; this app is available as its independent standalone directory.

## Not implemented / unverified

Google Sheets integration is absent from the provided source app, including endpoint/token configuration, expected payload, timeout/retry handling, local pending queue, and retry control. It was not possible to verify delivery; no mock or real Sheets success is claimed. The source results screen does not include the requested English classification thresholds; original source results behavior has been retained. Dependency audit reported vulnerabilities (see README); dependency versions were not force-upgraded.
