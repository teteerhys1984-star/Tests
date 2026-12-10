# Verification — Grade 5 English L1 L2-NORM

Date: 2026-12-10 (UTC). Source: `5th-English-L1-2-Norm` on GitHub `main`.
The work started at base commit `dc87bd76300acdc5a5fe71883c73bd73c82ad0da`,
which matched `origin/main` when checked.

## Source integrity

- GitHub folder exists; recursive GitHub tree returned `truncated: false`.
- Inspected all 22 tracked files (including `src`, components, data, libraries, and scripts).
  Every file is non-empty, UTF-8 decodable, and matches the GitHub blob SHA recorded
  in the source tree. No image files are referenced or missing; decorative artwork
  is inline SVG and the only external assets are the source’s Google Fonts.
- All 22 source-file SHA-256 digests are listed below. The source directory remains
  unchanged in this patch.
- Source dataset: 10 main questions, 36 graded subparts (including the reading
  subparts assembled in `FINAL_QUESTIONS`), 100 marks. Question data and order were
  copied intact. The source acceptance checks passed 40/40, including a perfect
  100/100 simulated attempt and partial-credit checks.
- No student-facing hint field or hint text was found; 0 hints removed. Explanations
  remain available after submission. No confirmed source-content correction was
  needed.

## Implementation and checks

- Exact title and ID: `Grade 5 English L1 L2-NORM` / `grade-5-english-l1-l2-norm`.
  Local state and attempts use exam-specific keys.
- Marks by source lesson: Unit 1 exclusive 37; Unit 2 exclusive 39; shared
  vocabulary 24. Payload/report lesson rows keep the shared marks separate, avoiding
  double-counting; rows total 100.
- Original source CSS, palette, typography, backgrounds, decorations, and responsive
  geometry were retained. The source app was copied; the raw source folder is
  excluded from publication and the independent app remains buildable.
- TypeScript: `npm run typecheck` passed.
- Vitest: `npm test` passed, 5/5. The delivery and retry tests use **Mock Fetch**; local-storage isolation and retry queue behavior are covered.
- Source content acceptance: `npm run verify` passed, 40/40.
- Standalone Vite build: `npm run build` passed (single-file output).
- Platform indexing: generated-site validation passed 191 checks; the catalog contains
  the exact title at `grade-5-english-l1-l2-norm/`, under Grade 5 / Semester 1 / English.
  The raw source directory is absent. `landing/tests/test_generate.py`: 95 tests,
  1 skipped for the focused site; `test_build_exams.py`: 5 passed, 1 full-site check
  skipped. Build-script parity and focused source-absence/target-link assertions passed.
  The all-exams production build was not run; the generated catalog contained this
  requested exam and was validated independently.
- Google Sheets: no live delivery was performed or claimed. Only accepted JSON
  responses (`ok: true` or `duplicate: true`) are represented as success. Requests
  use `text/plain;charset=utf-8`, a 30-second timeout, three attempts with 2s/5s
  delays, exam-scoped pending keys, opening-time retry, and same-attempt-ID resend.
- Visual browser inspection was not run: Chromium/Firefox is not installed in this
  environment.

## Source SHA-256 (all 22 tracked files)

- `447ec62fcf2ea37d84c51998d3e5a16d103335611cefbe49e13fed179d4080aa`  `5th-English-L1-2-Norm/index.html`
- `4a607b14f990c27aeed9869ca147a2d01ecdca47b3b3f3313e8aeb882b86e33f`  `5th-English-L1-2-Norm/package-lock.json`
- `1c183579a25e1fa8911dcb47f807beda52a2f84fd6752bcc0b1f01f7a07c95f3`  `5th-English-L1-2-Norm/package.json`
- `6e88b3eed8239c36e54d62245aca6a58fb39e95b06d35dc894d0092aa0fad24f`  `5th-English-L1-2-Norm/scripts/verify.ts`
- `c531c05757e0dee11925088197f786c326befe2f3e1d3c825729d7d46d970913`  `5th-English-L1-2-Norm/src/App.tsx`
- `28fcc7b86dc3d62bb6ac9468562548b8c6284e898347d89d582b40ada969ad54`  `5th-English-L1-2-Norm/src/components/ContactBar.tsx`
- `e217ee902b231df0bf26a02f68f35433f404ac09a60816c3c2dc76ceedcc75ac`  `5th-English-L1-2-Norm/src/components/QuizScreen.tsx`
- `c4a97990c51535056d9297f57c29f9e86e518bafa8c329e25bb58bddbf856146`  `5th-English-L1-2-Norm/src/components/ResultsScreen.tsx`
- `fc5e9c42a7ff3588c39f92cc24baac661fb77375c3d0101546348031ba277222`  `5th-English-L1-2-Norm/src/components/StartScreen.tsx`
- `b29db4b1d7010a5677614d52216831d21029d5638585aa6e374cf0e9b4ca0210`  `5th-English-L1-2-Norm/src/components/TeacherArea.tsx`
- `7b12ab91dfcf5c01387fdf48685f784f2baa4e25b46fe9a3273d617989288c55`  `5th-English-L1-2-Norm/src/components/accents.ts`
- `a15472dd9220d458b47c9cafb5919e2583ede4dfb8b74e62e515039ae7c9adff`  `5th-English-L1-2-Norm/src/components/decor.tsx`
- `1daa00f67e6418ccdf5d5cc93c3bbc3e6808bff70830e85633c525cd86d44bf0`  `5th-English-L1-2-Norm/src/components/icons.tsx`
- `3637c5eeba3792f0c93d4b8decc64c21c8646a306dbe4785d06b2ff2507a3a82`  `5th-English-L1-2-Norm/src/data/questions.ts`
- `d299cefe5eee857638d48c5edcd91759cfebcab016ea55ba3b798d40f6c193f4`  `5th-English-L1-2-Norm/src/index.css`
- `c895b3ec3f600303b3c9f41b72e15a8eef5f8a0e743cb54df908b48be4977119`  `5th-English-L1-2-Norm/src/lib/grading.ts`
- `352143734335a665b3a712cfff2d79399624a112084bdf9718238418c44cfb3a`  `5th-English-L1-2-Norm/src/lib/sound.ts`
- `75e562cd2f1e8d2f483c7a3cc332b3f9c43ba3593be448df641de9b9c0c4cc39`  `5th-English-L1-2-Norm/src/lib/storage.ts`
- `f268dc44f71240012de0cfb1569d8ac906265cccd45eb3a99059c1a663d2f830`  `5th-English-L1-2-Norm/src/main.tsx`
- `d1f1e0d62cb8d8d1e04c26e14de842d8a151f75812d81b046c65b5d1fe8e4b27`  `5th-English-L1-2-Norm/src/utils/cn.ts`
- `2a760f56fa49b96935783a2c3b4ce63d67e4547fdace88c4f4361a0c4fc10848`  `5th-English-L1-2-Norm/tsconfig.json`
- `18dd184b9091357fe23797ee047138e6af7663b59697ac45d6c3c219522db9fa`  `5th-English-L1-2-Norm/vite.config.ts`
