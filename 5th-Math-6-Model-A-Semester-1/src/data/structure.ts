import type { Br, Model } from "./types";

export type Group = {
  id: string;
  title: string;
  short: string;
  marks: number[]; // درجة كل فرع
  pick: number; // عدد الفروع المحسوبة (الأفضل)
  section: 0 | 1 | 2;
  rule?: string;
};

export const SECTIONS = [
  "أولاً: أجب عن السؤالين الآتيين (70 درجة للأول – 30 درجة للثاني)",
  "ثانياً: حلّ التمارين الأربعة الآتية (75 درجة لكل تمرين)",
  "ثالثاً: حلّ مسألتين فقط من المسائل الثلاث الآتية (100 درجة لكل مسألة)",
];

export const GROUPS: Group[] = [
  { id: "q1", title: "السؤال الأول", short: "س1", marks: [14, 14, 14, 14, 14, 14], pick: 5, section: 0, rule: "اختر الإجابة الصحيحة لخمسة فقط من الأسئلة الستة الآتية." },
  { id: "q2", title: "السؤال الثاني", short: "س2", marks: [10, 10, 10, 10], pick: 3, section: 0, rule: "اختر ثلاثة فقط من الأسئلة الآتية، ثم أكمل الفراغات بما يناسبها." },
  { id: "e1", title: "التمرين الأول", short: "ت1", marks: [35, 40], pick: 2, section: 1 },
  { id: "e2", title: "التمرين الثاني", short: "ت2", marks: [35, 40], pick: 2, section: 1 },
  { id: "e3", title: "التمرين الثالث", short: "ت3", marks: [35, 40], pick: 2, section: 1 },
  { id: "e4", title: "التمرين الرابع", short: "ت4", marks: [35, 40], pick: 2, section: 1 },
  { id: "p1", title: "المسألة الأولى", short: "م1", marks: [30, 30, 40], pick: 3, section: 2 },
  { id: "p2", title: "المسألة الثانية", short: "م2", marks: [25, 25, 25, 25], pick: 4, section: 2 },
  { id: "p3", title: "المسألة الثالثة", short: "م3", marks: [25, 25, 25, 25], pick: 4, section: 2 },
];

/* حالات اختيار المسائل: يُحتسب الأفضل من 3 مسائل (اثنتان) */
export const PROBLEM_PICK = 2;

export const TOTAL = 600;

export type Work = Record<string, string>;
export const key = (g: number, b: number, i: number | string) => `${g}:${b}:${i}`;

export function checkInp(inp: { ans: string; kind?: string }, val: string | undefined) {
  if (!val || !val.trim()) return false;
  if (inp.kind === "shade") return val.split(",").filter(Boolean).length === Number(inp.ans);
  return inp.ans.split("|").some((a) => normL(a) === normL(val));
}
import { norm } from "../lib/tex";
const normL = norm;

export function branchScore(g: number, b: number, br: Br, w: Work) {
  const max = GROUPS[g].marks[b];
  if (br.o) return w[key(g, b, "c")] !== undefined && Number(w[key(g, b, "c")]) === br.c ? max : 0;
  const n = br.inp?.length || 1;
  let ok = 0;
  br.inp?.forEach((inp, i) => {
    if (checkInp(inp, w[key(g, b, i)])) ok++;
  });
  return Math.round((max * ok) / n);
}

export function answered(g: number, b: number, br: Br, w: Work) {
  if (br.o) return w[key(g, b, "c")] !== undefined;
  return !!br.inp?.some((_, i) => w[key(g, b, i)]?.trim());
}

/** مجموع درجات سؤال رئيسي مع احتساب أفضل pick فرعاً (أو أفضل مسألتين للمسائل) */
export function groupScores(m: Model, g: number, w: Work) {
  return m.q[g].br.map((br, b) => branchScore(g, b, br, w));
}
export function groupScore(m: Model, g: number, w: Work) {
  const s = groupScores(m, g, w);
  if (g >= 6) return s.reduce((a, b) => a + b, 0); // تُحتسب المسألة كاملة؛ الاختيار بين المسائل نفسها
  const grp = GROUPS[g];
  return [...s].sort((a, b) => b - a).slice(0, grp.pick).reduce((a, b) => a + b, 0);
}
export function totalScore(m: Model, w: Work) {
  const probs = [6, 7, 8].map((g) => groupScore(m, g, w)).sort((a, b) => b - a).slice(0, PROBLEM_PICK);
  const rest = [0, 1, 2, 3, 4, 5].map((g) => groupScore(m, g, w));
  return rest.reduce((a, b) => a + b, 0) + probs.reduce((a, b) => a + b, 0);
}
export function groupMax(g: number) {
  const grp = GROUPS[g];
  if (g >= 6) return grp.marks.reduce((a, b) => a + b, 0);
  return [...grp.marks].sort((a, b) => b - a).slice(0, grp.pick).reduce((a, b) => a + b, 0);
}
