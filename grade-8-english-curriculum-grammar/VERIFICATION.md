# Verification — Grade 8 English Curriculum & Grammar

Date: 08-12-2026. Source: `8th-English-Curr&Gram`, commit `0cab05e744f8fe427e5cf36874c5da6ccf464430`. All files in the source folder are listed below, including both images and the lockfile; SHA-256 is per file.

## Content

15 main questions, 59 independently graded subparts, 100 marks (sum of source subparts and declared totals). Source question order, data, explanations, passage, answers, mark weights and images are preserved. Automated deep comparison checks all source question data and sequence except the removed input placeholders. The generic placeholder does not give an answer hint. No educational answer or spelling changes were made.

Unresolved source ambiguity: reported-speech items `c-report-1`, `c-report-2` and `c-report-3` require backshift, but non-backshift options can be grammatical in some contexts when the statement remains true. `c-future-1` may also admit the present continuous for an arranged future; `c-seq-3` could admit other sequencers in context. The source answer key is retained; these items merit teacher review. `c-seq-1` feedback describes simultaneous actions but its example is an interruption. These have not been silently changed.

## Checks

- `npm ci`, `npx tsc --noEmit`, `npm run build`: passed.
- `npx esbuild tests/verify.ts --bundle --platform=node --format=esm --loader:.jpg=dataurl --outfile=/tmp/g8-verify.mjs && node /tmp/g8-verify.mjs`: passed; source data parity, unique IDs, counts, mark sums, full/empty grading, storage, and mock failure/retry using the same attempt ID.
- `python3 landing/tests/test_build_exams.py`: passed (one real-built-site check skipped without a complete `_site`).
- `python3 landing/tests/test_generate.py`: passed (seven real-built-site checks skipped without a complete `_site`).
- Landing generator run against the built standalone exam in an isolated site: passed; override and source exclusion checked. Full multi-exam build was not run.
- Google Sheets: mock fetch only; no real submission or delivery confirmation. Browser UI was not manually tested.

## SHA-256

```text
ea227318670401ddbca63333cbab4f5af863f71b9d31ec2b143e90166f458724  8th-English-Curr&Gram/index.html
2d241d53ebedb27cb080552342b7d5f62177cae2e9596efbf9fd8d6a5dd729f5  8th-English-Curr&Gram/package-lock.json
b0f49f655da6cf2d1ab6a55b970bf4c02556cccdc6eb5ed7ba6157d2949f1af6  8th-English-Curr&Gram/package.json
4ad7666271e69fa4464747b88c9f4f7f5634a8c0dfd222f158ecb6b5f49b7c2c  8th-English-Curr&Gram/src/App.tsx
4441fa6852446427796d7695f9f8a5fa6bfc86e42fdd119c90058d8131d2c00a  8th-English-Curr&Gram/src/assets/journey.jpg
fd897505b738a26dd8a8bdb3661481fb7eb4ff36b90a152d9fd512ffcb8db2bc  8th-English-Curr&Gram/src/assets/start-bg.jpg
4022fbfda2f3c0950a6af3b753a13e783d17a6096cbc201697aed227b2e21f21  8th-English-Curr&Gram/src/components/Exam.tsx
0150525048b8172fb43fcdbbc4341d516ff6c994aef67c0c1e80c84d37fab57b  8th-English-Curr&Gram/src/components/Results.tsx
0469857b9197ae881e9230fb8bc349afb607b16eb9eede9033223b6210e7f627  8th-English-Curr&Gram/src/components/Start.tsx
0aa7bb7b371de74303dbfb8895df5a6a7c60469839b4ec1ca3fc5868bac3d6c2  8th-English-Curr&Gram/src/components/Teacher.tsx
b6dcb0eb9139f19a2769b36ae0783c75e143b054fe2f86a0bb1cda46f10558ba  8th-English-Curr&Gram/src/components/common.tsx
24620e8d543dd5eef6871150f1aabfa9d15d81d7c8eccbc2e062fda04594ed5f  8th-English-Curr&Gram/src/data/exam.ts
ddc5d6d9ea57c65318d50b6779f98fe02ad86f10825df2bb9b5128980236f2f6  8th-English-Curr&Gram/src/index.css
debcab6e0cbc5bece449867e4c390eba9632cfbeb42a175d21c338416e6818de  8th-English-Curr&Gram/src/lib/core.ts
f268dc44f71240012de0cfb1569d8ac906265cccd45eb3a99059c1a663d2f830  8th-English-Curr&Gram/src/main.tsx
d1f1e0d62cb8d8d1e04c26e14de842d8a151f75812d81b046c65b5d1fe8e4b27  8th-English-Curr&Gram/src/utils/cn.ts
b1e230d4b64257b19699cefa4418e7a9338da115caca995f729749057923395b  8th-English-Curr&Gram/src/vite-env.d.ts
2a760f56fa49b96935783a2c3b4ce63d67e4547fdace88c4f4361a0c4fc10848  8th-English-Curr&Gram/tsconfig.json
18dd184b9091357fe23797ee047138e6af7663b59697ac45d6c3c219522db9fa  8th-English-Curr&Gram/vite.config.ts
```
