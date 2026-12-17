import type { Crit, MathAns, Ok } from "./match";
import type { BoardSpec, FigSpec, Item, Prim, St } from "./geo";

export type Rich = string;
export interface Src {
  lesson: number; // رقم الدرس في سجل المنهاج (1..18)
  skill: string;
}
export interface KeyInfo {
  solution: Rich[];
  alt?: Rich[];
  partial?: Rich[];
  errors?: Rich[];
  notes?: Rich[];
}
export interface BlankSpec {
  type: "text" | "math" | "select";
  ok: Ok;
  show: Rich;
  options?: { id: string; label: Rich }[];
  w?: number;
  m?: number;
  ph?: string;
}
export interface ChoiceOpt {
  id: string;
  label?: Rich;
  fig?: FigSpec;
}
interface Base {
  id: string;
  marks: number;
  prompt: Rich;
  src: Src;
  key: KeyInfo;
  fig?: FigSpec;
  table?: { head: Rich[]; rows: Rich[][] };
}
export interface MathPart extends Base {
  kind: "math";
  rubric: Crit<MathAns>[];
  demo: MathAns;
}
export interface BlanksPart extends Base {
  kind: "blanks";
  lines: Rich[];
  blanks: Record<string, BlankSpec>;
  demo: Record<string, string>;
}
export interface ChoicePart extends Base {
  kind: "choice";
  options: ChoiceOpt[];
  correct: string;
  why: Rich;
}
export interface FigurePart extends Base {
  kind: "figure";
  board: BoardSpec;
  rubric: Crit<St>[];
  demo: Item[];
  expected: Prim[];
}
export type Part = MathPart | BlanksPart | ChoicePart | FigurePart;
export interface Question {
  id: string;
  unit: number;
  intro: Rich;
  fig?: FigSpec;
  parts: Part[];
}
export type PartAnswer = MathAns | Record<string, string> | string | Item[];
export type Answers = Record<string, PartAnswer>;
