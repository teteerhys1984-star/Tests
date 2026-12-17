export type Letter = "A" | "B" | "C" | "D";
export const LETTERS: Letter[] = ["A", "B", "C", "D"];

export type Fig =
  | { kind: "apple" }
  | { kind: "atom"; p: number; n: number; eOut: number; eIn?: number }
  | { kind: "scale" }
  | { kind: "table"; head: string[]; rows: string[][] }
  | { kind: "card"; rows: [string, string][] }
  | { kind: "bubbles"; items: { who: string; say: string }[] };

export interface Option {
  text: string;
  /** سبب صحة الخيار (إن كان صحيحاً) أو سبب خطئه (إن كان مشتتاً) — يظهر بعد التسليم فقط */
  why: string;
}

/** طبيعة الأرقام والمعطيات المستعملة في الفرع */
export type Nums = "book" | "new" | "none";

export interface BranchSource {
  unit: string;
  lesson: string;
  /** الصفحة أو الصفحات في الكتاب */
  pages: string;
  /** القسم في ملف الدرس */
  section: string;
  /** ملف المصدر داخل المستودع */
  file: string;
  /** المهارة أو الهدف الذي يقيسه الفرع */
  skill: string;
  /** book = بيانات من أمثلة الكتاب؛ new = أرقام جديدة صحيحة علمياً؛ none = مفهوم بلا أرقام */
  nums: Nums;
}

export interface Branch {
  id: string; // مثل "3-2"
  q: number;
  b: number;
  prompt: string;
  fig?: Fig;
  options: Option[];
  correct: number; // 0..3
  explain: string;
  marks: number;
  src: BranchSource;
}

export interface Question {
  id: number;
  stem?: string;
  fig?: Fig;
  branches: Branch[];
}
