// محرك التصحيح: تطبيع الإجابة النصية واستخراج القيم العددية ومطابقة معايير التصحيح
// ملاحظة: التصحيح الآلي تقريبي لإجابات الحل الكتابي، ويمكن للمعلم تعديل العلامة من Teacher Area.

const AR_DIGITS = "٠١٢٣٤٥٦٧٨٩";
const SUP: Record<string, string> = {
  "⁰": "0", "¹": "1", "²": "2", "³": "3", "⁴": "4", "⁵": "5", "⁶": "6", "⁷": "7", "⁸": "8", "⁹": "9", "⁻": "-", "⁺": "+",
};
const SUB: Record<string, string> = {
  "₀": "0", "₁": "1", "₂": "2", "₃": "3", "₄": "4", "₅": "5", "₆": "6", "₇": "7", "₈": "8", "₉": "9", "₋": "-", "₊": "+",
};

/** تطبيع الأرقام والرموز مع الإبقاء على حالة الأحرف (للوحدات) */
export function normRaw(input: string): string {
  let s = input || "";
  s = s.replace(/[٠-٩]/g, (d) => String(AR_DIGITS.indexOf(d)));
  s = s.replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0));
  s = s.replace(/٫/g, ".").replace(/٬/g, "");
  s = s.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺]+/g, (m) => "^" + [...m].map((ch) => SUP[ch]).join(""));
  s = s.replace(/[₀₁₂₃₄₅₆₇₈₉₋₊]/g, (ch) => SUB[ch]);
  s = s.replace(/[−–—‒]/g, "-");
  s = s.replace(/\^\{?\(?(-?\+?\d+)\)?\}?/g, "^$1");
  return s;
}

function mathNorm(input: string): string {
  let s = normRaw(input);
  s = s.replace(/\r/g, "");
  s = s.replace(/√/g, "sqrt");
  s = s.replace(/[µμ]/g, "u").replace(/[′’‘`]/g, "'");
  s = s.replace(/[×·⋅∙*]/g, "*").replace(/÷/g, "/");
  s = s.replace(/(\d)\s*[xX]\s*(?=\d)/g, "$1*");
  s = s.replace(/≈|＝|≃/g, "=").replace(/→|⇒|⟹|⟶|⇐/g, "=");
  s = s.replace(/≠/g, "!=");
  s = s.replace(/\n/g, ";");
  s = s.replace(/\s+/g, "");
  s = s.toLowerCase();
  s = s.replace(/sqrt(\d+(?:\.\d+)?)/g, "sqrt($1)");
  // ترميز الكتابة العلمية  a×10^b  إلى رقم واحد
  s = s.replace(/(\d+(?:\.\d+)?)\*10\^(-?\d+)/g, "($1e$2)");
  s = s.replace(/(^|[^\d.e])10\^(-?\d+)/g, "$1(1e$2)");
  return s;
}

const AR_MAP: Record<string, string> = {
  أ: "ا", إ: "ا", آ: "ا", ٱ: "ا", ى: "ي", ة: "ه", ؤ: "و", ئ: "ي",
};
function arLetters(s: string): string {
  return s
    .replace(/[\u064B-\u065F\u0670\u0640]/g, "")
    .replace(/[أإآٱىةؤئ]/g, (ch) => AR_MAP[ch] || ch);
}

function arNorm(input: string): string {
  let s = arLetters(normRaw(input)).toLowerCase();
  s = s.replace(/[:؛،,.;!?؟()[\]{}"'“”\-–—_/\\=+*×÷^<>→⇒\n\r\t|]/g, " ");
  s = s.replace(/\s+/g, " ").trim();
  return s;
}

export interface Line {
  segs: string[];
  vals: (number | null)[];
}

function evalSeg(seg: string): number | null {
  let s = seg.replace(/(\d)e(-?\d)/g, "$1E$2").replace(/sqrt/g, "§");
  s = s.replace(/[a-z]+\d*'?\^-?\d+/g, "");
  s = s.replace(/[a-z]/g, "");
  s = s.replace(/'/g, "");
  if (!/\d/.test(s)) return null;
  if (!/^[\dE+\-*/().§^!]*$/.test(s)) return null;
  s = s.replace(/\)\(/g, ")*(").replace(/(\d)\(/g, "$1*(").replace(/\)(\d)/g, ")*$1");
  s = s.replace(/§\(/g, "Math.sqrt(").replace(/\^/g, "**");
  if (s.includes("§")) return null;
  try {
    const v = Function(`"use strict"; return (${s});`)();
    return typeof v === "number" && isFinite(v) ? v : null;
  } catch {
    return null;
  }
}

export type UnitKey = "N" | "cm" | "m" | "C" | "uC";

export interface Ctx {
  empty: boolean;
  raw: string;
  /** هل تظهر القيمة (بالقيمة المطلقة) في أي موضع من الحل */
  V: (v: number, tol?: number) => boolean;
  /** هل تظهر القيمة كنتيجة محسوبة (بعد = أو ناتج عملية) */
  R: (v: number, tol?: number) => boolean;
  /** إسناد: المتغير = ... = القيمة */
  asg: (varRe: string, v: number, tol?: number) => boolean;
  /** اختبار على النص الرياضي المطبّع (بلا فراغات، أحرف صغيرة) */
  T: (re: RegExp) => boolean;
  /** اختبار على النص العربي بعد حذف الفراغات (يُطبَّع النمط تلقائياً) */
  A: (pattern: string) => boolean;
  /** اختبار على النص العربي ككلمات */
  W: (pattern: string) => boolean;
  /** وجود وحدة بعد رقم */
  U: (unit: UnitKey) => boolean;
  /** قيمة بوحدتها (أي من البدائل): 1 كاملة، 0.75 بلا وحدة، 0 غير موجودة */
  VU: (alts: { v: number; u: UnitKey | "" }[], tol?: number) => number;
}

const rel = (a: number, b: number, tol: number) => {
  if (b === 0) return Math.abs(a) < 1e-12;
  return Math.abs(Math.abs(a) - Math.abs(b)) <= tol * Math.abs(b);
};

export function makeCtx(input: string): Ctx {
  const raw = normRaw(input);
  const t = mathNorm(input);
  const s = arNorm(input);
  const ns = s.replace(/ /g, "");
  const lines: Line[] = t
    .split(";")
    .filter(Boolean)
    .map((ln) => {
      const parts = ln.replace(/!=/g, "≠").split("=");
      return { segs: parts, vals: parts.map((p) => evalSeg(p)) };
    });

  const literals: number[] = [];
  const computed: number[] = [];
  for (const ln of lines) {
    ln.segs.forEach((seg, i) => {
      const cleaned = seg.replace(/(\d)e(-?\d)/g, "$1E$2").replace(/[a-z]+\d*'?\^-?\d+/g, "").replace(/[a-z]/g, "").replace(/'/g, "");
      const lits = cleaned.match(/\d+(?:\.\d+)?(?:E-?\d+)?/g) || [];
      for (const l of lits) literals.push(parseFloat(l));
      const v = ln.vals[i];
      if (v !== null) {
        literals.push(v);
        const hasOp = /[+*/^]|sqrt|\d-/.test(seg);
        if (i > 0 || hasOp) computed.push(v);
      }
    });
  }

  const normPat = (p: string) => arLetters(p).replace(/ /g, "").toLowerCase();
  const unitRes: Record<UnitKey, RegExp> = {
    N: /[\d)]\s*(N|نيوتن)(?![A-Za-z])/,
    cm: /[\d)]\s*(cm|سم)(?![A-Za-z])/i,
    m: /[\d)]\s*(m|متر)(?![A-Za-z])/,
    C: /[\d)]\s*(C|كولوم)(?![A-Za-z])/,
    uC: /[\d)]\s*(u|µ|μ)\s*C(?![A-Za-z])/i,
  };

  const ctx: Ctx = {
    empty: input.trim().length === 0,
    raw,
    V: (v, tol = 0.006) => literals.some((x) => rel(x, v, tol)),
    R: (v, tol = 0.006) => computed.some((x) => rel(x, v, tol)),
    asg: (varRe, v, tol = 0.006) => {
      const re = new RegExp(`^(${varRe})$`);
      return lines.some((ln) =>
        ln.segs.some((seg, i) => re.test(seg) && ln.vals.slice(i + 1).some((x) => x !== null && rel(x, v, tol)))
      );
    },
    T: (re) => re.test(t),
    A: (p) => new RegExp(normPat(p)).test(ns),
    W: (p) => new RegExp(`(^| )(${arLetters(p).toLowerCase()})( |$)`).test(s),
    U: (u) => unitRes[u].test(raw),
    VU: (alts, tol = 0.006) => {
      let best = 0;
      for (const a of alts) {
        if (!ctx.V(a.v, tol)) continue;
        if (a.u === "" || unitRes[a.u].test(raw)) best = Math.max(best, 1);
        else best = Math.max(best, 0.75);
      }
      return best;
    },
  };
  return ctx;
}

export interface RubricItem {
  label: string;
  marks: number;
  kind?: "method" | "final";
  test: (c: Ctx) => number | boolean;
}

export interface ItemResult {
  label: string;
  marks: number;
  earned: number;
}

export interface GradeOut {
  earned: number;
  possible: number;
  items: ItemResult[];
  answered: boolean;
}

const round2 = (x: number) => Math.round(x * 100) / 100;

export function gradeRubric(answer: string, rubric: RubricItem[], marks: number): GradeOut {
  const c = makeCtx(answer);
  if (c.empty) {
    return { earned: 0, possible: marks, answered: false, items: rubric.map((r) => ({ label: r.label, marks: r.marks, earned: 0 })) };
  }
  const raws = rubric.map((r) => {
    let v: number | boolean = false;
    try {
      v = r.test(c);
    } catch {
      v = false;
    }
    return typeof v === "boolean" ? (v ? 1 : 0) : Math.max(0, Math.min(1, v));
  });
  const hasMethod = rubric.some((r) => r.kind === "method");
  const methodEarned = rubric.some((r, i) => r.kind === "method" && raws[i] > 0);
  const items = rubric.map((r, i) => {
    let f = raws[i];
    if (r.kind === "final" && hasMethod && !methodEarned) f *= 0.4;
    return { label: r.label, marks: r.marks, earned: round2(r.marks * f) };
  });
  const earned = Math.min(marks, round2(items.reduce((a, b) => a + b.earned, 0)));
  return { earned, possible: marks, items, answered: true };
}
