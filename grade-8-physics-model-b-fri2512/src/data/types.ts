import type { Ctx, RubricItem, UnitKey } from "../lib/grade";

export type { Ctx, RubricItem, UnitKey };

export interface Src {
  lesson: 1 | 2 | 3;
  pages: number[];
  basis: string;
}

export interface Branch {
  id: string;
  prompt: string;
  marks: number;
  kind: "calc" | "mcq";
  diagram?: string;
  options?: string[];
  correct?: number;
  rubric?: RubricItem[];
  model: string;
  explain: string;
  src: Src;
}

export interface Question {
  id: string;
  section: "problem" | "theory";
  stem: string;
  diagram?: string;
  branches: Branch[];
}

export const LESSONS: Record<number, { unit: string; title: string; html: string; dir: string; audit: string; offset: number }> = {
  1: {
    unit: "الوحدة الأولى",
    title: "الدرس الأول: القوى المتلاقية",
    html: "lesson-1.html",
    dir: "docs/sources/unit1-lesson1",
    audit: "docs/unit-1-lesson-1-source-audit.md",
    offset: 54,
  },
  2: {
    unit: "الوحدة الأولى",
    title: "الدرس الثاني: القوى المتوازية",
    html: "lesson-2.html",
    dir: "docs/sources/unit1-lesson2",
    audit: "docs/unit-1-lesson-2-source-audit.md",
    offset: 62,
  },
  3: {
    unit: "الوحدة الثانية",
    title: "الدرس الأول: الكهرباء الساكنة",
    html: "unit2-lesson-1.html",
    dir: "docs/sources/unit2-lesson1",
    audit: "docs/unit-2-lesson-1-source-audit.md",
    offset: 72,
  },
};

export function srcFiles(s: Src): string[] {
  const L = LESSONS[s.lesson];
  return [
    ...s.pages.map((p) => `${L.dir}/image-${p - L.offset}.png (ص ${p})`),
    L.audit,
    L.html,
  ];
}
