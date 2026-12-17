export type Tag = "من المنهاج" | "جملة تدريبية";

export type Passage =
  | { kind: "poem"; verses: [string, string][]; tag: Tag }
  | { kind: "text"; text: string; tag: Tag }
  | { kind: "list"; items: string[]; tag: Tag };

export interface FieldDef {
  label: string;
  options: string[];
  /** نص الإجابة الصحيحة (يجب أن يطابق أحد الخيارات) */
  answer: string;
}

interface BranchBase {
  id: string;
  prompt: string;
  /** جملة أو عبارة تُعرض بخط كبير فوق الفرع */
  stem?: string;
  stemTag?: Tag;
  /** الشرح بعد التسليم */
  explain: string;
  /** ملاحظة إضافية على معايير التصحيح */
  rubricNote?: string;
}

export type Branch = BranchBase &
  (
    | { type: "mcq"; options: string[]; answer: string }
    | { type: "select"; options: string[]; answer: string }
    | { type: "fields"; variant: "irab" | "match" | "table"; fields: FieldDef[] }
    | { type: "pick"; text: string; answers: string[]; multi: boolean }
    | { type: "order"; pieces: string[]; answer: string[] }
  );

export interface SourceRef {
  unit: string;
  lesson: string;
  slug: string;
  rule: string;
  /** من أين أُخذ النص أو الجملة */
  material: string;
}

export interface Question {
  id: number;
  level: "سهل" | "متوسط" | "تحدٍّ";
  intro: string;
  passage?: Passage;
  branches: [Branch, Branch, Branch];
  ruleTitle: string;
  ruleExplain: string;
  sources: SourceRef[];
}

/** إجابة الطالبة: حسب نوع الفرع */
export type AnswerValue = string | null | (string | null)[] | number[];
export type Answers = Record<string, AnswerValue>;
