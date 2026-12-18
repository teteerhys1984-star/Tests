# Verification record

- Source reviewed: `8th-English-L1L6-Model-A-FRI1812` (22 tracked source files at review); copied source retained unchanged.
- Content data defines 15 main questions × 3 branches = 45 scored items; 1 mark each, total 45.
- Hint scan: no hint fields or hint UI strings found in source; 0 removed.
- Visual identity: existing React components and stylesheet copied as-is; only exam title and storage prefix changed.
- SHA-256 of seven key source files is recorded in `SOURCE_SHA256SUMS.txt` and matched against source.
- TypeScript check and standalone Vite build passed. Node invariant tests cover identity, count representation, and absence of hint fields.
- Google Sheets payload/submission is not implemented/verified. No claim of real or mock delivery.
- Browser-based responsive/LTR visual QA was not run. UI has English content; automated viewport tests are not included.
- Lesson allocations and overlap summary were not added as a distinct reporting model in the original source; this remains a limitation requiring content-level allocation review rather than invented classification.
