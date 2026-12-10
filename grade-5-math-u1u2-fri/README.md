# Grade 5 Math U1U2-FRI

Standalone Arabic-first math exam app. Source content and the original palette, type, card layout, KaTeX rendering, and inline SVG figures are carried forward from `../5th-Math-U1U2-FRI`; this app adds an independent exam ID, review step, progress storage, and report/submission support. The raw source directory remains unchanged and is excluded from the site build.

- **Scope:** Units 1–2, lessons 1–8 each; source marks total 100.
- **Questions:** 15 main questions, 64 scored subparts, 100 marks.
- **Unit split:** Unit 1 — 56 marks; Unit 2 — 44 marks. Question 15 has parts assigned to both units, but each part has one lesson assignment; its 10 marks split 4/6 and are counted once in the 100-mark exam total. There are no shared part marks (`lessonOverlap()` is empty).
- **Features:** review before final submission; isolated auto-save/restore; partial credit and Arabic digits; fraction/decimal equivalents in numeric fields; results and itemized feedback only after submission; TXT report; teacher gate; Google Sheets contract and retry queue.
- **Student privacy:** use mock/test names only when validating. Teacher password is the source's existing UI-only gate, not server-side security.

## Checks

```sh
npm ci
npm run typecheck
npm test
npm run build
```

Source inventory, result details, and SHA-256 fingerprints are documented in [`VERIFICATION.md`](./VERIFICATION.md) and [`SOURCE_SHA256SUMS.txt`](./SOURCE_SHA256SUMS.txt). Automated `fetch` checks do not establish receipt by Google Sheets; that requires a server confirmation in a live, authorized browser session.
