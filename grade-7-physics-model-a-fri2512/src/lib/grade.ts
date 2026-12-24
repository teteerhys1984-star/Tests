/**
 * محرّك التصحيح المنقول من `7th-Physics-Model-A-FRI-2512/src/lib/grading.ts`
 * مع عرض النتائج في جداول المراحل الخاصة بتصميم اختبار الصف الثامن.
 * لا يغيّر أياً من قواعد القبول أو توزيع العلامات في مفتاح الإجابات الأصلي.
 */
import type { Branch, CalcKey, NumTarget } from "../exam";
import { abc, labels, nums } from "../math";

export const OPT_LETTERS = ["أ", "ب", "ج", "د", "هـ"];
export const ROW_LABELS = ["القانون", "التعويض", "الحساب", "النتيجة"];
export const SCRATCH = 8;

/* ───────── normalisation helpers (as in source) ───────── */
export function latinDigits(s: string): string {
  return s
    .replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)))
    .replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)))
    .replace(/٫/g, ".")
    .replace(/،/g, ",");
}

function normLaw(s: string): string {
  return latinDigits(s)
    .toLowerCase()
    .replace(/[₁₂₃₄]/g, (c) => String("₁₂₃₄".indexOf(c) + 1))
    .replace(/[′’ʹ`]/g, "'")
    .replace(/[−–—]/g, "-")
    .replace(/÷/g, "/")
    .replace(/[×·*⋅∙]/g, "")
    .replace(/avg|_|δ|∆|\s|[()[\]]/g, "")
    .replace(/(?<=[a-z0-9'])\.(?=[a-z])/g, "");
}

function matchLaw(text: string, accepted: string[]): boolean {
  const t = normLaw(text);
  if (!t) return false;
  return accepted.some((a) => t === a || t.startsWith(a + "="));
}

function numbersIn(s: string): number[] {
  return (latinDigits(s).match(/\d+(?:\.\d+)?/g) || []).map(Number);
}

function matchSub(text: string, sets: number[][]): boolean {
  const t = latinDigits(text);
  if (!/[+\-−×÷/*=]/.test(t)) return false;
  const n = numbersIn(t);
  return sets.some((set) => set.every((x) => n.some((y) => Math.abs(x - y) < 1e-9)));
}

/** tiny safe arithmetic evaluator: + - * / ( ) and decimals */
function evalExpr(src: string): number {
  const s = src.replace(/×/g, "*").replace(/÷/g, "/").replace(/−/g, "-").replace(/\s+/g, "");
  if (!/^[0-9+\-*/().]+$/.test(s)) return NaN;
  let i = 0;
  const peek = () => s[i];
  const num = (): number => {
    if (peek() === "(") { i++; const v = add(); if (peek() === ")") i++; else return NaN; return v; }
    if (peek() === "-") { i++; return -num(); }
    const m = /^\d*\.?\d+/.exec(s.slice(i));
    if (!m) return NaN;
    i += m[0].length;
    return parseFloat(m[0]);
  };
  const mul = (): number => { let v = num(); while (peek() === "*" || peek() === "/") { const o = s[i++]; const r = num(); v = o === "*" ? v * r : v / r; } return v; };
  const add = (): number => { let v = mul(); while (peek() === "+" || peek() === "-") { const o = s[i++]; const r = mul(); v = o === "+" ? v + r : v - r; } return v; };
  const v = add();
  return i === s.length ? v : NaN;
}

function canonUnits(s: string): string {
  return latinDigits(s)
    .toLowerCase()
    .replace(/km\s*[.·⋅]?\s*h\s*(\^?\(?-1\)?|⁻¹)/g, "km/h")
    .replace(/m\s*[.·⋅]?\s*s\s*(\^?\(?-1\)?|⁻¹)/g, "m/s")
    .replace(/n\s*[.·⋅]?\s*kg\s*(\^?\(?-1\)?|⁻¹)/g, "n/kg");
}

function parseResult(text: string): { value: number; unit: string } | null {
  const t = canonUnits(text).replace(/[.،,\s]+$/g, "");
  const segs = t.split("=");
  const seg = (segs[segs.length - 1] || "").trim();
  const m = /^([0-9+\-*/×÷−().\s]+?)\s*([a-z/]*)$/.exec(seg);
  if (!m) return null;
  const value = evalExpr(m[1]);
  if (Number.isNaN(value)) return null;
  return { value, unit: m[2] };
}

const r2 = (x: number) => Math.round(x * 100) / 100;
export const fmt = (x: number) => String(r2(x));

/* ───────── map source branch answer ↔ 8th-style string[] work ───────── */
export const isAnswered = (b: Branch, w: string[] = []): boolean => {
  switch (b.type) {
    case "mcq":
    case "tf": return !!w[0]?.trim();
    case "blanks":
    case "select": return (b.type === "blanks" ? b.blanks! : b.items!).some((_, i) => !!w[i]?.trim());
    case "calc": return [0, 1, 3, 4].some((i) => !!w[i]?.trim());
    case "draw": return [0, 1, 3, 4, 5, 6].some((i) => !!w[i]?.trim());
  }
};

function calcResult(key: CalcKey, w: string[]) {
  const subText = w[1]?.trim() ? w[1] : w[2] || "";
  const joined = [w[3]?.trim(), w[4]?.trim()].filter(Boolean).join(" ");
  const resText = joined || w[2] || "";
  const lawOk = matchLaw(w[0] || "", key.law);
  const subOk = matchSub(subText, key.sub);
  const parsed = parseResult(resText);
  let valueOk = false, unitOk = false;
  if (parsed) {
    for (const tg of key.res as NumTarget[]) {
      const tol = tg.tol ?? 1e-6 + 0.0005 * Math.abs(tg.value);
      if (Math.abs(parsed.value - tg.value) <= tol) {
        valueOk = true;
        if (tg.unit.includes(parsed.unit)) unitOk = true;
      }
    }
  }
  return { lawOk, subOk, valueOk, unitOk };
}

function resultModel(key: CalcKey): [string, string] {
  const t = key.res[0];
  return [fmt(t.value), t.unit.join(" / ")];
}

/* ───────── public API matching the 8th report/workspace shape ───────── */
/** أقصى درجة لكل صفّ في جدول المراحل (مجموعها = درجة الفرع). */
export function weights(b: Branch): number[] {
  const k = b.key;
  switch (k.type) {
    case "mcq":
    case "tf": return [b.marks, 0];
    case "blanks": return [...k.correct.map(() => b.marks / k.correct.length), 0];
    case "select": return [...k.correct.map(() => b.marks / k.correct.length), 0];
    case "calc": {
      const c = k.calc;
      return [c.lawM, c.subM, 0, c.resM * 0.75, c.resM * 0.25];
    }
    case "draw": {
      const c = k.calc;
      return [c.lawM, c.subM, 0, c.resM * 0.75, c.resM * 0.25, k.dirM, k.lenM];
    }
  }
}

/** درجات الطالب لكل صفّ في جدول المراحل. */
export function grade(b: Branch, w: string[] = []): number[] {
  const k = b.key;
  switch (k.type) {
    case "mcq": {
      const raw = (w[0] || "").trim().toUpperCase();
      const idx = raw ? abc.indexOf(raw) : -1;
      return [idx >= 0 && k.correct.includes(idx) ? b.marks : 0, 0];
    }
    case "tf": {
      const v = w[0] === "T" ? true : w[0] === "F" ? false : null;
      return [v !== null && v === k.correct ? b.marks : 0, 0];
    }
    case "blanks":
    case "select": {
      return [
        ...k.correct.map((acc, i) => {
          const v = w[i];
          return v !== undefined && v !== "" && acc.includes(Number(v)) ? b.marks / k.correct.length : 0;
        }),
        0,
      ];
    }
    case "calc": {
      const c = k.calc;
      const { lawOk, subOk, valueOk, unitOk } = calcResult(c, w);
      return [
        lawOk ? c.lawM : 0,
        subOk ? c.subM : 0,
        0,
        valueOk ? c.resM * 0.75 : 0,
        valueOk && unitOk ? c.resM * 0.25 : 0,
      ];
    }
    case "draw": {
      const c = k.calc;
      const { lawOk, subOk, valueOk, unitOk } = calcResult(c, w);
      return [
        lawOk ? c.lawM : 0,
        subOk ? c.subM : 0,
        0,
        valueOk ? c.resM * 0.75 : 0,
        valueOk && unitOk ? c.resM * 0.25 : 0,
        w[5] === k.dirCorrect ? k.dirM : 0,
        w[6] && Number(w[6]) === k.lenCorrect ? k.lenM : 0,
      ];
    }
  }
}

/** صفوف جدول المراحل: [المرحلة، إجابة الطالب، الإجابة النموذجية] */
export function rows(b: Branch, w: string[] = []): string[][] {
  const k = b.key;
  const scratch = ["مساحة العمل", w[SCRATCH]?.trim() || "—", "—"];
  switch (k.type) {
    case "mcq": {
      const raw = (w[0] || "").trim().toUpperCase();
      const idx = raw ? abc.indexOf(raw) : -1;
      return [
        ["الاختيار", idx >= 0 ? `${abc[idx]}: ${b.options![idx]}` : w[0] || "—", `${abc[k.correct[0]]}: ${b.options![k.correct[0]]}`],
        scratch,
      ];
    }
    case "tf":
      return [["الإجابة", w[0] === "T" ? "صح" : w[0] === "F" ? "خطأ" : w[0] || "—", k.correct ? "صح" : "خطأ"], scratch];
    case "blanks": {
      const out = k.correct.map((acc, i) => {
        const v = w[i];
        const student = v !== undefined && v !== "" && b.blanks![i][Number(v)] !== undefined ? b.blanks![i][Number(v)] : "—";
        const model = acc.map((c) => b.blanks![i][c]).join(" / ");
        return [`الفراغ ${i + 1}`, student, model];
      });
      return [...out, scratch];
    }
    case "select": {
      const out = k.correct.map((acc, i) => {
        const opts = b.items![i].options ?? b.options!;
        const v = w[i];
        const student = v !== undefined && v !== "" && opts[Number(v)] !== undefined ? opts[Number(v)] : "—";
        const model = acc.map((c) => opts[c]).join(" / ");
        return [`البند ${i + 1}`, student, model];
      });
      return [...out, scratch];
    }
    case "calc": {
      const [val, unit] = resultModel(k.calc);
      return [
        [labels[0], w[0] || "—", k.calc.steps[0] || k.calc.law[0]],
        [labels[1], w[1] || "—", k.calc.steps[1] || k.calc.sub[0].join(" ، ")],
        [labels[2], w[2] || "—", k.calc.steps[2] || "—"],
        [labels[3], w[3] || "—", val],
        [labels[4], w[4] || "—", unit],
      ];
    }
    case "draw": {
      const [val, unit] = resultModel(k.calc);
      const d = b.draw!;
      return [
        [labels[0], w[0] || "—", k.calc.steps[0] || k.calc.law[0]],
        [labels[1], w[1] || "—", k.calc.steps[1] || k.calc.sub[0].join(" ، ")],
        [labels[2], w[2] || "—", k.calc.steps[2] || "—"],
        [labels[3], w[3] || "—", val],
        [labels[4], w[4] || "—", unit],
        ["جهة السهم", w[5] === "pos" ? d.posLabel : w[5] === "neg" ? d.negLabel : "—", k.dirCorrect === "pos" ? d.posLabel : d.negLabel],
        ["طول السهم", w[6] ? `${w[6]} cm` : "—", `${k.lenCorrect} cm`],
      ];
    }
  }
}

/** الحالة: 2 = دون إجابة، 0 = صحيح، 1 = جزئي أو خاطئ */
export function statusOf(b: Branch, w: string[] = [], score: number): number {
  return !isAnswered(b, w) ? 2 : Math.abs(score - b.marks) < 1e-9 ? 0 : 1;
}

export { nums };
