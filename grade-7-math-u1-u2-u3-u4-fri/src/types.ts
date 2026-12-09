export type PartKind = "mcq" | "numeric" | "point" | "order";

export interface PartialRule {
  /** القيمة التي تستحق علامة جزئية إذا كتبها الطالب بدل الإجابة التامة */
  value: number;
  /** العلامة الممنوحة */
  score: number;
  /** سبب العلامة الجزئية */
  reason: string;
}

export interface BasePart {
  id: string;
  /** نص الفرع، مع رياضيات بين \( ... \) */
  prompt: string;
  /** العلامة العظمى للفرع */
  marks: number;
  /** مفتاح الرسم المستخدم في هذا الفرع */
  figure?: string;
  /** الإجابة النموذجية المعروضة */
  answerTex: string;
  /** خطوات الحل */
  steps: string[];
  /** تفسير القاعدة أو الخاصية */
  explanation: string;
  /** مرجع داخلي: الدرس والمهارة والصفحة */
  lessonId: number;
  skill: string;
  sourcePage: number;
}

export interface McqPart extends BasePart {
  kind: "mcq";
  options: string[];
  correct: number;
}

export interface NumericPart extends BasePart {
  kind: "numeric";
  /** قيمة عددية دقيقة للمقارنة */
  value: number;
  /** صيغ مكافئة مقبولة نصيًا */
  accepted?: string[];
  /** وحدة العرض بجانب الحقل */
  unitTex?: string;
  partial?: PartialRule[];
  /** سماحية مقارنة عشرية */
  tolerance?: number;
}

export interface PointPart extends BasePart {
  kind: "point";
  x: number;
  y: number;
}

export interface OrderItem {
  id: string;
  tex: string;
}

export interface OrderPart extends BasePart {
  kind: "order";
  items: OrderItem[];
  correctOrder: string[];
  direction: "asc" | "desc";
}

export type Part = McqPart | NumericPart | PointPart | OrderPart;

export interface Question {
  id: string;
  /** مقدمة مشتركة للفروع، لا تكشف اسم الدرس */
  intro?: string;
  /** رسم مشترك للسؤال */
  figure?: string;
  parts: Part[];
}

export type AnswerValue =
  | { kind: "mcq"; value: number | null }
  | { kind: "numeric"; value: string }
  | { kind: "point"; x: string; y: string }
  | { kind: "order"; value: string[] };

export type AnswerMap = Record<string, AnswerValue>;

export interface PartResult {
  partId: string;
  questionId: string;
  earned: number;
  max: number;
  status: "correct" | "wrong" | "unanswered" | "partial";
  studentAnswer: string;
  partialReason?: string;
}

export interface QuestionResult {
  questionId: string;
  earned: number;
  max: number;
  parts: PartResult[];
}

export interface ExamResult {
  questions: QuestionResult[];
  total: number;
  maxTotal: number;
  percentage: number;
  correctCount: number;
  wrongCount: number;
  unansweredCount: number;
  partialCount: number;
}

export interface StoredAttempt {
  id: string;
  name: string;
  answers: AnswerMap;
  order: string[];
  result: ExamResult;
  startedAt?: string;
  submittedAt?: string;
  /** آخر حالة مؤكدة لإرسال Google Sheets على هذا الجهاز */
  sheetsStatus?: "sending" | "success" | "failed";
}

export interface LessonMeta {
  id: number;
  unitId: number;
  title: string;
  sourcePage: number;
  contentRef: string;
  assessmentRef: string;
  practiceRef: string;
}