export type Letter = 'A' | 'B' | 'C' | 'D'
export const LETTERS: Letter[] = ['A', 'B', 'C', 'D']

/** عدد النقاط الإلكترونية على كل جهة من رمز الذرة (0 أو 1 أو 2) */
export interface Sides {
  top?: 0 | 1 | 2
  right?: 0 | 1 | 2
  bottom?: 0 | 1 | 2
  left?: 0 | 1 | 2
}

export type FigItem =
  | { t: 'bohr'; sym: string; shells: number[]; cap?: string }
  | { t: 'lewisAtom'; sym: string; dots: Sides; cap?: string }
  | { t: 'lewisMol'; atoms: { sym: string; dots?: Sides }[]; shared: number[]; cap?: string }
  | { t: 'nucleus'; p: number; n: number; cap?: string }
  | { t: 'ballStick'; center: string; outer: string; count: number; cap?: string }
  | { t: 'sep'; text: string }
  | { t: 'table'; head: string[]; rows: string[][]; cap?: string }

export interface Figure {
  items: FigItem[]
  /** مفتاح صغير يوضح معنى الرموز في الرسم (يُعرض أسفل الرسم) */
  legend?: string
}

export interface Branch {
  id: string
  prompt: string
  figure?: Figure
  options: [string, string, string, string]
  /** رسوم داخل الخيارات (بالترتيب نفسه A–D) */
  optionFigures?: [Figure, Figure, Figure, Figure]
  answer: Letter
  marks: number
  /** التفسير العلمي للإجابة الصحيحة */
  explanation: string
  /** سبب صحة / خطأ كل خيار بالترتيب A–D */
  reasons: [string, string, string, string]
  /** المهارة التي يقيسها الفرع */
  skill: string
  /** نمط التفكير */
  level: 'فهم أساسي' | 'تطبيق' | 'تحليل' | 'استنتاج' | 'اكتشاف خطأ' | 'مركّب'
  /** المعلومة الأصلية من الكتاب التي يستند إليها الفرع */
  bookBasis: string
  /** الصفحة أو الصفحات في الكتاب */
  page: string
  /** معرّفات بنود سجل المصدر في المستودع */
  ledger: string
  /** ملاحظة توثيقية خاصة (اختياري) */
  note?: string
}

export interface Question {
  no: number
  lesson: 1 | 2 | 3
  stem: string
  figure?: Figure
  branches: [Branch, Branch, Branch]
}

export interface LessonMeta {
  no: 1 | 2 | 3
  title: string
  pages: string
  files: string[]
  reports: string[]
}
