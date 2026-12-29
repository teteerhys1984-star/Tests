import a from "../assets/a.jpg";
import b from "../assets/b.jpg";
import c from "../assets/c.jpg";
import d from "../assets/d.jpg";
import e from "../assets/e.jpg";
import f from "../assets/f.jpg";
import { A, B, C } from "./modelsABC";
import { D, E, F } from "./modelsDEF";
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
  { id: "A", theme: "Barbiecore Brights", themeAr: "وردي باربي", img: a, questions: A, vars: v("#d42a7c", "#a3175b", "#ffe4f1", "#fff7fb", "#48142f", "#5f1540", "#ff7ab8", "#f4d3e3", "#85607a") },
  { id: "B", theme: "Girly Pop", themeAr: "بوب مرح", img: b, questions: B, vars: v("#d9486a", "#ab2f4f", "#ffe8e6", "#fffaf4", "#3f2140", "#4c2753", "#a98ae0", "#f3dcd8", "#7d6580") },
  { id: "C", theme: "Y2K Cyber-Girly", themeAr: "سايبر Y2K", img: c, questions: C, vars: v("#7b46d8", "#5a2db0", "#eee6ff", "#f8f6ff", "#241a48", "#27184f", "#26bfd3", "#ddd3f5", "#6b6390") },
  { id: "D", theme: "Rose Gold Glow", themeAr: "ذهبي وردي", img: d, questions: D, vars: v("#a75f69", "#83434e", "#f9e9e4", "#fdf9f7", "#3f282a", "#4b2d32", "#d6a472", "#eedbd4", "#856a69") },
  { id: "E", theme: "Berry Macaron", themeAr: "ماكارون التوت", img: e, questions: E, vars: v("#93306f", "#6f1f53", "#f7e5f1", "#fdf8fb", "#38152f", "#401538", "#6fbfa6", "#ebd5e4", "#7a5e72") },
  { id: "F", theme: "Mauve Whisper", themeAr: "همس الموف", img: f, questions: F, vars: v("#84607f", "#654661", "#f0e8ef", "#faf8fa", "#382c39", "#433244", "#9caf94", "#e4d9e3", "#776977") },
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
