import type { BranchStatus, LessonNumber } from './types'

/** 7 ← "7" ، 2.5 ← "2.5" */
export const formatMark = (n: number) => String(Math.round(n * 100) / 100)

/** عدد مع معدوده الصحيح: 2 ← "درجتان" ، 3 ← "3 درجات" ، 11 ← "11 درجة" */
export function countNoun(n: number, one: string, two: string, few: string, many: string): string {
  if (n === 0.5) return `نصف ${one.split(' ')[0]}`
  if (n === 1) return one
  if (n === 2) return two
  if (Number.isInteger(n) && n >= 3 && n <= 10) return `${n} ${few}`
  return `${formatMark(n)} ${many}`
}
export const marksText = (n: number) => countNoun(n, 'درجة واحدة', 'درجتان', 'درجات', 'درجة')
export const branchesText = (n: number) => (n === 0 ? 'لا فروع' : countNoun(n, 'فرع واحد', 'فرعان', 'فروع', 'فرعاً'))

export const STATUS_TEXT: Record<BranchStatus, string> = {
  correct: 'صحيح',
  partial: 'صحيح جزئياً',
  wrong: 'خاطئ',
  blank: 'غير مجاب',
}

export const LESSON_TITLES: Record<LessonNumber, { order: string; title: string; pages: string }> = {
  1: { order: 'الدرس الأول', title: 'الذرّة والعنصر', pages: '3–12' },
  2: { order: 'الدرس الثاني', title: 'الروابط الكيميائية', pages: '13–17' },
  3: { order: 'الدرس الثالث', title: 'صيغة المركّبات الكيميائية', pages: '18–23' },
  4: { order: 'الدرس الرابع', title: 'التفاعلات الكيميائية', pages: '24–29' },
}
export const LEVEL_TEXT = { 1: 'أساسي', 2: 'متوسط', 3: 'متقدّم' } as const
export const TYPE_TEXT = {
  mcq: 'اختيار من متعدد',
  tf: 'صح أو خطأ',
  fill: 'أكمل',
  dropdown: 'فراغات منسدلة',
  match: 'مطابقة',
  classify: 'تصنيف',
  formula: 'كتابة صيغة',
  lewis: 'تمثيل لويس',
  equation: 'معادلة لفظية',
} as const
