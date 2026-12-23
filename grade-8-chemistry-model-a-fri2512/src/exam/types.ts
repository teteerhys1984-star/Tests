/* أنواع بيانات الاختبار.
   ملاحظة أمان: ما يصف السؤال للطالب (Question / Branch) لا يحمل أي إجابة.
   الإجابات والشروح والمصادر في KeyEntry وحده، وتصل إلى التطبيق مرمَّزة. */

export type FigureId =
  | 'burner'
  | 'particle'
  | 'alpha'
  | 'levels'
  | 'scenes'
  | 'molecules'
  | 'models'
  | 'ribbon'
  | 'cl2-a'
  | 'cl2-b'
  | 'cl2-c'
  | 'cl2-d'

export type WordEquationData = { left: string[]; right: string[] }

export type PadGroup = 'symbol' | 'sub' | 'charge' | 'bracket' | 'digit' | 'dash'
export type PadKey = { insert: string; group: PadGroup }

type BranchBase = {
  id: string
  marks: number
  /** نص غني: ⟦Al2O3⟧ صيغة، و⟦$y = 2$⟧ تعبير رياضي، و⟦#2-8-7⟧ أعداد تُقرأ من اليسار */
  prompt: string
  figure?: FigureId
  wordEquation?: WordEquationData
  /** صيغة أو معادلة أيونية تعرض مستقلة تحت نص الفرع */
  formula?: string
}

export type McqBranch = BranchBase & {
  type: 'mcq'
  options: { id: string; text?: string; figure?: FigureId }[]
}
export type TfBranch = BranchBase & { type: 'tf'; statements: { id: string; text: string }[] }
export type FillTable = { head: string[]; rows: { label: string; cells: (string | { item: string })[] }[] }
export type FillBranch = BranchBase & {
  type: 'fill'
  items: { id: string; label: string }[]
  table?: FillTable
}
export type DropdownBranch = BranchBase & {
  type: 'dropdown'
  /** الجملة العلمية الناقصة، والفراغات فيها {b1} {b2} … */
  sentence: string
  blanks: { id: string; options: string[] }[]
}
export type MatchBranch = BranchBase & {
  type: 'match'
  prompts: { id: string; text: string }[]
  options: { id: string; text: string }[]
}
export type ClassifyBranch = BranchBase & {
  type: 'classify'
  bins: { id: string; label: string }[]
  items: { id: string; text: string }[]
}
export type FormulaBranch = BranchBase & {
  type: 'formula'
  mode: 'formula' | 'config'
  fields: { id: string; label: string }[]
  keys: PadKey[]
}
export type LewisBranch = BranchBase & { type: 'lewis'; symbol: string }
export type EquationBranch = BranchBase & { type: 'equation'; words: { id: string; text: string }[] }

export type Branch =
  | McqBranch
  | TfBranch
  | FillBranch
  | DropdownBranch
  | MatchBranch
  | ClassifyBranch
  | FormulaBranch
  | LewisBranch
  | EquationBranch

export type Question = {
  number: number
  stem?: string
  figure?: FigureId
  /** شريط أعداد ذرّية يرافق السؤال */
  strip?: string[]
  branches: [Branch, Branch, Branch]
}

/* ---------------------------------------------------------------- الإجابات */

export type LewisDots = { top: number; right: number; bottom: number; left: number }
export type Answer = string | string[] | Record<string, string> | Record<string, boolean> | LewisDots
export type Answers = Record<string, Answer | undefined>

/** رمز السهم داخل قائمة عناصر المعادلة اللفظية */
export const ARROW = '>'

/* ------------------------------------------------------------ مفتاح التصحيح */

export type LessonNumber = 1 | 2 | 3 | 4
export type SourceFile = { path: string; ids: string[] }

export type KeyEntry = {
  answer:
    | string
    | Record<string, string>
    | Record<string, boolean>
    | Record<string, number>
    | Record<string, string[]>
    | { levels: number[] }
    | { dots: number; pairs: number; singles: number }
    | { left: string[]; right: string[] }
  /** درجات الأجزاء عندما لا تكون متساوية */
  partMarks?: Record<string, number>
  explanation: string
  rubric: string
  source: { lesson: LessonNumber; pages: string; item: string; files: SourceFile[]; note?: string }
  skill: string
  level: 1 | 2 | 3
}
export type ExamKey = Record<string, KeyEntry>

/* ---------------------------------------------------------------- النتائج */

export type BranchStatus = 'correct' | 'partial' | 'wrong' | 'blank'
export type PartResult = { label: string; given: string | null; expected: string; earned: number; max: number }
export type BranchResult = {
  id: string
  max: number
  score: number
  status: BranchStatus
  parts: PartResult[]
  /** نص الإجابة الكاملة للأنواع التي تُقرأ كتلةً واحدة (معادلة، توزّع) */
  givenText?: string
  expectedText?: string
}
export type ExamResult = {
  score: number
  max: number
  branches: Record<string, BranchResult>
  questions: { number: number; score: number; max: number }[]
  counts: Record<BranchStatus, number>
}

/** بيانات الإرسال إلى سجلّ المعلم: معرّف ثابت للمحاولة ووقتا البدء والتسليم */
export type AttemptMeta = { attemptId: string; startAt: string; submitAt: string; elapsedSec: number }
export type Attempt = { id: number; name: string; answers: Answers; score: number; meta?: AttemptMeta }
export type Session = {
  phase: 'start' | 'exam' | 'result'
  name: string
  answers: Answers
  current: number
  attemptId: number | null
  startedAt?: string
}
