# Grade 4 English — L1–L7 & Grammar, Model B

Standalone copy of `4th-English-L1L7&Grammar-Model-B-FRI1812`. It retains the original React/Tailwind interface, all 20 questions, 60 parts, source answers and post-answer explanations. Each part is worth one mark (60 total); source-attribution totals are L1 3, L2 5, L3 5, L4 5, L5 5, L6 5, L7 2 and Grammar 30. Each part is assigned to one source category; overlap is zero.

The reading passage for Q11 was recovered from the cited [Grade 4 Lesson 6](https://github.com/jakm92331-debug/English-Curriculum-SY/blob/HEAD/syrian-english-curriculum-platform/src/data/grade4Lesson6.ts). Q7c specifies the intended spatial relationship; Q6a/b explicitly request an indefinite article. Equivalent answers were added for 10c, 13b, 16b, 18a and 18b. The word-tile control now prevents duplicate use and preserves multiword tiles.

Progress and submitted state are namespaced by exam ID. Students can review their responses before confirming submission, see detailed feedback and download a TXT report. Teacher access uses the existing password. The Sheets integration follows the reference payload and retry convention; server acceptance requires a readable `ok` or `duplicate` response. Unconfirmed submissions remain pending locally. Do not interpret mock tests as proof of live delivery.

```sh
npm ci
npx tsc --noEmit
npm test
npm run build
```

See [VERIFICATION.md](VERIFICATION.md) for actual checks and limitations, and [SOURCE_SHA256SUMS.txt](SOURCE_SHA256SUMS.txt) for the original source-file hashes.
