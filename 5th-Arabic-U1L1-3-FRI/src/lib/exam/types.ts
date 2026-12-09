// أنواع بيانات الاختبار الإلكتروني: الأسئلة، الفروع، الحقول، مفاتيح الإجابة، والنتائج.

export type SectionId = "comprehension" | "grammar" | "spelling";

export const SECTION_LABEL: Record<SectionId, string> = {
  comprehension: "الفهم القرائي",
  grammar: "قواعد اللغة",
  spelling: "الإملاء",
};

export const SECTION_MAX: Record<SectionId, number> = {
  comprehension: 40,
  grammar: 30,
  spelling: 30,
};

/** مجموعة كلمات دالة: يكفي ورود أي بديل منها في إجابة الطالبة لاحتساب وزنها. */
export interface Group {
  /** بدائل مقبولة؛ تُقارَن بعد التطبيع. البديل الذي يبدأ بـ re: يُعامل تعبيراً نمطياً. */
  a: string[];
  /** وزن المجموعة في علامة الحقل (الافتراضي 1). */
  w?: number;
  /** وصف مختصر لما تمثله المجموعة (للمعلم). */
  note?: string;
}

export type FieldKind = "mcq" | "select" | "multi" | "text";

export interface Field {
  id: string;
  kind: FieldKind;
  /** نص يظهر بجانب عنصر الإدخال (كلمة أو جملة أو سؤال فرعي). */
  label?: string;
  options?: string[];
  /** رقم الخيار الصحيح (mcq/select) أو مصفوفة أرقام (multi). */
  correct?: number | number[];
  groups?: Group[];
  /** contains: تطابق جزئي. exact: تطابق الكلمة كاملة بعد التطبيع. */
  mode?: "contains" | "exact";
  /** الإبقاء على الفرق بين الهمزات عند المقارنة. */
  keepHamza?: boolean;
  marks: number;
  /** الإجابة النموذجية المعروضة للحقول النصية. */
  model?: string;
  /** نوع الحقل لتمييز الأخطاء: نوع الهمزة / التعليل / التطبيق. */
  tag?: "type" | "reason" | "apply";
  placeholder?: string;
  multiline?: boolean;
}

export type AnswerStatus = "official" | "suggested";

export interface Key {
  /** إجابة معتمدة (وردت في المستودع) أو نموذجية مقترحة. */
  status: AnswerStatus;
  statusNote: string;
  model: string;
  /** القاعدة أو الدليل القرائي. */
  basis: string;
  explanation: string;
  rubric: string;
  alternatives?: string;
}

export interface Part {
  id: string;
  label: string;
  prompt: string;
  fields: Field[];
  key: Key;
}

export interface Passage {
  kind: "prose" | "verses";
  intro?: string;
  lines: string[];
  /** لأبيات الشعر: الصدر والعجز. */
  verses?: [string, string][];
}

export interface Reference {
  unit: string;
  lesson: string;
  topic: string;
  files: string[];
  page: string;
}

export interface Question {
  id: string;
  /** رقم السؤال في المخطط الأصلي (لا يظهر للطالبة). */
  blueprintNo: number;
  section: SectionId;
  intro?: string;
  passage?: Passage;
  parts: Part[];
  ref: Reference;
}

export type Answer = number | number[] | string | undefined;
export type Answers = Record<string, Answer>;

export type FieldStatus = "correct" | "partial" | "wrong" | "blank";

export interface FieldResult {
  id: string;
  marks: number;
  earned: number;
  status: FieldStatus;
  student: string;
  model: string;
}

export interface ExamResult {
  version: 1;
  /** اسم الطالب: هو بيان الطالب الوحيد المخزَّن. */
  name: string;
  earned: number;
  max: number;
  percent: number;
  counts: Record<FieldStatus, number>;
  sections: Record<SectionId, { earned: number; max: number }>;
  fields: FieldResult[];
}
