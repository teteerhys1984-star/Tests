/* =====================================================================
   بيانات الكيمياء — منقولة من ملفات المستودع المرجعي:
   src/data/curriculum/chemistryLesson1.ts / chemistryLesson2.ts / chemistryLesson3.ts
   labs/chem-u1-l3/src/lib/chem.ts (جدولا التكافؤات ص20 والجذور ص21)
   النطاق: الوحدة الأولى — الدروس 1–3 فقط (ص3–23)
   ===================================================================== */

export interface Elem {
  sym: string
  ar: string
  z: number
  a: number // العدد الكتلي للنظير الشائع كما في الدرس
  shells: number[] // التوزيع الإلكتروني لذرة العنصر المتعادلة
  metal: boolean
  valence: number // التكافؤ الأيوني كما في جدول ص20 (للافلزات: مقدار الشحنة السالبة)
}

/** العناصر المستخدمة في الاختبار — كلها من جدولي الدرس وقوائمه */
export const ELEMENTS: Record<string, Elem> = {
  H: { sym: 'H', ar: 'الهيدروجين', z: 1, a: 1, shells: [1], metal: false, valence: 1 },
  C: { sym: 'C', ar: 'الكربون', z: 6, a: 12, shells: [2, 4], metal: false, valence: 4 },
  N: { sym: 'N', ar: 'النتروجين', z: 7, a: 14, shells: [2, 5], metal: false, valence: 3 },
  O: { sym: 'O', ar: 'الأكسجين', z: 8, a: 16, shells: [2, 6], metal: false, valence: 2 },
  F: { sym: 'F', ar: 'الفلور', z: 9, a: 19, shells: [2, 7], metal: false, valence: 1 },
  Na: { sym: 'Na', ar: 'الصوديوم', z: 11, a: 23, shells: [2, 8, 1], metal: true, valence: 1 },
  Mg: { sym: 'Mg', ar: 'المغنزيوم', z: 12, a: 24, shells: [2, 8, 2], metal: true, valence: 2 },
  Al: { sym: 'Al', ar: 'الألمنيوم', z: 13, a: 27, shells: [2, 8, 3], metal: true, valence: 3 },
  S: { sym: 'S', ar: 'الكبريت', z: 16, a: 32, shells: [2, 8, 6], metal: false, valence: 2 },
  Cl: { sym: 'Cl', ar: 'الكلور', z: 17, a: 35, shells: [2, 8, 7], metal: false, valence: 1 },
  K: { sym: 'K', ar: 'البوتاسيوم', z: 19, a: 39, shells: [2, 8, 8, 1], metal: true, valence: 1 },
  Ca: { sym: 'Ca', ar: 'الكالسيوم', z: 20, a: 40, shells: [2, 8, 8, 2], metal: true, valence: 2 },
  Fe: { sym: 'Fe', ar: 'الحديد', z: 26, a: 56, shells: [2, 8, 14, 2], metal: true, valence: 3 },
  Zn: { sym: 'Zn', ar: 'الزنك', z: 30, a: 65, shells: [2, 8, 18, 2], metal: true, valence: 2 },
  Br: { sym: 'Br', ar: 'البروم', z: 35, a: 80, shells: [2, 8, 18, 7], metal: false, valence: 1 },
  Ag: { sym: 'Ag', ar: 'الفضة', z: 47, a: 108, shells: [2, 8, 18, 18, 1], metal: true, valence: 1 },
}

/** جدول تكافؤات العناصر — ص20 (16 بنداً كما في المصدر) */
export const VALENCE_TABLE = [
  { sym: 'Na', ar: 'الصوديوم', v: 1, sign: 1 },
  { sym: 'Ca', ar: 'الكالسيوم', v: 2, sign: 1 },
  { sym: 'H', ar: 'الهيدروجين', v: 1, sign: 1 },
  { sym: 'O', ar: 'الأكسجين', v: 2, sign: -1 },
  { sym: 'Br', ar: 'البروم', v: 1, sign: -1 },
  { sym: 'Zn', ar: 'الزنك', v: 2, sign: 1 },
  { sym: 'K', ar: 'البوتاسيوم', v: 1, sign: 1 },
  { sym: 'Al', ar: 'الألمنيوم', v: 3, sign: 1 },
  { sym: 'Cl', ar: 'الكلور', v: 1, sign: -1 },
  { sym: 'Fe', ar: 'الحديد', v: 3, sign: 1, roman: 'III' },
  { sym: 'Ag', ar: 'الفضة', v: 1, sign: 1 },
  { sym: 'Fe', ar: 'الحديد', v: 2, sign: 1, roman: 'II' },
  { sym: 'S', ar: 'الكبريت', v: 2, sign: -1 },
  { sym: 'Cu', ar: 'النحاس', v: 2, sign: 1, roman: 'II' },
  { sym: 'Mg', ar: 'المغنزيوم', v: 2, sign: 1 },
  { sym: 'Cu', ar: 'النحاس', v: 1, sign: 1, roman: 'I' },
] as const

/** جدول الجذور الكيميائية الثمانية — ص21 كما في المصدر */
export const RADICALS = [
  { id: 'NO3', tex: '\\mathrm{NO_3}^{-}', plain: 'NO3', charge: -1, v: 1, ar: 'النترات' },
  { id: 'SO4', tex: '\\mathrm{SO_4}^{2-}', plain: 'SO4', charge: -2, v: 2, ar: 'الكبريتات' },
  { id: 'CO3', tex: '\\mathrm{CO_3}^{2-}', plain: 'CO3', charge: -2, v: 2, ar: 'الكربونات' },
  { id: 'PO4', tex: '\\mathrm{PO_4}^{3-}', plain: 'PO4', charge: -3, v: 3, ar: 'الفوسفات' },
  { id: 'HCOO', tex: '\\mathrm{HCOO}^{-}', plain: 'HCOO', charge: -1, v: 1, ar: 'الفورمات' },
  { id: 'CH3COO', tex: '\\mathrm{CH_3COO}^{-}', plain: 'CH3COO', charge: -1, v: 1, ar: 'الخلّات' },
  { id: 'OH', tex: '\\mathrm{OH}^{-}', plain: 'OH', charge: -1, v: 1, ar: 'الهيدروكسيل' },
  { id: 'NH4', tex: '\\mathrm{NH_4}^{+}', plain: 'NH4', charge: 1, v: 1, ar: 'الأمونيوم' },
] as const

/* ---------------- محلّل الصيغ والتحقق من التعادل ---------------- */

/** يفك صيغة كيميائية إلى أعداد ذرات (يدعم الأقواس) — من منطق المصدر */
export function parseFormula(f: string): Record<string, number> {
  let i = 0
  const readNum = () => {
    let s = ''
    while (i < f.length && /\d/.test(f[i])) s += f[i++]
    return s ? parseInt(s, 10) : 1
  }
  const group = (): Record<string, number> => {
    const counts: Record<string, number> = {}
    while (i < f.length) {
      const ch = f[i]
      if (ch === '(') {
        i++
        const inner = group()
        const n = readNum()
        for (const k in inner) counts[k] = (counts[k] || 0) + inner[k] * n
      } else if (ch === ')') {
        i++
        return counts
      } else if (/[A-Z]/.test(ch)) {
        let sym = ch
        i++
        while (i < f.length && /[a-z]/.test(f[i])) sym += f[i++]
        counts[sym] = (counts[sym] || 0) + readNum()
      } else i++
    }
    return counts
  }
  return group()
}

/** شحنة مكوّن أيوني من جداول الدرس (عنصر أو جذر) */
export function componentCharge(sym: string): number {
  const r = RADICALS.find((x) => x.plain === sym)
  if (r) return r.charge
  const e = ELEMENTS[sym]
  if (!e) throw new Error('مكوّن غير موجود في جداول الدرس: ' + sym)
  return e.metal ? e.valence : -e.valence
}

/** التحقق من التعادل الكهربائي لصيغة أيونية: مجموع (شحنة × عدد) = 0 */
export function chargeSum(parts: { sym: string; count: number }[]): number {
  return parts.reduce((s, p) => s + componentCharge(p.sym) * p.count, 0)
}

/** أبسط نسبة تحقق التعادل (التبادل المتقاطع ثم التبسيط) */
export function simplestRatio(v1: number, v2: number): [number, number] {
  const g = (a: number, b: number): number => (b === 0 ? a : g(b, a % b))
  const d = g(v1, v2)
  return [v2 / d, v1 / d]
}

/* ---------------- تحقق برمجي من بيانات الرسومات ---------------- */

export interface DiagramIssue {
  where: string
  problem: string
}

/** يفحص نموذج ذرة: مجموع الإلكترونات، سعة السويات 2n²، الشحنة */
export function validateAtom(
  where: string,
  protons: number,
  shells: number[],
  expectedCharge = 0,
): DiagramIssue[] {
  const issues: DiagramIssue[] = []
  const electrons = shells.reduce((a, b) => a + b, 0)
  if (protons - electrons !== expectedCharge)
    issues.push({ where, problem: `الشحنة ${protons - electrons} لا تطابق المتوقع ${expectedCharge}` })
  shells.forEach((n, i) => {
    if (n <= 0) issues.push({ where, problem: `سوية فارغة ${i + 1}` })
    if (n > 2 * (i + 1) ** 2) issues.push({ where, problem: `السوية ${i + 1} تتجاوز 2n²` })
  })
  if (shells.length && shells[shells.length - 1] > 8)
    issues.push({ where, problem: 'سوية السطح تتجاوز 8 (خارج نموذج الدرس)' })
  return issues
}

/** يفحص تمثيل لويس: كل ذرة تساهم بإلكترون لكل زوج مشترك + إلكترونَي كل زوج حر */
export function validateLewis(
  where: string,
  valenceLeft: number,
  valenceRight: number,
  sharedPairs: number,
  loneLeft: number,
  loneRight: number,
): DiagramIssue[] {
  const issues: DiagramIssue[] = []
  if (sharedPairs + 2 * loneLeft !== valenceLeft)
    issues.push({ where, problem: `إلكترونات تكافؤ اليسار ${valenceLeft} لا تطابق الرسم` })
  if (sharedPairs + 2 * loneRight !== valenceRight)
    issues.push({ where, problem: `إلكترونات تكافؤ اليمين ${valenceRight} لا تطابق الرسم` })
  const surfaceL = 2 * sharedPairs + 2 * loneLeft
  const surfaceR = 2 * sharedPairs + 2 * loneRight
  const targetL = valenceLeft === 1 && loneLeft === 0 && sharedPairs === 1 ? 2 : 8
  if (surfaceL !== targetL && surfaceL !== 2)
    issues.push({ where, problem: `سطح اليسار بعد الارتباط ${surfaceL} ليس 8 أو 2` })
  if (surfaceR !== 8 && surfaceR !== 2)
    issues.push({ where, problem: `سطح اليمين بعد الارتباط ${surfaceR} ليس 8 أو 2` })
  return issues
}
