// Exact transcription of the uploaded paper (2 pages). No answers live in this file.
// Text between $ … $ is LaTeX and is always rendered LTR by KaTeX.

export const sections = [
  { nav: "أولًا", heading: "أولًا: أجب عن السؤالين الآتيين:", note: "", marks: 100 },
  { nav: "ثانيًا", heading: "ثانيًا: حلّ أربعة تمارين فقط من التمارين الخمسة الآتية:", note: "(75 درجة لكلّ تمرين)", marks: 300 },
  { nav: "ثالثًا", heading: "ثالثًا: حلّ المسألتين الآتيتين:", note: "(100 درجة لكلّ مسألة)", marks: 200 },
];

export type Pool = "q1" | "q2" | "ex" | "pr";
export const pools: Record<Pool, { take: number; of: number; marks: number; rule: string }> = {
  q1: { take: 7, of: 8, marks: 70, rule: "تُحتسب أفضل 7 أسئلة من 8" },
  q2: { take: 3, of: 4, marks: 30, rule: "تُحتسب أفضل 3 فراغات من 4" },
  ex: { take: 4, of: 5, marks: 300, rule: "تُحتسب أفضل 4 تمارين من 5" },
  pr: { take: 2, of: 2, marks: 200, rule: "المسألتان إلزاميتان" },
};

export type Figure = "parallelogram" | "thales" | "isosceles";
export type Group = {
  title: string;
  section: number;
  pool: Pool;
  intro: string[];
  note?: string;
  figure?: Figure;
};

export const groups: Group[] = [
  { title: "السؤال الأول", section: 0, pool: "q1", note: "(70 درجة)", intro: ["اختر الإجابة الصحيحة لسبعة فقط من الأسئلة الآتية، ثمّ انقلها إلى ورقة إجابتك:"] },
  { title: "السؤال الثاني", section: 0, pool: "q2", note: "(30 درجة)", intro: ["اختر ثلاثة فقط من الأسئلة الآتية، ثمّ أكمل الفراغات بما يناسبها على ورقة إجابتك:"] },
  { title: "التمرين الأول", section: 1, pool: "ex", intro: ["أوجد ناتج كلّ ممّا يأتي بأبسط صورة ممكنة:"] },
  { title: "التمرين الثاني", section: 1, pool: "ex", intro: ["احسب باستعمال خواصّ القوى والجذور، ثمّ اكتب الناتج بأبسط صورة:"] },
  { title: "التمرين الثالث", section: 1, pool: "ex", intro: [] },
  {
    title: "التمرين الرابع",
    section: 1,
    pool: "ex",
    figure: "parallelogram",
    intro: [
      "في الشكل المجاور، $ABCD$ متوازي أضلاع يتقاطع قطراه في $O$، وفيه:",
      "$AB = 8\\,\\mathrm{cm}$، $AD = 5\\,\\mathrm{cm}$، $AO = 4\\,\\mathrm{cm}$.",
    ],
  },
  {
    title: "التمرين الخامس",
    section: 1,
    pool: "ex",
    figure: "thales",
    intro: [
      "في المثلّث $ABC$، تقع $M$ على $[AB]$ و$N$ على $[AC]$، بحيث $(MN) \\parallel (BC)$.",
      "نعلم أنّ $AM = 6\\,\\mathrm{cm}$، $AB = 9\\,\\mathrm{cm}$، $AC = 12\\,\\mathrm{cm}$، $BC = 15\\,\\mathrm{cm}$.",
    ],
  },
  {
    title: "المسألة الأولى",
    section: 2,
    pool: "pr",
    intro: [
      "نعتبر العبارتين الرمزيّتين الآتيتين:",
      "$A = (x+2)(2x-3) - (2x^2-5)$",
      "$B = 3(x-2) - 2(x+1)$",
    ],
  },
  {
    title: "المسألة الثانية",
    section: 2,
    pool: "pr",
    figure: "isosceles",
    intro: [
      "$ABC$ مثلّث متساوي الساقين في $A$، فيه $AB = AC = 10\\,\\mathrm{cm}$، $BC = 12\\,\\mathrm{cm}$.",
      "$N$ و$P$ منتصفا $[AB]$ و$[AC]$ على الترتيب، و$M$ منتصف $[BC]$.",
    ],
  },
];

export type Item = {
  g: number;
  no: string;
  m: number;
  t: string;
  fields: string[];
  choices?: string[];
  /** false → the answer is written in words, so no scientific keyboard */
  pad: boolean;
};

const mcq = (no: string, t: string, choices: string[]): Item => ({ g: 0, no, m: 10, t, fields: ["الاختيار"], choices: choices.map((c) => `$${c}$`), pad: false });
const q = (g: number, no: string, m: number, t: string, fields = ["خطوات الحل", "النتيجة"], pad = true): Item => ({ g, no, m, t, fields, pad });
const f = (n: string, d: string) => `\\dfrac{${n}}{${d}}`;

export const items: Item[] = [
  mcq("1", `ناتج $\\left(-${f("3", "4")}\\right) \\div ${f("9", "8")}$ يساوي:`, [`-${f("3", "2")}`, `-${f("2", "3")}`, f("2", "3"), f("3", "2")]),
  mcq("2", `قيمة $\\left(-${f("2", "3")}\\right)^{2}$ تساوي:`, [`-${f("4", "9")}`, `-${f("8", "27")}`, f("4", "9"), f("8", "27")]),
  mcq("3", `قيمة $${f("10^5", "10^3")}$ تساوي:`, ["10^{2}", "10^{8}", "10^{15}", "10^{-2}"]),
  mcq("4", "أبسط صورة للعدد $\\sqrt{98}$ هي:", ["14\\sqrt{2}", "7\\sqrt{2}", "2\\sqrt{7}", "7\\sqrt{14}"]),
  mcq("5", "العبارة $(2x-3)+(x+5)$ تكافئ:", ["x+2", "3x-8", "3x+8", "3x+2"]),
  mcq("6", "بنشر العبارة $(x+1)(x+2)$ نحصل على:", ["x^2+2x+2", "x^2+3x+3", "x^2+3x+2", "x^2+2"]),
  mcq("7", "إذا كان قياس زاوية $65^{\\circ}$، فإنّ قياس صورتها وفق انسحاب هو:", ["65^{\\circ}", "115^{\\circ}", "25^{\\circ}", "130^{\\circ}"]),
  mcq("8", "إذا كان الرباعي $ABCD$ متوازي أضلاع، فأيّ العلاقات الآتية صحيحة دائمًا؟", ["AC = BD", "AB = BC", "(AC) \\perp (BD)", "AB = DC"]),

  q(1, "1", 10, "$10^{3} \\times 10^{-5} = 10^{\\boxed{\\phantom{00}}}$", ["ما داخل المربّع"]),
  q(1, "2", 10, "$(x+3)-(x-2) =$ ………", ["الإجابة"]),
  q(1, "3", 10, "قطرا متوازي الأضلاع __________.", ["الإجابة"], false),
  q(1, "4", 10, "القطعة الواصلة بين منتصفَي ضلعين في مثلّث __________ الضلع الثالث.", ["الإجابة"], false),

  q(2, "A", 25, `$A = -${f("3", "4")} + ${f("5", "6")}$`),
  q(2, "B", 25, `$B = ${f("7", "9")} \\times \\left(-${f("3", "14")}\\right)$`),
  q(2, "C", 25, `$C = -${f("5", "2")} \\div ${f("15", "4")}$`),

  q(3, "A", 25, `$A = ${f("10^{5} \\times 10^{-3}", "10^{-1}")}$`),
  q(3, "B", 25, `$B = ${f("(3^{2})^{3}", "3^{4}")}$`),
  q(3, "C", 25, "$C = \\sqrt{75} - \\sqrt{27}$"),

  q(4, "1", 25, "انشر واختزل العبارة $A = 3(2x-1) - 2(x+4)$."),
  q(4, "2", 25, "انشر واختزل العبارة $B = (x+2)(x+3) - (x^2+5x)$."),
  q(4, "3", 25, "تحقّق من صحّة المساواة $(x-2)(x+2) = x^2 - 4$ مهما تكن قيمة $x$.", ["خطوات التحقّق", "الاستنتاج"]),

  q(5, "1", 20, "حدّد المستقيمات المتوازية في الشكل.", ["الزوج الأول", "الزوج الثاني"]),
  q(5, "2", 35, "احسب الأطوال $BC$ و$DC$ و$OC$.", ["التعليل", "$BC$", "$DC$", "$OC$"]),
  q(5, "3", 20, "عيّن صورة القطعة $[AD]$ بالانسحاب الذي يحوّل $A$ إلى $B$.", ["الصورة"]),

  q(6, "1", 25, "اكتب تساوي النسب الثلاث الناتج عن التوازي.", ["النسب"]),
  q(6, "2", 25, "احسب طول القطعة $[AN]$."),
  q(6, "3", 25, "احسب طول القطعة $[MN]$."),

  q(7, "1", 30, "انشر واختزل العبارة $A$، وتحقّق من أنّ $A = x-1$."),
  q(7, "2", 25, "انشر واختزل العبارة $B$، وتحقّق من أنّ $B = x-8$."),
  q(7, "3", 25, "احسب قيمة كلّ من $A$ و$B$ عند $x = 3$.", ["التعويض", "قيمة $A$", "قيمة $B$"]),
  q(7, "4", 20, "بيّن أنّ $A - B = 7$ مهما تكن قيمة $x$."),

  q(8, "1", 15, "احسب طول القطعة $[BM]$."),
  q(8, "2", 25, "أثبت أنّ $(NP) \\parallel (BC)$.", ["البرهان", "الاستنتاج"]),
  q(8, "3", 20, "احسب طول القطعة $[NP]$."),
  q(8, "4", 20, "أثبت أنّ النقطة $A$ تنتمي إلى محور القطعة $[BC]$.", ["البرهان", "الاستنتاج"]),
  q(8, "5", 20, "استنتج أنّ $(AM) \\perp (BC)$، واذكر صفتين للقطعة $[AM]$ في المثلّث $ABC$.", ["الاستنتاج والتعليل", "الصفة الأولى", "الصفة الثانية"]),
];

export const TOTAL = 600;
export const letters = "أبجد";
export const sum = (a: number[]) => a.reduce((s, x) => s + x, 0);
export const label = (i: number) => `${groups[items[i].g].title} · ${items[i].no}`;

/** A "unit" is the thing the student may choose: a single question, or a whole exercise / problem. */
const unitOf = (i: number) => {
  const pool = groups[items[i].g].pool;
  return pool === "q1" || pool === "q2" ? `i${i}` : `g${items[i].g}`;
};

/** Marks which items count towards the total under the paper's "choose N" rules. */
export function counted(scores: number[][], answers: string[][]) {
  const keep = new Set<string>();
  for (const name of Object.keys(pools) as Pool[]) {
    const units = new Map<string, { score: number; used: number; first: number }>();
    items.forEach((q, i) => {
      if (groups[q.g].pool !== name) return;
      const u = units.get(unitOf(i)) ?? { score: 0, used: 0, first: i };
      u.score += sum(scores[i]);
      u.used += answers[i].some((s) => s.trim()) ? 1 : 0;
      units.set(unitOf(i), u);
    });
    [...units]
      .sort(([, a], [, b]) => b.score - a.score || Number(b.used > 0) - Number(a.used > 0) || a.first - b.first)
      .slice(0, pools[name].take)
      .forEach(([k]) => keep.add(k));
  }
  return items.map((_, i) => keep.has(unitOf(i)));
}

export function totalOf(scores: number[][], answers: string[][]) {
  const c = counted(scores, answers);
  return sum(scores.map((s, i) => (c[i] ? sum(s) : 0)));
}

export const percent = (total: number) => Math.round((total / TOTAL) * 1000) / 10;

export type Result = { name: string; answers: string[][]; scores: number[][]; total: number };
export type Key = { answer: string; solution: string; criteria: string[]; weights: number[] };
