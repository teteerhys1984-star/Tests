import type { Question } from '../lib/types'
import * as A from './part1'
import * as B from './part2'

/* ترتيب الأسئلة مخلوط عمداً: لا يتبع تسلسل الوحدات ولا الدروس. */
const ORDER = [
  B.compare, A.line, B.frac1, A.angles, B.mult,
  A.coord, B.hund, A.rhombus, A.nat, B.comp,
  B.tenths, A.addsub, B.lcm, A.square, A.round,
  B.frac2, A.par, B.thou, A.rect, B.mixed,
]

export const QUESTIONS: Question[] = ORDER.map((q, i) => ({ n: i + 1, ctx: q.ctx, fig: q.fig, b: q.b }))
export const ALL_BRANCHES = QUESTIONS.flatMap((q) => q.b.map((b) => ({ q, b })))
export const AR_LETTERS = ['أ', 'ب', 'ج']
export const TOTAL_QUESTIONS = QUESTIONS.length
export const TOTAL_BRANCHES = ALL_BRANCHES.length
export const BRANCH_MARKS = 1
export const TOTAL_MARKS = TOTAL_BRANCHES * BRANCH_MARKS

/** Every lesson of Unit 1 and Unit 2 in the repository registry, with the checks that cover it. */
export const COVERAGE: { u: 1 | 2; l: string; pg: string; ids: string[] }[] = [
  { u: 1, l: 'شبكة الإحداثيات', pg: 'ص 3–4', ids: ['q1a', 'q1b', 'q1c'] },
  { u: 1, l: 'التمثيلات البيانية بالخطوط', pg: 'ص 7–9', ids: ['q2a', 'q2b', 'q2c'] },
  { u: 1, l: 'الأعداد الطبيعية', pg: 'ص 10–14', ids: ['q3a', 'q3b', 'q3c'] },
  { u: 1, l: 'تقريب الأعداد الطبيعية', pg: 'ص 15–18', ids: ['q4a', 'q4b', 'q4c', 'q20c'] },
  { u: 1, l: 'جمع الأعداد الطبيعيّة وطرحها', pg: 'ص 19–22', ids: ['q2b', 'q5a', 'q5b', 'q5c'] },
  { u: 1, l: 'قياس الزوايا', pg: 'ص 23–30', ids: ['q6a', 'q6b', 'q6c'] },
  { u: 1, l: 'متوازي الأضلاع', pg: 'ص 31–35', ids: ['q7a', 'q7b', 'q7c', 'q1a', 'q19a', 'q19b', 'q19c'] },
  { u: 1, l: 'المعيّن', pg: 'ص 36–39', ids: ['q8a', 'q8b', 'q8c', 'q19a'] },
  { u: 2, l: 'مقارنة الأعداد الطبيعية وترتيبها', pg: 'ص 44–47', ids: ['q11a', 'q11b', 'q11c'] },
  { u: 2, l: 'ضرب الأعداد الطبيعية', pg: 'ص 48–51', ids: ['q12a', 'q12b', 'q12c', 'q10c', 'q20c'] },
  { u: 2, l: 'المضاعف المشترك الأصغر', pg: 'ص 52–53', ids: ['q13a', 'q13b', 'q13c', 'q20a'] },
  { u: 2, l: 'الكسور (1)', pg: 'ص 54–57', ids: ['q14a', 'q14b', 'q14c', 'q20b'] },
  { u: 2, l: 'الكسور (2)', pg: 'ص 58–61', ids: ['q15a', 'q15b', 'q15c'] },
  { u: 2, l: 'الأجزاء العشرية (1)', pg: 'ص 62–65', ids: ['q16a', 'q16b', 'q16c'] },
  { u: 2, l: 'الأجزاء العشرية (2)', pg: 'ص 66–71', ids: ['q17a', 'q17b', 'q17c', 'q20b'] },
  { u: 2, l: 'الأجزاء العشرية (3)', pg: 'ص 72–76', ids: ['q18a', 'q18b', 'q18c'] },
  { u: 2, l: 'المستطيل', pg: 'ص 76–80', ids: ['q9a', 'q9b', 'q9c', 'q19a', 'q19b', 'q19c'] },
  { u: 2, l: 'المربّع', pg: 'ص 81–84', ids: ['q10a', 'q10b', 'q10c', 'q19a', 'q19b'] },
]
