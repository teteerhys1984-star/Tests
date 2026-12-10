// أنواع بيانات الاختبار الإلكتروني: الأسئلة، الفروع، الحقول، مفاتيح الإجابة، والنتائج.

export type SectionId = "comprehension" | "grammar" | "spelling";
export type LessonId = "lesson1" | "lesson2" | "lesson3";

export const SECTION_LABEL: Record<SectionId, string> = {
  comprehension: "الفهم القرائي",
  grammar: "قواعد اللغة",
  spelling: "الإملاء",
};

/** أقصى علامة لكل قسم بعد تطبيق التعديلات المطلوبة. */
export const SECTION_MAX: Record<SectionId, number> = {
  comprehension: 38,
  grammar: 30,
  spelling: 30,
};

export interface Lesson {
  id: LessonId;
  title: string;
  shortTitle: string;
}

export const LESSONS: Lesson[] = [
  { id: "lesson1", title: "الدرس الأول: السمكة الذهبية", shortTitle: "السمكة الذهبية" },
  { id: "lesson2", title: "الدرس الثاني: بالرأي والرأي الآخر", shortTitle: "بالرأي والرأي الآخر" },
  { id: "lesson3", title: "الدرس الثالث: لغتي", shortTitle: "لغتي" },
];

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
  /** الإجابة النموذجية المعروضة بعد التسليم وفي مفتاح المعلم فقط. */
  model?: string;
  tag?: "type" | "reason" | "apply";
  placeholder?: string;
  multiline?: boolean;
}

export type AnswerStatus = "official" | "suggested";

export interface Key {
  status: AnswerStatus;
  statusNote: string;
  model: string;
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
  /** الدروس التي يغطيها السؤال؛ يُستخدم منطق lessonTotals وlessonOverlap. */
  lessons?: LessonId[];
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

export interface QuestionResultSummary {
  id: string;
  displayNumber: number;
  awarded: number;
  max: number;
  status: "full" | "partial" | "wrong";
}

export interface LessonResult {
  id: LessonId;
  title: string;
  awarded: number;
  max: number;
}

export interface ExamResult {
  version: 1;
  name: string;
  earned: number;
  max: number;
  percent: number;
  gradeLabel: string;
  counts: Record<FieldStatus, number>;
  sections: Record<SectionId, { earned: number; max: number }>;
  lessons: LessonResult[];
  questions: QuestionResultSummary[];
  fields: FieldResult[];
}
