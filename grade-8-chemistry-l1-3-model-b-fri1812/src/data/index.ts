import type { LessonMeta, Question } from './types'
import { L1_Q_CAPACITY, L1_Q_ISOTOPES, L1_Q_MODELS, L1_Q_TABLE } from './questionsL1'
import { L2_Q_CLASSIFY, L2_Q_IONIC, L2_Q_LEWIS, L2_Q_NITROGEN } from './questionsL2'
import { L3_Q_NAMING, L3_Q_NEUTRAL, L3_Q_VALENCE, L3_Q_WRITE } from './questionsL3'

/** الترتيب النهائي: مختلط، وليس بترتيب الدروس ولا بترتيب صفحات الكتاب */
export const QUESTIONS: Question[] = [
  L2_Q_IONIC, // 1
  L1_Q_TABLE, // 2
  L3_Q_WRITE, // 3
  L1_Q_MODELS, // 4
  L2_Q_NITROGEN, // 5
  L3_Q_VALENCE, // 6
  L2_Q_LEWIS, // 7
  L3_Q_NAMING, // 8
  L1_Q_CAPACITY, // 9
  L3_Q_NEUTRAL, // 10
  L2_Q_CLASSIFY, // 11
  L1_Q_ISOTOPES, // 12
]

export const REPO = 'https://github.com/johntaylorjt8870-cell/Interactive-Chemistry-Grade8'
export const REPO_BLOB = REPO + '/blob/main/'

export const LESSONS: LessonMeta[] = [
  {
    no: 1,
    title: 'الذرّة والعنصر',
    pages: '3–12',
    files: [
      'src/data/curriculum/lesson1SourceLedger.ts',
      'src/data/curriculum/chemistryLesson1Book.ts',
      'src/data/curriculum/chemistryLesson1Notebook.ts',
    ],
    reports: ['docs/source-reports/lesson1-atom-and-element-ledger.md'],
  },
  {
    no: 2,
    title: 'الروابط الكيميائية',
    pages: '13–17',
    files: [
      'src/data/curriculum/lesson2SourceLedger.ts',
      'src/data/curriculum/chemistryLesson2Book.ts',
      'src/data/curriculum/chemistryLesson2Notebook.ts',
    ],
    reports: ['docs/source-reports/lesson2-rebuild-and-coverage.md'],
  },
  {
    no: 3,
    title: 'صيغة المركّبات الكيميائية',
    pages: '18–23',
    files: [
      'src/data/curriculum/lesson3SourceLedger.ts',
      'src/data/curriculum/chemistryLesson3Book.ts',
      'src/data/curriculum/chemistryLesson3Notebook.ts',
    ],
    reports: ['docs/source-reports/lesson3-rebuild-and-coverage.md'],
  },
]

export const UNIT_NAME = 'الوحدة الأولى — الكيمياء البنيوية'
export const EXAM_TITLE = 'اختبار الكيمياء – الصف الثامن – الوحدة الأولى – الدروس 1 و2 و3'

export const ALL_BRANCHES = QUESTIONS.flatMap((q) => q.branches.map((b) => ({ q, b })))
export const TOTAL_MARKS = ALL_BRANCHES.reduce((s, x) => s + x.b.marks, 0)
