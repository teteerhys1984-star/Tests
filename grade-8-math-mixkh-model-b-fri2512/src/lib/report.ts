/**
 * تحويل LaTeX إلى نص عادي ونصوص مساعدة لتقرير النتيجة وحمولة الإرسال.
 * texToPlain منقول حرفياً من دالة المصدر في src/app/review.tsx.
 */
import { PROOF_FIELDS, SEP, type Part } from "./exam";

export function texToPlain(s: string): string {
  let t = s.replaceAll("@", "");
  for (let n = 0; n < 6; n++)
    t = t
      .replace(/\\[dt]?frac\s*\{([^{}]*)\}\s*\{([^{}]*)\}/g, "($1)/($2)")
      .replace(/\\frac(\d)(\d)/g, "$1/$2")
      .replace(/\\sqrt\s*\{([^{}]*)\}/g, "√($1)")
      .replace(/\\sqrt(\d)/g, "√$1")
      .replace(/\\widehat\s*\{([^{}]*)\}/g, "∠$1")
      .replace(/\\overrightarrow\s*\{([^{}]*)\}/g, "→$1")
      .replace(/\\(?:mathrm|mathcal|text)\s*\{([^{}]*)\}/g, "$1")
      .replace(/\^\{([^{}]*)\}/g, "^($1)");
  return t
    .replace(/\^\(\\circ\)/g, "°")
    .replace(/\^\\circ/g, "°")
    .replace(/\\times/g, "×")
    .replace(/\\div/g, "÷")
    .replace(/\\parallel/g, "∥")
    .replace(/\\perp/g, "⊥")
    .replace(/\\angle/g, "∠")
    .replace(/\\in\b/g, "∈")
    .replace(/\\mapsto/g, "↦")
    .replace(/\\le\b/g, "≤")
    .replace(/\\ge\b/g, "≥")
    .replace(/\\(?:left|right)/g, "")
    .replace(/\\[,;:! ]/g, " ")
    .replace(/\\[a-zA-Z]+/g, "")
    .replace(/[{}]/g, "")
    .replace(/\^\((-?\d+)\)/g, "^$1");
}

export function isAnswered(p: Part, v: string | undefined): boolean {
  return (v ?? "").split(SEP).some((x) => x.trim());
}

export function ansText(p: Part, v: string | undefined): string {
  const val = v ?? "";
  if (!val.trim()) return "— لا توجد إجابة —";
  if (p.kind === "choice" || p.kind === "tf" || p.kind === "select") {
    const o = (p.options ?? [])[Number(val)];
    return o ? texToPlain(o) : "—";
  }
  if (p.kind === "proof")
    return PROOF_FIELDS.map((f, j) => `${f}: ${val.split(SEP)[j] ?? ""}`).join(" | ");
  return val;
}

export function partStatusAr(p: Part, v: string | undefined, score: number): string {
  if (!isAnswered(p, v)) return "لم يُجب";
  if (score === p.marks) return "إجابة صحيحة";
  if (score > 0) return "إجابة صحيحة جزئياً";
  return "إجابة خاطئة";
}

export function gradeLabel(pct: number): string {
  if (pct >= 90) return "ممتاز";
  if (pct >= 80) return "جيد جداً";
  if (pct >= 70) return "جيد";
  if (pct >= 60) return "مقبول";
  return "يحتاج إلى مراجعة";
}

export const sum = (a: number[]) => a.reduce((s, x) => s + x, 0);
