# Grade 8 English Curriculum & Grammar

Independent Grade 8, semester 1 English exam based on `8th-English-Curr&Gram`. The original visual design and question order are preserved. The exam has 15 questions, 59 subparts and 100 marks. Storage is isolated under `grade-8-english-curriculum-grammar`; the teacher password is `somer173` (client-side access only, not security). The landing registration date is fixed at 08-12-2026.

```sh
npm ci
npx tsc --noEmit
npm run build
npx esbuild tests/verify.ts --bundle --platform=node --format=esm --loader:.jpg=dataurl --outfile=/tmp/g8-verify.mjs
node /tmp/g8-verify.mjs
```

The reference Google Sheets contract is used with retry and local pending storage. Delivery was tested with mock fetch only, not a real student submission. Source hashes, content comparison, limitations and unresolved ambiguities are recorded in [VERIFICATION.md](VERIFICATION.md).
