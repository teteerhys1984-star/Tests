import m from "../assets/m.jpg";
import { M } from "./modelM";
import type { Model } from "./types";

const v = (accent: string, dark: string, soft: string, bg: string, ink: string, pad: string, pop: string, line: string, muted: string) => ({
  "--accent": accent,
  "--dark": dark,
  "--soft": soft,
  "--bg": bg,
  "--ink": ink,
  "--pad": pad,
  "--pop": pop,
  "--line": line,
  "--muted": muted,
});

export const models: Model[] = [
  { id: "M", theme: "Barbiecore Brights", themeAr: "وردي باربي", img: m, questions: M, vars: v("#d42a7c", "#a3175b", "#ffe4f1", "#fff7fb", "#48142f", "#5f1540", "#ff7ab8", "#f4d3e3", "#85607a") },
];

export const TITLES = ["السؤال الأول", "السؤال الثاني", "التمرين الأول", "التمرين الثاني", "التمرين الثالث", "التمرين الرابع", "المسألة الأولى", "المسألة الثانية", "المسألة الثالثة"];
export const SHORT = ["س١", "س٢", "ت١", "ت٢", "ت٣", "ت٤", "م١", "م٢", "م٣"];
export const SECTIONS = [
  { title: "أولاً: أجب عن السؤالين الآتيين", note: "(70 درجة للأول – 30 درجة للثاني)", q: [0, 1] },
  { title: "ثانياً: حلّ التمارين الأربعة الآتية", note: "(75 درجة لكل تمرين)", q: [2, 3, 4, 5] },
  { title: "ثالثاً: حلّ مسألتين فقط من المسائل الثلاث الآتية", note: "(100 درجة لكل مسألة)", q: [6, 7, 8] },
];

/** درجة كل فرع وفق توزيع ورقة الامتحان */
export function marksOf(qi: number, bi: number): number {
  if (qi === 0) return 14;
  if (qi === 1) return 10;
  if (qi < 6) return bi === 0 ? 40 : 35;
  if (qi === 6) return [40, 20, 40][bi];
  return 25;
}
export const questionMax = (qi: number) => (qi === 0 ? 70 : qi === 1 ? 30 : qi < 6 ? 75 : 100);
