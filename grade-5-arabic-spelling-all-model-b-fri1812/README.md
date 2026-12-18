# Grade 5 Arabic Spelling — Model B

Standalone interactive quiz for Grade 5, Term 1, Arabic spelling. `EXAM_ID`: `grade-5-arabic-spelling-all-model-b-fri1812`. Added to the catalog on `18-12-2026`.

The final app retains the source React components and stylesheet unchanged. Only storage key constants were namespaced to the new exam ID and package/build/test metadata was added. Source quiz data contains 15 ordered questions with 45 scored branches (1 point each; 45 points total). Question answers, accepted spellings, explanations, and scoring rules are represented in the source `src/data/questions.ts` and `src/App.tsx`. No hint fields exist.

Run `npm ci`, `npm run typecheck`, `npm run test`, and `npm run build` from this directory. Source file checksums are in `SOURCE_SHA256SUMS.txt`.

## Integration notes / limitations

- Browser RTL and responsive design were retained by preserving the source HTML/CSS/React UI; a real-browser viewport review was not run.
- The source app stores attempts locally and has no Google Sheets submission implementation or configured endpoint/token. Consequently Sheets payload/retry/offline submission has **not** been implemented or tested, and no actual delivery is claimed.
- Grade-band labels and platform catalog metadata are not present in the source app; the quiz's own existing results interface was preserved rather than altered without source evidence.
- Dependency installation reported 1 critical vulnerability before Vitest was added and 3 critical + 1 moderate after install; no forced dependency upgrades were applied.
