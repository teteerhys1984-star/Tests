import type { ContextBlock, Field, SourceRef } from "./types";

// خلط ثابت (حتمي) حتى لا يتغير ترتيب الخيارات بين زيارة وأخرى
function hash(str: string): number {
  let h = 1779033703 ^ str.length;
  for (let i = 0; i < str.length; i++) {
    h = Math.imul(h ^ str.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  return h >>> 0;
}

function mulberry32(a: number) {
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function seededShuffle<T>(arr: T[], seed: string): T[] {
  const rnd = mulberry32(hash(seed));
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** قائمة منسدلة: الصحيح + البدائل، بترتيب مخلوط ثابت */
export const sel = (
  seed: string,
  label: string,
  correct: string,
  wrongs: string[]
): Field => ({
  label,
  options: seededShuffle([correct, ...wrongs], seed + label),
  correct,
  ui: "select",
});

/** أزرار حروف بترتيب ثابت كما يكتبه المؤلف */
export const tiles = (label: string, options: string[], correct: string): Field => ({
  label,
  options,
  correct,
  ui: "tiles",
});

/** صفوف مطابقة/ترتيب تشترك في قائمة خيارات واحدة */
export const rows = (
  seed: string,
  items: [string, string][],
  options: string[],
  ui: "select" | "tiles" = "select"
): Field[] => {
  const opts = ui === "select" ? seededShuffle(options, seed) : options;
  return items.map(([label, correct]) => ({ label, options: opts, correct, ui }));
};

export const U1 = "الوحدة الأولى: الطموح والأسماء";
export const U2 = "الوحدة الثانية: القيم والقراءة";
export const U3 = "الوحدة الثالثة: العلم سموّ ونجاح";

const FILE = "src/content/curriculum.json";
export const src = (
  unit: string,
  lesson: string,
  rule: string,
  slug: string,
  part: string
): SourceRef => ({
  unit,
  lesson,
  rule,
  file: `${FILE} ← lessons[slug="${slug}"].${part}`,
});

export const poem = (lines: string[], caption: string): ContextBlock => ({
  kind: "poem",
  lines,
  caption,
});
export const prose = (lines: string[], caption: string): ContextBlock => ({
  kind: "prose",
  lines,
  caption,
});
export const practice = (lines: string[], caption: string): ContextBlock => ({
  kind: "practice",
  lines,
  caption,
});

export const SLUG = {
  fish: "grade-5-semester-1-the-golden-fish",
  opinion: "grade-5-s1-opinion-and-other",
  lang: "grade-5-s1-my-language",
  a1: "grade-5-s1-unit1-assessment",
  inventor: "grade-5-s1-inventor",
  knowledge: "grade-5-s1-with-knowledge-we-rise",
  scientists: "grade-5-s1-little-scientists",
  dream: "grade-5-s1-my-dream-true",
  calli: "grade-5-s1-arabic-calligraphy",
  a3: "grade-5-s1-unit3-assessment",
};
