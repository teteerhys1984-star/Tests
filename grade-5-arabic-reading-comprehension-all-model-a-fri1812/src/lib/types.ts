export type BlankKind = "select" | "text" | "radio";

export interface Blank {
  kind: BlankKind;
  /** خيارات القائمة المنسدلة / الاختيار (مرتبة ترتيباً ثابتاً) */
  options?: string[];
  /** الإجابات المقبولة (الأولى هي النموذجية) */
  answers: string[];
  /** مجموعة فراغات متبادلة الترتيب */
  group?: string;
}

export type Seg = string | { b: number };

export type Line =
  | { t: "p"; segs: Seg[] }
  | { t: "v"; h: [Seg[], Seg[]] };

export interface Branch {
  id: number; // 1..45
  qid: number; // 1..15 (ترتيب العرض)
  label: string; // أ ب ج
  marks: number;
  skill: string; // للمعلم فقط
  sec: string; // القسم في المصدر
  slug: string; // معرّف الدرس
  alt?: string; // صياغات بديلة مقبولة (للمعلم)
  blanks: Blank[];
  lines: Line[];
  memo: boolean; // فرع حفظ
}

export interface Question {
  id: number; // ترتيب العرض 1..15
  unit: 1 | 2 | 3;
  slug: string;
  stem: Line[];
  branches: Branch[];
}

export interface BranchResult {
  perBlank: { state: "correct" | "wrong" | "empty"; earned: number; weight: number; value: string }[];
  earned: number;
  total: number;
  status: "correct" | "partial" | "wrong" | "empty";
}

export type Answers = Record<string, string[]>; // branchId -> قيم الفراغات
