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

export type PadKind = "speed" | "weight" | "force";

export interface DrawSpec {
  orient: "h" | "v";
  cmN: number; // newtons per cm
  given: { name: string; cm: number }[]; // drawn on the positive side
  posLabel: string;
  negLabel: string;
  maxCm: number;
  object?: boolean;
}

interface Base { id: string; prompt: string; fig?: FigSpec }
export type Branch =
  | (Base & { type: "mcq"; options: string[] })
  | (Base & { type: "tf" })
  | (Base & { type: "blanks"; segments: string[]; blanks: string[][] })
  | (Base & { type: "select"; items: { label: string; options?: string[] }[]; options?: string[] })
  | (Base & { type: "calc"; pad: PadKind })
  | (Base & { type: "draw"; pad: PadKind; draw: DrawSpec });

export interface Question { n: number; branches: Branch[] }

/* ---- answers ---- */
export interface Source { lesson: string; pages: string }
export interface NumTarget { value: number; unit: string[]; tol?: number }
export interface CalcKey {
  law: string[]; // normalized accepted laws
  sub: number[][]; // alternative sets of numbers that must all appear
  res: NumTarget[]; // accepted final results (equivalent units)
  lawM: number; subM: number; resM: number;
  steps: string[]; // teacher-solution lines (rich text)
}
export type AnswerKey = { marks: number; source: Source; explain: string; level: "أساسي" | "متوسط" | "متقدم" } & (
  | { type: "mcq"; correct: number[] }
  | { type: "tf"; correct: boolean }
  | { type: "blanks"; correct: number[][] }
  | { type: "select"; correct: number[][] }
  | { type: "calc"; calc: CalcKey }
  | { type: "draw"; calc: CalcKey; dirCorrect: "pos" | "neg"; lenCorrect: number; dirM: number; lenM: number }
);

/* ---- student answers ---- */
export type StudentAnswer =
  | { k: "mcq"; v: number }
  | { k: "tf"; v: boolean }
  | { k: "blanks"; v: (number | null)[] }
  | { k: "select"; v: (number | null)[] }
  | { k: "calc"; rows: string[] }
  | { k: "draw"; rows: string[]; dir: "pos" | "neg" | null; len: number };
