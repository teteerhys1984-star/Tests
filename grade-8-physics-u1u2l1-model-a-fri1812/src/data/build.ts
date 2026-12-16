import type { Crit, FieldDef, FieldKey, Opt, PartDef, PartKey, QuestionDef, Source, UnitOpt } from './types';

export const r = String.raw;

type Built = { def: FieldDef; key: FieldKey };
const LET = ['A', 'B', 'C', 'D', 'E'];

/** اختيار: letters=true => A–D؛ وإلا أزرار بلا ترميز. answer = فهرس الخيار الصحيح (يبدأ من 0) */
export function C(
  id: string,
  marks: number,
  texts: string[],
  answer: number,
  o: { label?: string; letters?: boolean; figs?: boolean } = {},
): Built {
  if (!o.figs && texts.length > 1) {
    // تدوير حتمي لمواضع الخيارات حتى لا تتركز الإجابة الصحيحة في الموضع الأول
    let h = 7;
    for (const ch of id) h = (h * 31 + ch.charCodeAt(0)) % 9973;
    const rot = h % texts.length;
    texts = texts.slice(rot).concat(texts.slice(0, rot));
    answer = (answer - rot + texts.length) % texts.length;
  }
  const options: Opt[] = texts.map((t, i) => ({ k: o.letters ? LET[i] : `o${i + 1}`, ...(o.figs ? { fig: t } : { t }) }));
  return {
    def: { id, type: 'choice', marks, label: o.label, options, letters: o.letters },
    key: { type: 'choice', answer: options[answer].k },
  };
}

export const UM: UnitOpt[] = [
  { u: 'm', f: 1 },
  { u: 'cm', f: 0.01 },
];
export const UNM: UnitOpt[] = [
  { u: 'N·m', f: 1 },
  { u: 'N·cm', f: 0.01 },
];

export function N(
  id: string,
  marks: number,
  label: string,
  unit: string | undefined,
  answer: number,
  shown: string,
  o: {
    units?: UnitOpt[];
    tol?: number;
    abs?: boolean;
    partials?: { value: number; marks: number; note: string }[];
    ecf?: (g: (id: string) => number) => number | null;
    ecfNote?: string;
  } = {},
): Built {
  return {
    def: { id, type: 'num', marks, label, unit, units: o.units },
    key: { type: 'num', answer, shown, tol: o.tol, abs: o.abs, partials: o.partials, ecf: o.ecf, ecfNote: o.ecfNote },
  };
}

export function T(id: string, marks: number, label: string, criteria: Crit[], model: string): Built {
  return { def: { id, type: 'text', marks, label }, key: { type: 'text', criteria, model } };
}

export function O(id: string, marks: number, label: string, items: [string, string][], initial: string[]): Built {
  return {
    def: { id, type: 'order', marks, label, items: items.map(([k, t]) => ({ k, t })), initial },
    key: { type: 'order', correct: items.map(([k]) => k) },
  };
}

export interface PartInput {
  id: string;
  prompt: string;
  figure?: string;
  table?: { head: string[]; rows: string[][] };
  fields: Built[];
  solution: string[];
  law: string[];
  units: string;
  errors: string[];
  partial: string[];
  alts: string[];
  source: Source;
}

const LETTERS = ['أ', 'ب', 'ج'];

export const KEYS: Record<string, PartKey> = {};

export function Q(
  no: number,
  track: QuestionDef['track'],
  stem: string | undefined,
  figure: string | undefined,
  parts: PartInput[],
): QuestionDef {
  const id = `q${no}`;
  const defs: PartDef[] = parts.map((p, i) => {
    const marks = p.fields.reduce((a, f) => a + f.def.marks, 0);
    const keyFields: Record<string, FieldKey> = {};
    p.fields.forEach((f) => (keyFields[f.def.id] = f.key));
    KEYS[p.id] = {
      fields: keyFields,
      solution: p.solution,
      law: p.law,
      units: p.units,
      errors: p.errors,
      partial: p.partial,
      alts: p.alts,
      source: p.source,
    };
    return { id: p.id, letter: LETTERS[i], prompt: p.prompt, figure: p.figure, table: p.table, fields: p.fields.map((f) => f.def), marks };
  });
  return { id, no, stem, figure, parts: defs, marks: defs.reduce((a, p) => a + p.marks, 0), track };
}

// ===== مصادر الدروس (من مستودع Interactive-Physics-Grade8) =====
export const L1 = {
  unit: 'الوحدة الأولى — الحركة والقوى',
  lessonNo: 'الدرس الأول',
  lesson: 'القوى المتلاقية وتحليل القوة',
  files: 'lesson-1.html · src/lesson-content.js · docs/unit-1-lesson-1-source-audit.md',
};
export const L2 = {
  unit: 'الوحدة الأولى — الحركة والقوى',
  lessonNo: 'الدرس الثاني',
  lesson: 'القوى المتوازية',
  files: 'lesson-2.html · src/lesson-2-content.js · docs/unit-1-lesson-2-source-audit.md',
};
export const U2 = {
  unit: 'الوحدة الثانية',
  lessonNo: 'الدرس الأول',
  lesson: 'الكهرباء الساكنة',
  files: 'unit2-lesson-1.html · src/unit2-lesson1-content.js · docs/unit-2-lesson-1-source-audit.md',
};
export const NEW_PROBLEM =
  'مسألة جديدة صيغت للتقييم: السيناريو والأعداد والصياغة من وضع المنصة، ولا تُنسب إلى الكتاب.';

export function src(
  L: { unit: string; lessonNo: string; lesson: string; files: string },
  skill: string,
  pages: string,
  fromBook: string,
  figure?: string,
): Source {
  return {
    unit: L.unit,
    lessonNo: L.lessonNo,
    lesson: L.lesson,
    skill,
    refs: `${L.files} · الصفحات المطبوعة ${pages}`,
    fromBook,
    newItems: NEW_PROBLEM,
    figure,
  };
}
