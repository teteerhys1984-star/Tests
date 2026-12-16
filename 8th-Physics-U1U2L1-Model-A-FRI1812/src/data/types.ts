// الأنواع المشتركة بين بيانات الاختبار والتصحيح وواجهة الطالب ومنطقة المعلم.
// ملاحظة: كل النصوص المنسقة تستعمل صيغة مبسطة: الرياضيات بين علامتي $ ... $ (تُعرض بـ KaTeX).

export type Opt = { k: string; t?: string; fig?: string };
export type UnitOpt = { u: string; f: number };

export type FieldDef =
  | { id: string; type: 'choice'; marks: number; label?: string; options: Opt[]; letters?: boolean }
  | { id: string; type: 'num'; marks: number; label?: string; unit?: string; units?: UnitOpt[] }
  | { id: string; type: 'text'; marks: number; label?: string }
  | { id: string; type: 'order'; marks: number; label?: string; items: { k: string; t: string }[]; initial: string[] };

export type Crit = { id: string; label: string; marks: number; all: string[] };

export type FieldKey =
  | { type: 'choice'; answer: string }
  | {
      type: 'num';
      answer: number; // بالوحدة الأساسية (SI)
      shown: string;
      tol?: number;
      abs?: boolean;
      partials?: { value: number; marks: number; note: string }[];
      ecf?: (g: (id: string) => number) => number | null;
      ecfNote?: string;
    }
  | { type: 'text'; criteria: Crit[]; model: string }
  | { type: 'order'; correct: string[] };

export interface Source {
  unit: string;
  lessonNo: string;
  lesson: string;
  skill: string;
  refs: string; // الملفات والصفحات المرجعية
  fromBook: string; // ما نُقل من الكتاب (مفاهيم/قوانين)
  newItems: string; // المسائل/القيم الجديدة
  figure?: string; // ملاحظة عن الرسم
}

export interface PartDef {
  id: string;
  letter: string;
  prompt: string;
  figure?: string;
  table?: { head: string[]; rows: string[][] };
  fields: FieldDef[];
  marks: number;
}

export interface PartKey {
  fields: Record<string, FieldKey>;
  solution: string[];
  law: string[];
  units: string;
  errors: string[];
  partial: string[];
  alts: string[];
  source: Source;
}

export interface QuestionDef {
  id: string;
  no: number;
  stem?: string;
  figure?: string;
  parts: PartDef[];
  marks: number;
  track: 'concurrent' | 'parallel' | 'static';
}

export type Answer = string | { v: string; u: string } | string[];
export type Answers = Record<string, Answer>;
