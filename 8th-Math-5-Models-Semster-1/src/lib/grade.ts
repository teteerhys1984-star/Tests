import { RULES } from "../data";
import type { Answers } from "../data";
import type { ExamData } from "../data/types";
import { plain } from "./tx";
import { MCQ_LETTERS } from "../data";

/** Evaluate simple LaTeX / plain numeric answers ("-3/4", "\frac{4}{9}", "10^{3}"). */
export function numVal(raw: string): number | null {
  let s = raw
    .replace(/\$/g, "")
    .replace(/\\left|\\right|\\,|\\;|\\!/g, "")
    .replace(/\\dfrac|\\tfrac/g, "\\frac")
    .replace(/[−–]/g, "-")
    .replace(/[×·]/g, "*")
    .replace(/÷/g, "/")
    .replace(/\\times|\\cdot/g, "*")
    .replace(/\\div/g, "/")
    .replace(/\s+/g, "");
  if (!s) return null;
  for (let i = 0; i < 8 && s.includes("\\frac"); i++) {
    s = s.replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g, "(($1)/($2))");
  }
  s = s.replace(/\^\{([^{}]*)\}/g, "**($1)").replace(/\^(-?\d+)/g, "**($1)").replace(/[{}]/g, "(").replace(/\)\)\)/g, ")))");
  if (!/^[0-9+\-*/().]+$/.test(s)) return null;
  try {
    // eslint-disable-next-line no-new-func
    const v = Function(`"use strict";return (${s});`)();
    return typeof v === "number" && isFinite(v) ? v : null;
  } catch {
    return null;
  }
}

export interface GradeResult {
  mcqCorrect: boolean[];
  mcqCount: number; // correct among picked (max 5)
  mcqScore: number;
  fillAuto: (boolean | null)[]; // null = manual
  fillAutoCorrect: number;
  fillManual: number;
  answered: { mcq: number; fill: number; ex: number; pb: number };
}

export const hasText = (s: string) => s.trim().length > 0;

export function grade(e: ExamData, a: Answers): GradeResult {
  const mcqCorrect = e.mcq.map((q, i) => a.mcq[i] === q.a);
  const mcqCount = Math.min(mcqCorrect.filter(Boolean).length, RULES.mcq.pick);
  const fillAuto = e.fill.map((f, i) => {
    const model = numVal(f.a);
    if (model === null) return null;
    const v = numVal(a.fill[i] ?? "");
    return v !== null && Math.abs(v - model) < 1e-9;
  });
  const fillAutoCorrect = fillAuto.filter((x) => x === true).length;
  const fillManual = fillAuto.filter((x, i) => x === null && hasText(a.fill[i] ?? "")).length;
  return {
    mcqCorrect,
    mcqCount,
    mcqScore: mcqCount * RULES.mcq.each,
    fillAuto,
    fillAutoCorrect,
    fillManual,
    answered: {
      mcq: a.mcq.filter((x) => x !== null).length,
      fill: a.fill.filter(hasText).length,
      ex: a.ex.filter((p) => p.some(hasText)).length,
      pb: a.pb.filter((p) => p.some(hasText)).length,
    },
  };
}

export function report(id: string, name: string, e: ExamData, a: Answers, g: GradeResult): string {
  const L: string[] = [];
  L.push("منصة اختبارات الرياضيات — الصف الثامن");
  L.push(`النموذج: ${id}`);
  L.push(`الطالب: ${name || "—"}`);
  L.push(`التاريخ: ${new Date().toLocaleString("ar-SY")}`);
  L.push("");
  L.push(`السؤال الأول (اختيار من متعدد): ${g.mcqCount} من ${RULES.mcq.pick} صحيحة → ${g.mcqScore} / ${RULES.mcq.total}`);
  e.mcq.forEach((q, i) => {
    const s = a.mcq[i];
    L.push(`  ${i + 1}) إجابتك: ${s === null ? "—" : MCQ_LETTERS[s]} | ${g.mcqCorrect[i] ? "صحيحة" : "غير صحيحة"}`);
    void q;
  });
  L.push("");
  L.push("السؤال الثاني (إكمال الفراغات):");
  e.fill.forEach((f, i) => L.push(`  ${i + 1}) ${plain(f.q)}  ←  ${a.fill[i] || "—"}`));
  L.push("");
  L.push("التمارين:");
  e.ex.forEach((x, i) => x.parts.forEach((p, j) => L.push(`  تمرين ${i + 1} - ${j + 1}) ${plain(p.q)}  ←  ${a.ex[i][j] || "—"}`)));
  L.push("");
  L.push("المسائل:");
  e.pb.forEach((x, i) => x.parts.forEach((p, j) => L.push(`  مسألة ${i + 1} - ${j + 1}) ${plain(p.q)}  ←  ${a.pb[i][j] || "—"}`)));
  L.push("");
  L.push("ملاحظة: الأقسام الكتابية يصحّحها المعلّم، والحلول في «منطقة المعلم».");
  return L.join("\n");
}
