import type { AnswerMap, ExamResult, Part } from "../types";
import { EXAM_ID, EXAM_TITLE } from "../config";
import { QUESTION_ORDER, getOrderedQuestions } from "../data/questions";
import { LESSON_BY_ID } from "../data/lessons";
import { gradeExam } from "./math";
import {
  gradeLabel,
  lessonIdsOfPart,
  lessonMarkTotals,
  lessonOverlap,
  overlapMarks,
  unitTotals,
} from "./distribution";

export const STATUS_AR: Record<ExamResult["questions"][number]["parts"][number]["status"], string> = {
  correct: "إجابة صحيحة",
  partial: "إجابة صحيحة جزئياً",
  wrong: "إجابة خاطئة",
  unanswered: "لم يُجب",
};

const SUPERSCRIPT: Record<string, string> = {
  "0": "⁰", "1": "¹", "2": "²", "3": "³", "4": "⁴",
  "5": "⁵", "6": "⁶", "7": "⁷", "8": "⁸", "9": "⁹", "-": "⁻", "+": "⁺",
};
const toSuperscript = (digits: string) =>
  [...digits].map((d) => SUPERSCRIPT[d] ?? d).join("");

export function texToPlain(input: string): string {
  let s = input;
  s = s.replace(/\\mathbb\{N\}/g, "ℕ").replace(/\\mathbb\{Z\}/g, "ℤ").replace(/\\mathbb\{Q\}/g, "ℚ");
  s = s.replace(/\\mathcal\{S\}/g, "S").replace(/\\mathcal\{B\}/g, "B");
  s = s.replace(/\^\s*\{?\\circ\}?/g, "°");
  s = s.replace(/\^\{([0-9+\-]+)\}/g, (_m, p: string) => toSuperscript(p));
  s = s.replace(/\^([0-9])/g, (_m, p: string) => toSuperscript(p));
  s = s.replace(/\\(?:mathrm|text|operatorname)\{([^{}]*)\}/g, "$1");
  s = s.replace(/\\widehat\{([^{}]*)\}/g, "∠$1");
  s = s.replace(/\\overline\{([^{}]*)\}/g, "$1");
  for (let i = 0; i < 4; i++) {
    s = s.replace(/\\d?frac\{([^{}]*)\}\{([^{}]*)\}/g, "($1/$2)");
    s = s.replace(/\\sqrt\{([^{}]*)\}/g, "√($1)");
    s = s.replace(/\\(?:mathrm|text)\{([^{}]*)\}/g, "$1");
  }
  const symbols: Record<string, string> = {
    "\\times": "×", "\\div": "÷", "\\cdot": "·", "\\pm": "±",
    "\\neq": "≠", "\\leq": "≤", "\\geq": "≥", "\\in": "∈",
    "\\subset": "⊂", "\\parallel": "∥", "\\perp": "⊥",
    "\\circ": "°", "\\ldots": "…", "\\Delta": "Δ", "\\pi": "π",
    "\\rightarrow": "→", "\\leftarrow": "←", "\\infty": "∞",
    "\\mid": "|", "\\displaystyle": "",
  };
  Object.entries(symbols).forEach(([cmd, sym]) => {
    s = s.split(cmd).join(sym);
  });
  s = s.replace(/\\left|\\\right/g, "");
  s = s.replace(/\\[,;!]/g, " ").replace(/\\quad/g, "  ").replace(/\\qquad/g, "   ");
  s = s.replace(/\\ /g, " ");
  s = s.replace(/\\[a-zA-Z]+/g, "");
  s = s.replace(/[{}]/g, "");
  s = s.replace(/\s+/g, " ").trim();
  return s;
}

export function richToPlain(input: string): string {
  const parts = input.split(/(\\\[[\s\S]*?\\\]|\\\([\s\S]*?\\\))/g);
  return parts
    .map((part) => {
      if (part.startsWith("\\(") && part.endsWith("\\)")) {
        return `\u2066${texToPlain(part.slice(2, -2))}\u2069`;
      }
      if (part.startsWith("\\[") && part.endsWith("\\]")) {
        return `\u2066${texToPlain(part.slice(2, -2))}\u2069`;
      }
      return part;
    })
    .join("");
}

export function plainStudentAnswer(part: Part, answer: AnswerMap[string] | undefined): string {
  if (!answer) return "غير مجاب";
  if (part.kind === "mcq") {
    if (answer.kind !== "mcq" || answer.value === null) return "غير مجاب";
    return richToPlain(part.options[answer.value] ?? "");
  }
  if (part.kind === "numeric") {
    if (answer.kind !== "numeric" || !answer.value.trim()) return "غير مجاب";
    return `\u2066${answer.value.trim()}\u2069`;
  }
  if (part.kind === "point") {
    if (answer.kind !== "point" || (!answer.x.trim() && !answer.y.trim())) return "غير مجاب";
    return `\u2066(${answer.x || "?"}, ${answer.y || "?"})\u2069`;
  }
  if (answer.kind !== "order" || answer.value.length === 0) return "غير مجاب";
  const byId = Object.fromEntries(part.items.map((i) => [i.id, i]));
  const sep = part.direction === "desc" ? " > " : " < ";
  return `\u2066${answer.value.map((id) => texToPlain(byId[id]?.tex ?? id)).join(sep)}\u2069`;
}

export interface ReportMeta {
  attemptId?: string;
  startAt?: string;
  submitAt?: string;
}

export function buildTextReport(
  name: string,
  result: ExamResult,
  answers: AnswerMap,
  order: string[] = QUESTION_ORDER,
  meta: ReportMeta = {},
): string {
  const lines: string[] = [];
  lines.push(`${EXAM_TITLE} — رياضيات الصف السابع — تقرير النتيجة`);
  lines.push("=====================================");
  lines.push(`معرّف الاختبار: \u2066${EXAM_ID}\u2069`);
  if (meta.attemptId) lines.push(`معرّف المحاولة: \u2066${meta.attemptId}\u2069`);
  lines.push(`اسم الطالبة: ${name}`);
  if (meta.startAt) lines.push(`وقت البدء: \u2066${meta.startAt}\u2069`);
  if (meta.submitAt) lines.push(`وقت التسليم: \u2066${meta.submitAt}\u2069`);
  lines.push(`العلامة: \u2066${result.total} / ${result.maxTotal}\u2069`);
  lines.push(`النسبة المئوية: \u2066${result.percentage}%\u2069 — التقدير: ${gradeLabel(result.percentage)}`);
  lines.push(
    `الإجابات: صحيحة \u2066${result.correctCount}\u2069 | جزئية \u2066${result.partialCount}\u2069 | خاطئة \u2066${result.wrongCount}\u2069 | غير مجابة \u2066${result.unansweredCount}\u2069`,
  );
  lines.push("");

  lines.push("توزيع العلامات على الوحدات (بحسب مراجع المصدر):");
  const units = unitTotals(result, order);
  units.forEach((u) => {
    lines.push(`  - ${u.title}: \u2066${u.awarded} / ${u.max}\u2069 (\u2066${u.partCount}\u2069 فرعًا)`);
  });
  const lessons = lessonMarkTotals(result, order);
  const overlaps = lessonOverlap(order);
  const extra = overlapMarks(order);
  lines.push(`مجموع علامات الوحدات: \u2066${units.reduce((s, u) => s + u.max, 0)}\u2069؛ العلامة الكلية: \u2066${result.maxTotal}\u2069.`);
  lines.push(
    overlaps.length === 0
      ? `الأسئلة/الفروع المشتركة بين الدروس: لا يوجد تداخل في وسوم المصدر؛ لكل فرع درس واحد ووحدة واحدة، فمجموع الدروس \u2066${lessons.reduce((s, l) => s + l.max, 0)}\u2069 يساوي العلامة الكلية \u2066${result.maxTotal}\u2069 دون احتساب مزدوج.`
      : `الفروع المشتركة بين الدروس: \u2066${overlaps.map((o) => o.partId).join(", ")}\u2069؛ تُحتسب مرة واحدة في المجموع الكلي \u2066${result.maxTotal}\u2069 (تداخل \u2066${extra}\u2069 علامة بين مراجع الدروس).`,
  );
  lines.push("");
  lines.push("توزيع العلامات على الدروس (الوحدة ← الدرس):");
  lessons.forEach((l) => {
    const unitId = LESSON_BY_ID[l.id]?.unitId;
    lines.push(`  - و\u2066${unitId}\u2069 / د\u2066${l.id}\u2069 ${l.title}: \u2066${l.awarded} / \u2066${l.max}\u2069 (\u2066${l.partCount}\u2069 فرعًا)`);
  });
  lines.push("");
  lines.push("-------------------------------------");

  const questions = getOrderedQuestions(order);
  questions.forEach((q, qi) => {
    const qr = result.questions.find((r) => r.questionId === q.id);
    lines.push(`السؤال \u2066${qi + 1}\u2069 — العلامة: \u2066${qr?.earned ?? 0} / ${qr?.max ?? 0}\u2069`);
    if (q.intro) lines.push(richToPlain(q.intro));
    q.parts.forEach((p, pi) => {
      const pr = qr?.parts.find((r) => r.partId === p.id);
      lines.push("");
      lines.push(`الفرع \u2066${qi + 1}.${pi + 1}\u2069 [\u2066${p.id}\u2069]: ${richToPlain(p.prompt)}`);
      lines.push(`إجابة الطالبة: ${plainStudentAnswer(p, answers[p.id])}`);
      lines.push(`الحالة: ${pr ? STATUS_AR[pr.status] : STATUS_AR.unanswered}`);
      lines.push(`الإجابة الصحيحة: ${richToPlain(p.answerTex)}`);
      lines.push(`العلامة: \u2066${pr?.earned ?? 0} / ${p.marks}\u2069`);
      if (pr?.partialReason) lines.push(`العلامة الجزئية: ${richToPlain(pr.partialReason)}`);
      lines.push("خطوات الحل:");
      p.steps.forEach((step, i) => lines.push(`  \u2066${i + 1}\u2069) ${richToPlain(step)}`));
      lines.push(`التفسير: ${richToPlain(p.explanation)}`);
    });
    lines.push("");
    lines.push("-------------------------------------");
  });

  lines.push("");
  lines.push("المهندس سومر شاهين — الهاتف: 0930215022");
  lines.push("WhatsApp: https://wa.me/963930215022");
  return lines.join("\r\n");
}

export function downloadTextReport(
  name: string,
  result: ExamResult,
  answers: AnswerMap,
  order?: string[],
  meta?: ReportMeta,
) {
  const content = `\uFEFF${buildTextReport(name, result, answers, order, meta)}`;
  const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  const safeName = name.trim().replace(/[\\/:*?"<>|]/g, "").replace(/\s+/g, "_") || "طالبة";
  a.href = url;
  a.download = `تقرير-رياضيات-سابع-${safeName}.txt`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export function partLessonTitles(part: Part): string {
  return lessonIdsOfPart(part).map((id) => LESSON_BY_ID[id].title).join(" + ");
}

export function recalcResult(answers: AnswerMap, order: string[]): ExamResult {
  return gradeExam(answers, order);
}
