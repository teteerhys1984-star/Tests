import type { Fig } from "./fig";

export type Sub = { q: string; m: number; sol: string[]; ans: string };
export type Item = { q: string; sol: string[]; ans: string; m: number };
export type Mcq = { q: string; opts: string[]; ans: number; why: string };
export type Blank = { q: string; ans: string; why: string };
export type Geo = { intro: string; fig: Fig; figSol: Fig; parts: Sub[]; cap?: string };

export type Model = {
  id: "A" | "B" | "C" | "D" | "E" | "F";
  palette: string; // اسم لوحة الألوان
  tag: string; // عنوان إبداعي
  blurb: string;
  img: string;
  mcq: Mcq[];
  blanks: Blank[];
  ex1: Item[]; // A, B, والمعادلة
  ex2: Geo;
  ex3: Item[]; // A, B, C
  p1: Geo;
  p2: Geo;
  tip: string; // ملاحظة للمعلم
};

export const r = String.raw;
export const mcq = (q: string, opts: string[], ans: number, why: string): Mcq => ({ q, opts, ans, why });
export const blank = (q: string, ans: string, why: string): Blank => ({ q, ans, why });
export const item = (q: string, m: number, sol: string[], ans: string): Item => ({ q, m, sol, ans });
export const sub = (q: string, m: number, sol: string[], ans: string): Sub => ({ q, m, sol, ans });
