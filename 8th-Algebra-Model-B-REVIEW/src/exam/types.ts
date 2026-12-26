import type { Form } from "./mathparse";

export type LessonId =
  | "U1L1" | "U1L2" | "U1L3" | "U1L4"
  | "U2L1" | "U2L2" | "U2L3" | "U2L4" | "U2L5"
  | "U3L1" | "U3L2" | "U3L3";

export interface Src {
  l: LessonId;
  pg: number[]; // pages in the book (empty for the page-less exercise lesson)
  ref: string; // what exactly in the lesson
}

export interface Field {
  label: string; // may contain |math|
  ans: string; // linear math answer key
  alt?: string[]; // other accepted keys
  form?: Form;
  base?: string;
  w?: number; // relative weight
}

export type Spec =
  | { k: "mcq"; opts: string[]; ans: number }
  | { k: "multi"; opts: string[]; ans: number[] }
  | { k: "tfs"; items: { t: string; ans: boolean }[] }
  | { k: "tfj"; t: string; ans: boolean; reasons: string[]; why: number }
  | { k: "blanks"; fields: Field[]; panel?: boolean; scratch?: boolean }
  | { k: "match"; left: string[]; right: string[]; ans: number[] }
  | { k: "order"; items: string[]; ans: number[] };

export interface Branch {
  id: string; // e.g. q3b
  marks: number;
  prompt: string;
  spec: Spec;
  sol: string; // worked solution / explanation (teacher + results)
  src: Src[];
}

export interface Question {
  n: number;
  stem: string;
  branches: [Branch, Branch, Branch];
}

export type Answers = Record<string, string[]>;
