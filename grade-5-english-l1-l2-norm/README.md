# Grade 5 English L1 L2-NORM

Independent Grade 5, Semester 1 English assessment published at
`/grade-5-english-l1-l2-norm/` and listed under Grade 5 → Semester 1 → English.
The title shown in the platform is exactly **Grade 5 English L1 L2-NORM**.

The app is a faithful copy of the checked-in `5th-English-L1-2-Norm` source
project. It retains the source’s palette, fonts, illustrations, cards, spacing,
responsive layout, bilingual instructional content, and question order. Changes
are limited to exam identity, isolated storage, required grade labels, pre-submit
review, and the Google Sheets delivery/status UI.

- 10 questions, 36 graded subparts, 100 marks.
- Unit 1 exclusive: 37 marks; Unit 2 exclusive: 39 marks; shared vocabulary: 24 marks.
  The shared 24-mark row is counted once, so the distribution sums to 100.
- Progress is saved locally under exam-specific keys; answers can be reviewed
  before final submission. Results include per-subpart marks, model answers,
  explanations, and a downloadable UTF-8 TXT report.
- Teacher area and question content follow the source project.
- Sheets submission follows the `grade5-math-unit1` field/retry contract.
  Delivery has **not** been verified against a live Google Sheet; tests use
  Mock Fetch and the interface only reports success after an accepted response.

Run `npm ci`, `npm run typecheck`, `npm test`, `npm run verify`, and `npm run build`.
See [`VERIFICATION.md`](VERIFICATION.md) for source integrity and actual checks.
