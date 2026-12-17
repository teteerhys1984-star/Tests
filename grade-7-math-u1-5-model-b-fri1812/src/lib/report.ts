import { EXAM_TITLE } from "../config";
import { splitSlot } from "./direction";
import type { ProofSlot } from "./exam-types";
function proofText(slot: ProofSlot, answer: string) {
  const { prefix, equation, unit, suffix } = splitSlot(slot.before, slot.after);
  return `${plainMath(prefix)} \u2066${plainMath(equation)} ${plainMath(answer)}${unit}\u2069${suffix}`;
}
import type {
  ExamAttempt,
  ExamPart,
  ExamQuestion,
  GradeSummary,
  PartAnswer,
} from "./exam-types";
import { gradePart } from "./grading";

export function plainMath(value: string) {
  return value
    .replace(/\\\(|\\\)|\\\[|\\\]/g, "")
    .replace(/\\left|\\right/g, "")
    .replace(/\\frac\{([^{}]+)\}\{([^{}]+)\}/g, "($1/$2)")
    .replace(/\\(?:times|cdot)/g, " × ")
    .replace(/\\div/g, " ÷ ")
    .replace(/\\(?:ne|neq)/g, " ≠ ")
    .replace(/\\text\{([^{}]+)\}/g, "$1")
    .replace(/\\circ|°/g, "°")
    .replace(/\\,/g, "")
    .replace(/[{}]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

export function answerText(part: ExamPart, answer: PartAnswer | undefined) {
  if (!answer) return "لم تسجل إجابة.";
  if (part.mode === "choice") {
    const chosen = part.options?.find((option) => option.id === answer.choice);
    return chosen ? plainMath(chosen.text) : "لم تحدد اختياراً.";
  }
  if (part.mode === "math") {
    const lines = (answer.steps ?? [])
      .filter((step) => step.trim())
      .map((step, index) => `الخطوة ${index + 1}: ${plainMath(step)}`);
    if (answer.final?.trim())
      lines.push(`النتيجة النهائية: ${plainMath(answer.final)}`);
    return lines.length ? lines.join("\n") : "لم تسجل إجابة.";
  }
  if (part.mode === "proof") {
    return (part.proofSlots ?? [])
      .map((slot) => proofText(slot, answer.proof?.[slot.id] ?? "(فارغ)"))
      .join("\n");
  }
  const drawings = answer.drawing ?? [];
  if (!drawings.length) return "لم تضف عناصر إلى الرسم.";
  return drawings
    .map((element) => {
      if (element.kind === "angle")
        return `علامة زاوية عند ${element.zone ?? ""}`;
      if (element.kind === "point" || element.kind === "center") {
        return `${element.kind === "center" ? "مركز" : "نقطة"} ${element.label ?? ""} عند (${element.x ?? 0}, ${element.y ?? 0}) على مساحة الرسم`;
      }
      return `${element.kind === "line" ? "مستقيم" : "قطعة مستقيمة"} من (${element.x1 ?? 0}, ${element.y1 ?? 0}) إلى (${element.x2 ?? 0}, ${element.y2 ?? 0})`;
    })
    .join("\n");
}

function statusLabel(status: ReturnType<typeof gradePart>["status"]) {
  if (status === "correct") return "صحيحة";
  if (status === "partial") return "علامة جزئية";
  if (status === "incorrect") return "غير صحيحة";
  return "غير مجابة";
}

export function createTxtReport(
  attempt: ExamAttempt,
  questions: ExamQuestion[],
  summary: GradeSummary,
) {
  const lines = [
    EXAM_TITLE,
    `اسم الطالبة: ${attempt.studentName}`,
    `العلامة: ${summary.score} من ${summary.maximum}`,
    `النسبة المئوية: ${summary.percentage}%`,
    `الإجابات الصحيحة: ${summary.correct}`,
    `الإجابات الجزئية: ${summary.partial}`,
    `الإجابات الخاطئة: ${summary.incorrect}`,
    `الإجابات غير المجابة: ${summary.unanswered}`,
    "",
  ];

  questions.forEach((question, questionIndex) => {
    const questionMarks = summary.marks
      .filter((mark) => question.parts.some((part) => part.id === mark.partId))
      .reduce((total, mark) => total + mark.earned, 0);
    const questionMaximum = question.parts.reduce(
      (total, part) => total + part.maxScore,
      0,
    );
    lines.push(
      `السؤال ${String(questionIndex + 1).padStart(2, "0")}: ${questionMarks} من ${questionMaximum}`,
    );
    lines.push(plainMath(question.context));

    question.parts.forEach((part) => {
      const answer = attempt.answers[part.id];
      const mark = summary.marks.find((entry) => entry.partId === part.id);
      lines.push(
        `  الفرع ${part.label} | ${mark?.earned ?? 0} من ${part.maxScore} | ${statusLabel(mark?.status ?? "unanswered")}`,
      );
      lines.push(`  المطلوب: ${plainMath(part.prompt)}`);
      lines.push(
        `  إجابة الطالبة: ${answerText(part, answer).replace(/\n/g, "\n    ")}`,
      );
      lines.push(`  الإجابة النموذجية: ${plainMath(part.modelAnswer)}`);
      part.solution.forEach((step, index) =>
        lines.push(`  التفسير ${index + 1}: ${plainMath(step)}`),
      );
      if (part.mode === "proof" && part.proofSlots?.length) {
        lines.push("  الفراغات النموذجية:");
        part.proofSlots.forEach((slot) =>
          lines.push(
            `    ${proofText(slot, slot.answer)} (${slot.marks} علامة)`,
          ),
        );
      }
      if (part.mode === "diagram" && part.diagram)
        lines.push(`  ملاحظة الرسم: ${part.diagram.evaluation}`);
      if (mark?.note) lines.push(`  ملاحظة التصحيح: ${mark.note}`);
      part.rubric.forEach((criterion) =>
        lines.push(
          `  معيار جزئي: ${criterion.criterion} (${criterion.marks} علامة)`,
        ),
      );
      if (part.alternatives?.length)
        part.alternatives.forEach((alternative) =>
          lines.push(`  صيغة بديلة مقبولة: ${alternative}`),
        );
      lines.push("");
    });
  });

  return `\uFEFF${lines.join("\n").replace(/\u2066.*?\u2069|[A-Za-z0-9()′'+−-][A-Za-z0-9()′'+−=><×÷*/^²°.,-]*/g, (run) => (run.startsWith("\u2066") ? run : `\u2066${run}\u2069`))}`;
}

export function safeFilename(name: string) {
  const safe = name
    .normalize("NFKC")
    .replace(/[<>:"/\\|?*\u0000-\u001f]/g, "-")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^[.-]+|[.-]+$/g, "")
    .slice(0, 48);
  return safe || "طالبة";
}
