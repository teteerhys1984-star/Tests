import { examA } from "./examA";
import { examB } from "./examB";
import { examC } from "./examC";
import { examD } from "./examD";
import { examE } from "./examE";
import type { ExamData } from "./types";
import coverA from "../assets/c-a.jpg";
import coverB from "../assets/c-b.jpg";
import coverC from "../assets/c-c.jpg";
import coverD from "../assets/c-d.jpg";
import coverE from "../assets/c-e.jpg";

export const EXAMS: Record<string, ExamData> = { A: examA, B: examB, C: examC, D: examD, E: examE };
export const COVERS: Record<string, string> = { A: coverA, B: coverB, C: coverC, D: coverD, E: coverE };
export const IDS = ["A", "B", "C", "D", "E"] as const;

export const MCQ_LETTERS = ["أ", "ب", "ج", "د"];
export const ORD = ["الأول", "الثاني", "الثالث", "الرابع", "الخامس"];
export const ORD_F = ["الأولى", "الثانية", "الثالثة"];

export const RULES = {
  mcq: { n: 6, pick: 5, each: 14, total: 70 },
  fill: { n: 4, pick: 3, each: 10, total: 30 },
  ex: { n: 5, pick: 4, each: 75, total: 75 },
  pb: { n: 3, pick: 2, each: 100, total: 100 },
  grand: 600,
};

export const EX_SUB = [
  "احسب كلاً ممّا يأتي واكتب الناتج بصيغة كسر مختزل:",
  "أجب عمّا يأتي:",
  "أجب عمّا يأتي:",
  "",
  "",
];

/** per-part mark split (teacher area) */
export function splitMarks(total: number, n: number): number[] {
  const presets: Record<string, number[]> = {
    "75:1": [75], "75:2": [35, 40], "75:3": [25, 25, 25],
    "100:3": [40, 30, 30], "100:4": [20, 25, 25, 30],
  };
  return presets[`${total}:${n}`] ?? Array(n).fill(Math.round((total / n) * 10) / 10);
}

export interface Answers {
  mcq: (number | null)[];
  fill: string[];
  ex: string[][];
  pb: string[][];
}

export function blankAnswers(e: ExamData): Answers {
  return {
    mcq: e.mcq.map(() => null),
    fill: e.fill.map(() => ""),
    ex: e.ex.map((x) => x.parts.map(() => "")),
    pb: e.pb.map((x) => x.parts.map(() => "")),
  };
}
