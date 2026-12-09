import type { AnswerMap, ExamResult, Part } from "../types";
import { QUESTION_ORDER, getOrderedQuestions } from "../data/questions";
import { gradeExam } from "./math";

function texToPlain(input: string): string {
  let s = input;
  s = s.replace(/\\mathbb\{N\}/g, "ℕ").replace(/\\mathbb\{Z\}/g, "ℤ").replace(/\\mathbb\{Q\}/g, "ℚ");
  s = s.replace(/\\mathcal\{S\}/g, "S").replace(/\\mathcal\{B\}/g, "B");
  s = s.replace(/\\mathrm\{([^{}]*)\}/g, "$1").replace(/\\text\{([^{}]*)\}/g, "$1");
  s = s.replace(/\\widehat\{([^{}]*)\}/g, "∠$1");
  s = s.replace(/\\overline\{([^{}]*)\}/g, "$1");
  for (let i = 0; i < 4; i++) {
    s = s.replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g, "($1/$2)");
    s = s.replace(/\\sqrt\{([^{}]*)\}/g, "√($1)");
  }
  const symbols: Record<string, string> = {
    "\\times": "×", "\\div": "÷", "\\cdot": "·", "\\pm": "±",
    "\\neq": "≠", "\\leq": "≤", "\\geq": "≥", "\\in": "∈",
    "\\subset": "⊂", "\\parallel": "∥", "\\perp": "⊥",
    "\\circ": "°", "\\ldots": "…", "\\Delta": "Δ", "\\pi": "π",
    "\\rightarrow": "→", "\\leftarrow": "←", "\\infty": "∞",
  };
  Object.entries(symbols).forEach(([cmd, sym]) => {
    s = s.split(cmd).join(sym);
  });
  s = s.replace(/\\left|\\right/g, "");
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

function plainStudentAnswer(part: Part, answer: AnswerMap[string] | undefined): string {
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
  return `\u2066${answer.value.map((id) => texToPlain(byId[id]?.tex ?? id)).join(" < ")}\u2069`;
}

export function buildTextReport(
  name: string,
  result: ExamResult,
  answers: AnswerMap,
  order: string[] = QUESTION_ORDER,
): string {
  const lines: string[] = [];
  lines.push("رياضيات الصف السابع — تقرير النتيجة");
  lines.push("=====================================");
  lines.push(`اسم الطالبة: ${name}`);
  lines.push(`العلامة: \u2066${result.total} / ${result.maxTotal}\u2069`);
  lines.push(`النسبة المئوية: \u2066${result.percentage}%\u2069`);
  lines.push(
    `الإجابات: صحيحة \u2066${result.correctCount}\u2069 | جزئية \u2066${result.partialCount}\u2069 | خاطئة \u2066${result.wrongCount}\u2069 | غير مجابة \u2066${result.unansweredCount}\u2069`,
  );
  lines.push("");

  const questions = getOrderedQuestions(order);
  questions.forEach((q, qi) => {
    const qr = result.questions.find((r) => r.questionId === q.id);
    lines.push(`السؤال \u2066${qi + 1}\u2069 — العلامة: \u2066${qr?.earned ?? 0} / ${qr?.max ?? 0}\u2069`);
    if (q.intro) lines.push(richToPlain(q.intro));
    q.parts.forEach((p, pi) => {
      const pr = qr?.parts.find((r) => r.partId === p.id);
      lines.push("");
      lines.push(`الفرع \u2066${qi + 1}.${pi + 1}\u2069: ${richToPlain(p.prompt)}`);
      lines.push(`إجابة الطالبة: ${plainStudentAnswer(p, answers[p.id])}`);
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

export function downloadTextReport(name: string, result: ExamResult, answers: AnswerMap, order?: string[]) {
  const content = `\uFEFF${buildTextReport(name, result, answers, order)}`;
  const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  const safeName = name.trim().replace(/[\\/:*?"<>|]/g, "").replace(/\s+/g, "_") || "طالبة";
  a.href = url;
  a.download = `تقرير-رياضيات-${safeName}.txt`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export function recalcResult(answers: AnswerMap, order: string[]): ExamResult {
  return gradeExam(answers, order);
}