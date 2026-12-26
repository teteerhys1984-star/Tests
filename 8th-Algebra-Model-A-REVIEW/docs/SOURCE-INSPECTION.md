# Source Inspection And Boundaries

## Authoritative Curriculum

Repository: https://github.com/teteerhys1984-star/Interactive-Algebra-Grade8

Inspected revision: `d7a44e848d6ca0d0dc93c46c43eda10bd5606e37`.

Actual lesson data was read, including explanations, printed rules, worked examples, activities, exercise subitems and relevant teacher objectives. Runtime extraction was used to inspect generated exercise lessons as well as their underlying TypeScript. Questions were authored after the coverage blueprint was written.

## Selected Files

| Unit | Lesson Files | Actual Content Boundaries |
| --- | --- | --- |
| 1 | `lesson01.ts`, `lesson02.ts`, `lesson03.ts`, `lesson04.ts`, `warmup.ts` | Warmup pp.3-4; addition/subtraction pp.5-7; multiplication/distribution/common factors pp.8-11; reciprocals/division pp.12-16; review exercise sourceRefs pp.17-24 |
| 2 | `lesson01.ts` through `lesson05.ts`, `warmup.ts` | Warmup p.25; powers of 10 pp.26-28; rules/standard-form operations/bounds pp.29-31; integer rational powers pp.32-34; roots pp.35-37; unnumbered review sheet of 39 original questions |
| 3 | `lesson01.ts`, `lesson02.ts`, `lesson03.ts` | Opposite of a sum/difference pp.47-49, with imported warmup p.46; removing parentheses pp.50-51; reduction/monomials/area models pp.52-53 |

`src/data/curriculum.ts` was inspected to establish unit and lesson boundaries. Unit 3 lessons 4-6 and all of Unit 4 are excluded from the assessed bank.

## Supporting Content Inspected

- `src/data/unit2/teacherSolutions.ts` and `lesson02TeacherSolutions.ts` through `lesson05TeacherSolutions.ts`.
- `src/data/unit3/lesson01TeacherSolutions.ts`, `lesson02TeacherSolutions.ts`, `lesson03TeacherSolutions.ts`.
- Inline teacher areas and answer keys in selected Unit 1 lessons.
- `src/data/unit1/lesson04.source-audit.json`.
- `src/data/unit2/lesson02.source-audit.json` through `lesson05.source-audit.json`.
- `src/data/unit3/lesson01.source-audit.json` through `lesson03.source-audit.json`.
- Imported `src/data/unit2/lesson05Questions.ts`, `lesson05Stations.ts`, `src/data/unit3/warmup.ts`, assessment types and the supporting inline-math parser.

## Resolved Or Excluded Uncertainties

| Source Issue | Examination Decision |
| --- | --- |
| Unit 1 lesson 2: uncertain exact order in the simplified-product item and a crowded sign exercise | Do not use either uncertain item. The independently legible sign rule and other examples support the new sign question. |
| Unit 1 review: overview/audit page lists disagree with some item sourceRefs | Preserve actual per-exercise pages in lesson04.ts. The catalog and teacher blueprint derive pages from the actual source blocks, including page 23. |
| Unit 2 lesson 1: negative-power diagram labels n zeros ambiguously | Follow the explicit reciprocal definition and verified examples: the digit 1 is in decimal place n, with n-1 preceding decimal zeros. |
| Unit 2 lesson 3: printed condition for zero powers needs qualification | Preserve nonzero bases for zero/negative exponents; never use an undefined zero power as a number. |
| Unit 2 roots: one unreadable word before an example | Do not use the word or rely on it. The root properties used are fully legible and independently checked. |
| Unit 2 review: no printed page numbers | Cite original question number, source block, lesson05.ts and lesson05Questions.ts. Do not invent a page. |
| Unit 2 review Q9(1): inconsistent printed numbers; Q30: nonstandard dcg label | Exclude both ambiguous items. Length and area conversion questions use clear units elsewhere in Q30. |
| Unit 3 lesson 1: printed substitution treats a negative datum as positive | Follow the documented corrected mathematics and use new data. |
| Unit 3 lesson 2: a printed plus replaces the required minus in (a+b)-c | Use the verified corrected rule, with a newly authored variant. |
| Unit 3 lesson 3: missing plus sign in a line of the worked example | Use the verified sum of terms, never the erroneous printed product. |

## Exact Branch References

`src/data/sourceCatalog.json` records source block IDs, actual page references, sections, line positions and the original exercise support locations. `src/data/exam.ts` connects every branch to those blocks. `src/data/sources.ts` generates pinned GitHub links and the live teacher blueprint.

All 12 selected lessons have 5 primary branches each. Connected prerequisites may have additional secondary references but are not counted as extra scored branches.

## Primary Visual Reference

Repository: https://github.com/teteerhys1984-star/Tests

Inspected revision: `819a4da71e75782606b87be4c2c0bceadc6fb736`.

Controlling directory: `7th-Math-Model-A-FRI2512`.

Inspected actual `src/App.tsx`, `src/Tools.tsx`, `src/exam.ts`, `src/grade.ts`, `src/index.css`, `src/main.tsx`, `index.html`, `package.json`, `src/utils/cn.ts` and `public/math.jpg`.

The reference was actually run and captured at desktop, tablet and phone widths. Its welcome, exam, scientific-panel, teacher-login, teacher-area and results implementations were inspected. Cairo, the split welcome, max widths, cards, rounded inputs, navigation, three-column written workspace and footer patterns were retained and adapted. The requested creative cover and orange/yellow theme intentionally replace the blue image and palette.

The secondary `8th-Math-Mix-Model-A-FRI2512` structure, page component and global styling were inspected only as supplementary comparison. No Next.js, database or external-integration architecture was imported.

Visual review targets closeness to the primary design, not an unverified claim of pixel-perfect equivalence. Additional required interaction types, the proper mathematical editor and the 60-branch teacher blueprint require functional adaptations.