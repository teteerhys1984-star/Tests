import type {
  AnswerMap,
  AnswerValue,
  ExamResult,
  Part,
  PartResult,
  QuestionResult,
} from "../types";
import { QUESTIONS, QUESTION_ORDER } from "../data/questions";

const ARABIC_DIGITS: Record<string, string> = {
  "٠": "0", "١": "1", "٢": "2", "٣": "3", "٤": "4",
  "٥": "5", "٦": "6", "٧": "7", "٨": "8", "٩": "9",
  "۰": "0", "۱": "1", "۲": "2", "۳": "3", "۴": "4",
  "۵": "5", "۶": "6", "۷": "7", "۸": "8", "۹": "9",
};

export function normalizeDigits(input: string): string {
  return input.replace(/[٠-٩۰-۹]/g, (d) => ARABIC_DIGITS[d] ?? d);
}

export function normalizeRaw(input: string): string {
  return normalizeDigits(input)
    .replace(/[−–—﹣]/g, "-")
    .replace(/٫/g, ".")
    .replace(/，/g, ",")
    .replace(/\s+/g, "")
    .toLowerCase();
}

/**
 * يحوّل إجابة رقمية إلى عدد. يقبل الأعداد الصحيحة والعشرية والكسور a/b
 * والكسور المختلطة والكلمات الرياضية المبسطة، مع تجاهل وحدة مكتوبة.
 */
export function parseNumeric(input: string): number | null {
  // الكسر المختلط يُقرأ قبل حذف المسافات وبفاصل إلزامي (مسافة أو _)؛
  // في المصدر كان [_ ]? اختياريًا فتُفسَّر 35/100 خطأً على أنها 3 و5/100 = 3.05.
  const pre = normalizeDigits(input)
    .trim()
    .replace(/[−–—﹣]/g, "-")
    .replace(/٫/g, ".")
    .replace(/^[a-zA-Z](?:\([^)]*\))?\s*=\s*/, "");
  const spacedMixed = pre.match(/^([+-]?\d+(?:\.\d+)?)(?:_|\s+)(\d+)\/(\d+)$/);
  if (spacedMixed) {
    const whole = parseFloat(spacedMixed[1]);
    const num = parseFloat(spacedMixed[2]);
    const den = parseFloat(spacedMixed[3]);
    if (den === 0) return null;
    const sign = spacedMixed[1].startsWith("-") ? -1 : 1;
    return whole + sign * (num / den);
  }

  let s = normalizeRaw(input);
  if (!s) return null;

  s = s.replace(/^[a-z](?:\([^)]*\))?=/, "");
  s = s.replace(/\\text\{[^{}]*\}/g, "");
  s = s.replace(/\\mathrm\{[^{}]*\}/g, "");
  s = s.replace(/\s*(cm|mm|km|m|kg|g|s)\^?\{?2?\}?$/g, "");
  s = s.replace(/\^\{?\\?circ\}?/g, "").replace(/°/g, "");
  s = s.replace(/[،,]$/, "");
  if (!s) return null;

  // بعد حذف المسافات لا يُقبل الكسر المختلط إلا بشرطة سفلية صريحة مثل 1_1/2.
  const mixed = s.match(/^([+-]?\d+(?:\.\d+)?)_(\d+)\/(\d+)$/);
  if (mixed) {
    const whole = parseFloat(mixed[1]);
    const num = parseFloat(mixed[2]);
    const den = parseFloat(mixed[3]);
    if (den === 0) return null;
    const sign = mixed[1].startsWith("-") ? -1 : 1;
    return whole + sign * (num / den);
  }

  const fraction = s.match(/^([+-]?(?:\d+(?:\.\d+)?|\.\d+))\/([+-]?(?:\d+(?:\.\d+)?|\.\d+))$/);
  if (fraction) {
    const num = parseFloat(fraction[1]);
    const den = parseFloat(fraction[2]);
    if (den === 0) return null;
    return num / den;
  }

  if (/^[+-]?(?:\d+(?:\.\d+)?|\.\d+)$/.test(s)) {
    return parseFloat(s);
  }
  return null;
}

export function nearlyEqual(a: number, b: number, tolerance = 1e-7): boolean {
  return Math.abs(a - b) <= tolerance * Math.max(1, Math.abs(a), Math.abs(b));
}

export function isEmptyAnswer(answer: AnswerValue | undefined): boolean {
  if (!answer) return true;
  if (answer.kind === "mcq") return answer.value === null;
  if (answer.kind === "numeric") return normalizeRaw(answer.value) === "";
  if (answer.kind === "point") {
    return normalizeRaw(answer.x) === "" && normalizeRaw(answer.y) === "";
  }
  return answer.value.length === 0;
}

function result(
  part: Part,
  earned: number,
  status: PartResult["status"],
  studentAnswer: string,
  partialReason?: string,
): PartResult {
  return {
    partId: part.id,
    questionId: "",
    earned: Math.round(earned * 100) / 100,
    max: part.marks,
    status,
    studentAnswer,
    partialReason,
  };
}

export function gradePart(part: Part, answer: AnswerValue | undefined): PartResult {
  const empty = isEmptyAnswer(answer);

  if (part.kind === "mcq") {
    const display = empty || !answer || answer.kind !== "mcq" || answer.value === null
      ? ""
      : part.options[answer.value] ?? "";
    if (empty) return result(part, 0, "unanswered", "");
    const correct = answer!.kind === "mcq" && answer!.value === part.correct;
    return result(part, correct ? part.marks : 0, correct ? "correct" : "wrong", display);
  }

  if (part.kind === "numeric") {
    const raw = answer && answer.kind === "numeric" ? answer.value : "";
    if (empty) return result(part, 0, "unanswered", "");
    const parsed = parseNumeric(raw);
    if (parsed === null) return result(part, 0, "wrong", raw);
    if (nearlyEqual(parsed, part.value, part.tolerance ?? 1e-7)) {
      return result(part, part.marks, "correct", raw);
    }
    for (const rule of part.partial ?? []) {
      if (nearlyEqual(parsed, rule.value)) {
        return result(
          part,
          Math.min(rule.score, part.marks),
          rule.score > 0 ? "partial" : "wrong",
          raw,
          rule.reason,
        );
      }
    }
    return result(part, 0, "wrong", raw);
  }

  if (part.kind === "point") {
    const xs = answer && answer.kind === "point" ? answer.x : "";
    const ys = answer && answer.kind === "point" ? answer.y : "";
    if (empty) return result(part, 0, "unanswered", "");
    const xv = parseNumeric(xs);
    const yv = parseNumeric(ys);
    const xOk = xv !== null && nearlyEqual(xv, part.x);
    const yOk = yv !== null && nearlyEqual(yv, part.y);
    const earned = (xOk ? part.marks / 2 : 0) + (yOk ? part.marks / 2 : 0);
    const display = `(${xs || "?"}, ${ys || "?"})`;
    if (xOk && yOk) return result(part, earned, "correct", display);
    if (earned > 0) {
      return result(
        part,
        earned,
        "partial",
        display,
        xOk
          ? "الفاصلة صحيحة، والترتيب يحتاج إلى مراجعة."
          : "الترتيب صحيح، والفاصلة تحتاج إلى مراجعة.",
      );
    }
    return result(part, 0, "wrong", display);
  }

  const chosen = answer && answer.kind === "order" ? answer.value : [];
  if (chosen.length === 0) return result(part, 0, "unanswered", "");
  const itemById = Object.fromEntries(part.items.map((i) => [i.id, i]));
  const display = chosen.map((id) => itemById[id]?.tex ?? id).join(" < ");
  const exact = chosen.length === part.correctOrder.length &&
    chosen.every((id, i) => id === part.correctOrder[i]);
  if (exact) return result(part, part.marks, "correct", display);

  let correctPositions = 0;
  chosen.forEach((id, i) => {
    if (part.correctOrder[i] === id) correctPositions += 1;
  });
  const rawScore = (part.marks * correctPositions) / part.correctOrder.length;
  const earned = Math.round(rawScore * 4) / 4;
  if (earned > 0) {
    return result(
      part,
      earned,
      "partial",
      display,
      "بعض المواضع صحيحة؛ العلامة متناسبة مع عدد المواضع المطابقة.",
    );
  }
  return result(part, 0, "wrong", display);
}

export function gradeExam(answers: AnswerMap, order: string[] = QUESTION_ORDER): ExamResult {
  const ordered = order
    .map((id) => QUESTIONS.find((q) => q.id === id))
    .filter((q): q is (typeof QUESTIONS)[number] => Boolean(q));

  let correctCount = 0;
  let wrongCount = 0;
  let unansweredCount = 0;
  let partialCount = 0;

  const questions: QuestionResult[] = ordered.map((q) => {
    const parts = q.parts.map((part) => {
      const r = gradePart(part, answers[part.id]);
      r.questionId = q.id;
      if (r.status === "correct") correctCount += 1;
      else if (r.status === "wrong") wrongCount += 1;
      else if (r.status === "unanswered") unansweredCount += 1;
      else partialCount += 1;
      return r;
    });
    return {
      questionId: q.id,
      earned: Math.round(parts.reduce((s, p) => s + p.earned, 0) * 100) / 100,
      max: parts.reduce((s, p) => s + p.max, 0),
      parts,
    };
  });

  const total = Math.round(questions.reduce((s, q) => s + q.earned, 0) * 100) / 100;
  const maxTotal = questions.reduce((s, q) => s + q.max, 0);
  return {
    questions,
    total,
    maxTotal,
    percentage: maxTotal ? Math.round((total / maxTotal) * 1000) / 10 : 0,
    correctCount,
    wrongCount,
    unansweredCount,
    partialCount,
  };
}

export function studentAnswerTex(part: Part, answer: AnswerValue | undefined): string {
  if (isEmptyAnswer(answer)) return "";
  if (part.kind === "mcq" && answer?.kind === "mcq") {
    return answer.value === null ? "" : part.options[answer.value] ?? "";
  }
  if (part.kind === "numeric" && answer?.kind === "numeric") {
    const parsed = parseNumeric(answer.value);
    if (parsed === null) return "";
    const cleaned = normalizeRaw(answer.value).replace(/^[a-z](?:\([^)]*\))?=/, "");
    if (cleaned.includes("/")) return cleaned;
    return String(parsed);
  }
  if (part.kind === "point" && answer?.kind === "point") {
    return `\\left(${answer.x || "?"},\\ ${answer.y || "?"}\\right)`;
  }
  if (part.kind === "order" && answer?.kind === "order") {
    const itemById = Object.fromEntries(part.items.map((i) => [i.id, i]));
    return answer.value.map((id) => itemById[id]?.tex ?? id).join("<\\");
  }
  return "";
}