// ===== أنواع بيانات الاختبار =====

export type FieldUI = "select" | "tiles";

export interface Field {
  /** عنوان قصير للفراغ (يظهر فوق القائمة) */
  label: string;
  options: string[];
  correct: string;
  ui: FieldUI;
}

export interface SourceRef {
  unit: string;
  lesson: string;
  rule: string;
  /** المرجع في المستودع */
  file: string;
}

export interface ContextBlock {
  /** poem: بيتان أو أكثر (كل سطر شطر) — prose: نص — practice: جملة تدريبية مستقلة */
  kind: "poem" | "prose" | "practice";
  lines: string[];
  caption: string;
}

interface BranchBase {
  id: string; // مثل q3b2
  prompt: string;
  context?: ContextBlock;
  /** التعليل الإملائي الكامل (يظهر بعد التسليم) */
  explanation: string;
  /** القاعدة المرتبطة بالخطأ */
  rule: string;
}

export interface McqBranch extends BranchBase {
  kind: "mcq";
  options: string[]; // أربعة خيارات بالترتيب A,B,C,D
  correctIndex: number;
}

export interface FieldsBranch extends BranchBase {
  kind: "fields";
  /** نص فيه {1} {2} ... تُستبدل بعناصر الإدخال، أو null لعرض الحقول تحت السؤال */
  template?: string;
  fields: Field[];
}

export interface PickBranch extends BranchBase {
  kind: "pick";
  /** أسطر النص؛ كل سطر تُقسَّم كلماته بالمسافة */
  lines: string[];
  correct: string[]; // الكلمات الصحيحة كما وردت حرفياً
}

export type Branch = McqBranch | FieldsBranch | PickBranch;

export interface Question {
  n: number;
  stem: string;
  difficulty: "سهل" | "متوسط" | "تحدٍّ";
  sources: SourceRef[];
  branches: [Branch, Branch, Branch];
}

/** قيمة الإجابة المخزّنة */
export type AnswerValue = number | string[] | number[] | null;
export type Answers = Record<string, AnswerValue>;

export const BRANCH_MARKS = 2;
