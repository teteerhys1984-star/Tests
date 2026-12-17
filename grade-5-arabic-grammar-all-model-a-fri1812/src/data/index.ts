import type { Branch, Question } from "./types";
import { Q1_5 } from "./q01_05";
import { Q6_10 } from "./q06_10";
import { Q11_15 } from "./q11_15";

const RAW: Question[] = [...Q1_5, ...Q6_10, ...Q11_15];

/** توزيع موضع الإجابة الصحيحة بالتناوب على مواضع الخيارات (ثابت وغير عشوائي) كي لا تتكرر في موضع واحد */
let cursor = 1;
function spread(b: Branch): Branch {
  if (b.type !== "mcq" && b.type !== "select") return b;
  const others = b.options.filter((o) => o !== b.answer);
  const pos = cursor++ % b.options.length;
  const opts = [...others];
  opts.splice(pos, 0, b.answer);
  return { ...b, options: opts };
}

export const QUESTIONS: Question[] = RAW.map((q) => ({
  ...q,
  branches: q.branches.map(spread) as Question["branches"],
}));

export const ALL_BRANCHES: { q: Question; b: Branch; qi: number; bi: number }[] = QUESTIONS.flatMap(
  (q, qi) => q.branches.map((b, bi) => ({ q, b, qi, bi }))
);

export const BRANCH_LETTERS = ["أ", "ب", "جـ"];
export const QUESTION_NAMES = [
  "الأول", "الثاني", "الثالث", "الرابع", "الخامس",
  "السادس", "السابع", "الثامن", "التاسع", "العاشر",
  "الحادي عشر", "الثاني عشر", "الثالث عشر", "الرابع عشر", "الخامس عشر",
];

export const TOTAL_BRANCHES = ALL_BRANCHES.length;
export const TOTAL_MARKS = ALL_BRANCHES.length; // علامة واحدة لكل فرع
