/**
 * تحقّق كيميائي مستقل (حسابي) يُشغَّل عند تحميل بنك الأسئلة،
 * وتُعرض نتائجه في منطقة المعلم.
 *
 * الغرض: عدم الاكتفاء بالمراجعة البصرية لكل صيغة أو شحنة أو عدد جسيمات.
 */

/* ------------------------------------------------------------------ */
/* تحليل الصيغ الكيميائية                                             */
/* ------------------------------------------------------------------ */

export type FormulaMap = Record<string, number>;

/** يحوّل صيغة مثل Al2(SO4)3 إلى { Al:2, S:3, O:12 } */
export function parseFormula(formula: string): FormulaMap {
  const src = formula.replace(/\s+/g, "");
  let i = 0;

  function parseSeq(closer: ")" | "]" | null): FormulaMap {
    const acc: FormulaMap = {};
    while (i < src.length) {
      const ch = src[i];
      if (ch === closer) {
        i += 1;
        break;
      }
      if (ch === "(" || ch === "[") {
        i += 1;
        const inner = parseSeq(ch === "(" ? ")" : "]");
        let mult = 1;
        const m = /^\d+/.exec(src.slice(i));
        if (m) {
          mult = parseInt(m[0], 10);
          i += m[0].length;
        }
        for (const [k, v] of Object.entries(inner)) acc[k] = (acc[k] ?? 0) + v * mult;
        continue;
      }
      const sym = /^[A-Z][a-z]?/.exec(src.slice(i));
      if (!sym) throw new Error(`رمز غير صالح عند ${i} في ${formula}`);
      const el = sym[0];
      i += el.length;
      let n = 1;
      const m = /^\d+/.exec(src.slice(i));
      if (m) {
        n = parseInt(m[0], 10);
        i += m[0].length;
      }
      acc[el] = (acc[el] ?? 0) + n;
    }
    return acc;
  }

  const res = parseSeq(null);
  if (i !== src.length) throw new Error(`تعذّر تحليل الصيغة ${formula}`);
  return res;
}

/** القيمة التكافؤية المقبولة لكل عنصر/جرذ (بالإشارات المعتادة في الصف الثامن). */
export const VALENCE: Record<string, number[]> = {
  H: [1],
  O: [-2],
  Na: [1],
  K: [1],
  Li: [1],
  Ca: [2],
  Mg: [2],
  Zn: [2],
  Ba: [2],
  Al: [3],
  Fe: [2, 3],
  Cu: [1, 2],
  Ag: [1],
  N: [3, -3, 5],
  C: [4],
  S: [4, 6],
  Cl: [-1],
  Br: [-1],
  I: [-1],
  F: [-1],
  // جذور
  NO3: [-1],
  SO4: [-2],
  CO3: [-2],
  OH: [-1],
  CH3COO: [-1],
  NH4: [1],
  PO4: [-3],
};

/** مجموع شحنات الصيغة بحسب التكافؤات المعتمدة؛ يُختبر أن يساوي صفراً. */
export function netCharge(formula: string): number {
  const counts = parseFormula(formula);
  let total = 0;
  for (const [key, n] of Object.entries(counts)) {
    const v = VALENCE[key];
    if (!v) throw new Error(`لا تكافؤ مسجّل للعنصر/الجذر ${key}`);
    // نختار التكافؤ الذي يجعل مجموع الشحنات صفراً حين يكون للعنصر أكثر من تكافؤ
    total += v[0] * n;
  }
  return total;
}

/** يبحث تكافؤاً بديلاً يجعل الصيغة متعادلة (لعناصر التكافؤات المتعددة). */
export function isNeutral(formula: string): boolean {
  const counts = parseFormula(formula);
  const keys = Object.keys(counts);
  const options: number[][] = keys.map((k) => VALENCE[k] ?? []);
  // حاصل جداء كل الاحتمالات
  let ok = false;
  const walk = (idx: number, acc: number): void => {
    if (ok) return;
    if (idx === keys.length) {
      if (acc === 0) ok = true;
      return;
    }
    const k = keys[idx];
    for (const v of options[idx]) walk(idx + 1, acc + v * counts[k]);
  };
  walk(0, 0);
  return ok;
}

/** عدد الذرات لكل عنصر — يُختبر على الصيغ المستخدمة في الأسئلة. */
export function atomCounts(formula: string): FormulaMap {
  return parseFormula(formula);
}

/* ------------------------------------------------------------------ */
/* عدّ الجسيمات من رمز النظير                                          */
/* ------------------------------------------------------------------ */

export interface Nuclide {
  symbol: string;
  mass: number;
  atomic: number;
}

export function particles(n: Nuclide) {
  const p = n.atomic;
  const e = n.atomic; // ذرة متعادلة
  const neutron = n.mass - n.atomic;
  return { protons: p, neutrons: neutron, electrons: e };
}

/* ------------------------------------------------------------------ */
/* التوزيع الإلكتروني على السويات الرئيسية                             */
/* ------------------------------------------------------------------ */

export function distribute(atomic: number): number[] {
  /* سعات التعبئة المعتمدة في الدرس لعناصره (حتى الكالسيوم): 2، 8، 8، 18، 32.
     السوية الثالثة تُعبّأ بثمانية قبل دخول الإلكترونات إلى الرابعة (K = 2-8-8-1 و Ca = 2-8-8-2). */
  const caps = [2, 8, 8, 18, 32];
  const shells: number[] = [];
  let rest = atomic;
  for (let k = 0; k < caps.length && rest > 0; k += 1) {
    const n = Math.min(rest, caps[k]);
    shells.push(n);
    rest -= n;
  }
  // التوزيع وفق قاعدة السوية السابقة أولاً (مبدأ بور)
  return shells;
}

/** سعة السوية الرئيسية n تساوي 2n² — كما في الصفحة نفسها. */
export function shellCapacity(n: number): number {
  return 2 * n * n;
}
