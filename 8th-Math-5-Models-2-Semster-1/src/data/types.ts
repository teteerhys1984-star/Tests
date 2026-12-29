import type { FigSpec } from "../lib/figure";

/** سؤال اختيار من متعدد (14 درجة) */
export interface MCQ {
  q: string;
  o: string[];
  a: number;
  s: string;
}
/** سؤال «أكمل» (10 درجات): إمّا قيمة تُكتب (v) أو فراغات اختيارية (sel) تُمثَّل بـ ___ */
export interface Blank {
  q: string;
  kind: "v" | "sel";
  ans?: string[];
  gaps?: { o: string[]; a: number }[];
  s: string;
}
/** فقرة داخل تمرين/مسألة: v قيمة نهائية — s اختيار — p برهان/تعليل يصحّحه المعلم */
export interface Part {
  q: string;
  t: "v" | "s" | "p";
  ans?: string[];
  o?: string[];
  a?: number;
  w?: number;
  s: string;
}
export interface Task {
  intro?: string;
  fig?: FigSpec;
  parts: Part[];
}
export interface Model {
  id: "A" | "B" | "C" | "D" | "E" | "F";
  palette: string;
  title: string;
  tagline: string;
  artNote: string;
  mcq: MCQ[];
  blanks: Blank[];
  ex: Task[];
  pb: Task[];
  tip: string;
}
