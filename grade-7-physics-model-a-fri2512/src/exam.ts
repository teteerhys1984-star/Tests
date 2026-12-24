import raw from "./data/exam.json";

export type FigSpec =
  | { t: "paths" }
  | { t: "dt"; pts: [number, number][]; tMax: number; dMax: number; tStep: number; dStep: number; marks?: { name: string; p: [number, number] }[] }
  | { t: "strobe"; rows: { name: string; pos: number[] }[]; max: number }
  | { t: "speedo"; v: number }
  | { t: "vec"; cm: number; scale: string }
  | { t: "elem" }
  | { t: "opp"; left: { name: string; n: number }; right: { name: string; n: number }; scale: string }
  | { t: "ring"; left: number; right: number }
  | { t: "magnets" }
  | { t: "balloon" };

export interface DrawSpec {
  orient: "h" | "v";
  cmN: number;
  given: { name: string; cm: number }[];
  posLabel: string;
  negLabel: string;
  maxCm: number;
  object?: boolean;
}

export interface NumTarget { value: number; unit: string[]; tol?: number }
export interface CalcKey {
  law: string[];
  sub: number[][];
  res: NumTarget[];
  lawM: number;
  subM: number;
  resM: number;
  steps: string[];
}
export interface Source { lesson: string; pages: string }
export type AnswerKey = {
  marks: number;
  source: Source;
  explain: string;
  level: "أساسي" | "متوسط" | "متقدم";
} & (
  | { type: "mcq"; correct: number[] }
  | { type: "tf"; correct: boolean }
  | { type: "blanks"; correct: number[][] }
  | { type: "select"; correct: number[][] }
  | { type: "calc"; calc: CalcKey }
  | { type: "draw"; calc: CalcKey; dirCorrect: "pos" | "neg"; lenCorrect: number; dirM: number; lenM: number }
);

export interface SourceBranch {
  id: string;
  type: AnswerKey["type"];
  prompt: string;
  fig?: FigSpec;
  options?: string[];
  segments?: string[];
  blanks?: string[][];
  items?: { label: string; options?: string[] }[];
  pad?: "speed" | "weight" | "force";
  draw?: DrawSpec;
}

export const exam: { intro: string; items: Branch[] }[] = raw.questions.map((Q) => {
  const branches: Branch[] = Q.branches.map((b) => buildBranch(b as SourceBranch));
  return { intro: "", items: branches };
});

export interface Branch {
  id: string;
  type: AnswerKey["type"];
  text: string;
  marks: number;
  key: AnswerKey;
  /** خطوات النموذج في جدول التقرير (بصيغة المصدر itself) */
  steps: string[];
  why: string;
  options?: string[];
  segments?: string[];
  blanks?: string[][];
  items?: { label: string; options?: string[] }[];
  fig?: FigSpec;
  draw?: DrawSpec;
}

function buildBranch(b: SourceBranch): Branch {
  const key = (raw.answers as Record<string, AnswerKey>)[b.id];
  if (!key) throw new Error(`Missing answer key for ${b.id}`);
  let steps: string[] = [];
  switch (key.type) {
    case "mcq":
      steps = [b.options![key.correct[0]]];
      break;
    case "tf":
      steps = [key.correct ? "صح" : "خطأ"];
      break;
    case "blanks":
      steps = key.correct.map((acc, i) => `${i + 1}: ${acc.map((c) => b.blanks![i][c]).join(" / ")}`);
      break;
    case "select":
      steps = key.correct.map((acc, i) => {
        const opts = b.items![i].options ?? b.options!;
        return acc.map((c) => opts[c]).join(" / ");
      });
      break;
    case "calc":
    case "draw": {
      steps = key.calc.steps.slice();
      if (key.type === "draw") {
        const d = b.draw!;
        steps.push(`الرسم: سهم بطول ${key.lenCorrect} cm ${key.dirCorrect === "pos" ? d.posLabel : d.negLabel}`);
      }
      break;
    }
  }
  return {
    id: b.id,
    type: b.type,
    text: b.prompt,
    marks: key.marks,
    key,
    steps,
    why: key.explain,
    options: b.options,
    segments: b.segments,
    blanks: b.blanks,
    items: b.items,
    fig: b.fig,
    draw: b.draw,
  };
}

export const QUESTION_COUNT = exam.length;
export const BRANCHES_PER_QUESTION = exam[0].items.length;
export const BRANCH_COUNT = exam.reduce((s, Q) => s + Q.items.length, 0);

export const total = (i: number) => exam[i].items.reduce((s, b) => s + b.marks, 0);
export const MAX_MARKS = exam.reduce((s, _Q, i) => s + total(i), 0);
export const source = (b: Branch) => `${b.key.source.lesson} • ص ${b.key.source.pages}`;
