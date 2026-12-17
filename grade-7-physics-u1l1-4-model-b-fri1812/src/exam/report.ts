import { EXAM_TITLE, QUESTIONS } from "./index";
import { formatMarks, getBranchGrade } from "./grading";
import type { AnswerValue, Attempt, Branch, Rich } from "./types";

export function texToPlain(tex: string): string {
  let output = tex;
  const fraction = /\\frac\{([^{}]+)\}\{([^{}]+)\}/g;
  let previous = "";
  while (previous !== output) {
    previous = output;
    output = output.replace(fraction, "($1)/($2)");
  }
  return output
    .replace(/\\mathrm\{([^{}]*)\}/g, "$1")
    .replace(/\\text\{([^{}]*)\}/g, "$1")
    .replace(/\\bar\{([^{}]*)\}/g, "$1̄")
    .replace(/\\times|\\cdot/g, "×")
    .replace(/\\div/g, "÷")
    .replace(/\\Rightarrow/g, "⇒")
    .replace(/\\iff/g, "⇔")
    .replace(/\\longrightarrow/g, "→")
    .replace(/\\perp/g, "⊥")
    .replace(/\\propto/g, "∝")
    .replace(/\\quad|\\;|\\,/g, " ")
    .replace(/[{}]/g, "")
    .replace(/\\/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

export function richToPlain(parts: Rich): string {
  return parts
    .map((part) => {
      if (typeof part === "string") return part;
      if ("tex" in part) return texToPlain(part.tex);
      return "[فراغ]";
    })
    .join("")
    .replace(/\s+([.,،؛:!؟])/g, "$1")
    .trim();
}

function optionText(options: { id: string; text?: string; tex?: string }[] = [], id?: string): string {
  const option = options.find((item) => item.id === id);
  return option ? option.text ?? texToPlain(option.tex ?? option.id) : "غير مجاب";
}

export function answerToPlain(branch: Branch, answer: AnswerValue = {}): string {
  if (branch.kind === "mcq") return optionText(branch.options, answer.choice);
  if (branch.kind === "cloze") {
    return (branch.blanks ?? []).map((item, index) => `الفراغ ${index + 1}: ${optionText(item.options, answer.blanks?.[item.id])}`).join(" | ");
  }
  if (branch.kind === "tf") {
    const judgment = answer.boolean === undefined ? "غير مجاب" : answer.boolean ? "صح" : "خطأ";
    return answer.boolean === false ? `${judgment} | التصحيح: ${optionText(branch.correctionOptions, answer.correction)}` : judgment;
  }
  if (branch.kind === "vector") {
    if (!answer.direction && !answer.length) return "غير مجاب";
    const direction = answer.direction === "left" ? "نحو اليسار" : answer.direction === "right" ? "نحو اليمين" : "الجهة غير محددة";
    return `${direction}، L=${answer.length ?? 0} cm`;
  }
  const direction = branch.calc?.directionOptions ? ` | الجهة: ${optionText(branch.calc.directionOptions, answer.direction)}` : "";
  const any = answer.law || answer.substitution || answer.result || answer.unit || answer.direction;
  if (!any) return "غير مجاب";
  return `القانون: ${answer.law || "—"} | التعويض: ${answer.substitution || "—"} | النتيجة: ${answer.result || "—"} ${answer.unit || ""}${direction}`;
}

export function buildAttemptReport(attempt: Attempt): string {
  const { grade } = attempt;
  const lines: string[] = [
    EXAM_TITLE,
    "=".repeat(64),
    `اسم الطالب: ${attempt.studentName}`,
    `العلامة: ${formatMarks(grade.score)} / 100`,
    `النسبة المئوية: ${formatMarks(grade.score)}%`,
    `الفروع الصحيحة بعلامة كاملة: ${grade.correct}`,
    `الفروع الخاطئة أو الجزئية: ${grade.wrong}`,
    `الفروع غير المجابة: ${grade.unanswered}`,
    "",
    "ملاحظة: احتساب الصحيح هنا يعني حصول الفرع على علامته الكاملة؛ وتظهر العلامات الجزئية بالتفصيل أدناه.",
    "",
  ];

  QUESTIONS.forEach((question) => {
    const questionGrade = grade.questions.find((item) => item.questionId === question.id)!;
    lines.push("-".repeat(64));
    lines.push(`السؤال ${question.number} — العلامة: ${formatMarks(questionGrade.earned)} / ${formatMarks(questionGrade.max)}`);
    lines.push(`نص المسألة: ${richToPlain(question.context)}`);
    question.branches.forEach((branch) => {
      const branchGrade = getBranchGrade(grade, branch.id)!;
      lines.push("");
      lines.push(`الفرع ${branch.label} — ${formatMarks(branchGrade.earned)} / ${formatMarks(branch.marks)}`);
      lines.push(`المطلب: ${richToPlain(branch.prompt)}`);
      lines.push(`إجابة الطالب: ${answerToPlain(branch, attempt.answers[branch.id])}`);
      lines.push(`الإجابة الصحيحة: ${richToPlain(branch.key.final)}`);
      lines.push("خطوات الحل:");
      branch.key.steps.forEach((step, index) => lines.push(`  ${index + 1}. ${richToPlain(step)}`));
      lines.push(`القوانين أو المبادئ: ${branch.key.laws.map(texToPlain).join(" ; ")}`);
      lines.push("تفصيل العلامات:");
      branchGrade.breakdown.forEach((line) => lines.push(`  - ${line.item}: ${formatMarks(line.earned)} / ${formatMarks(line.max)}`));
      lines.push(`أخطاء شائعة: ${branch.key.commonErrors.join(" | ")}`);
      lines.push(`إجابات بديلة مقبولة: ${branch.key.alternatives.join(" | ")}`);
    });
    lines.push("");
  });
  lines.push("=".repeat(64));
  lines.push("المهندس سومر شاهين — 0930215022 — https://wa.me/963930215022");
  return lines.join("\r\n");
}

export function downloadAttemptReport(attempt: Attempt) {
  const safeName = attempt.studentName.trim().replace(/[\\/:*?"<>|]/g, "-").replace(/\s+/g, "_") || "طالب";
  const blob = new Blob(["\uFEFF", buildAttemptReport(attempt)], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `تقرير_الفيزياء_${safeName}.txt`;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  requestAnimationFrame(() => URL.revokeObjectURL(url));
}
