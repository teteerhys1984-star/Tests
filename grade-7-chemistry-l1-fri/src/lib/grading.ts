import { QUESTIONS } from "../data/quiz";
import type {
  AnswerMap,
  AnswerValue,
  FieldsPart,
  MatchPart,
  MultiPart,
  OrderPart,
  Part,
  PartResult,
  PartStatus,
  QuestionResult,
  ShortPart,
  Submission,
  TfPart,
  UnitResult,
} from "../types";

const ARABIC_DIGITS = "٠١٢٣٤٥٦٧٨٩";
const PERSIAN_DIGITS = "۰۱۲۳۴۵۶۷۸۹";

export function normalizeAnswer(value: string): string {
  return value
    .toLowerCase()
    .replace(/[٠-٩]/g, (d) => String(ARABIC_DIGITS.indexOf(d)))
    .replace(/[۰-۹]/g, (d) => String(PERSIAN_DIGITS.indexOf(d)))
    .replace(/[\u0617-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g, "")
    .replace(/[أإآٱ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ئ/g, "ي")
    .replace(/ؤ/g, "و")
    .replace(/ة/g, "ه")
    .replace(/[^\p{L}\p{N}\s.]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function numberValue(value: string): number | null {
  const normalized = normalizeAnswer(value).replace(/[^\d.]/g, "");
  if (!normalized) return null;
  const parsed = Number.parseFloat(normalized);
  return Number.isFinite(parsed) ? parsed : null;
}

function fieldIsCorrect(value: string, accepted: string[], numeric?: boolean): boolean {
  if (!value || !value.trim()) return false;
  if (numeric) {
    const entered = numberValue(value);
    if (entered !== null) {
      const numericMatch = accepted.some((item) => {
        const target = numberValue(item);
        return target !== null && Math.abs(target - entered) < 0.001;
      });
      if (numericMatch) return true;
    }
  }
  const normalized = normalizeAnswer(value);
  if (!normalized) return false;
  return accepted.some((item) => {
    const target = normalizeAnswer(item);
    return target === normalized || (target.length > 1 && normalized.includes(target));
  });
}

function requirementsMet(text: string, requirements: string[][]): boolean {
  const normalized = normalizeAnswer(text);
  if (!normalized) return false;
  return requirements.every((alternatives) =>
    alternatives.some((keyword) => normalized.includes(normalizeAnswer(keyword))),
  );
}

function hasAnswer(part: Part, value: AnswerValue | undefined): boolean {
  if (value === undefined || value === null) return false;
  switch (part.kind) {
    case "mcq":
      return typeof value === "number";
    case "multi":
      return Array.isArray(value) && value.length > 0;
    case "tf":
      return typeof value === "boolean";
    case "fields":
    case "match":
      return (
        typeof value === "object" &&
        !Array.isArray(value) &&
        Object.values(value as Record<string, string>).some((item) => String(item ?? "").trim() !== "")
      );
    case "order":
      return Array.isArray(value) && value.length > 0;
    case "short":
      return typeof value === "string" && value.trim().length > 0;
    default:
      return false;
  }
}

function statusFor(earned: number, points: number, blank: boolean): PartStatus {
  if (blank) return "blank";
  if (Math.abs(earned - points) < 0.001) return "correct";
  if (earned > 0) return "partial";
  return "wrong";
}

const score = (n: number) => Math.round(n * 100) / 100;

function studentFieldValues(value: AnswerValue | undefined): Record<string, string> {
  if (!value || typeof value !== "object" || Array.isArray(value)) return {};
  return Object.fromEntries(
    Object.entries(value as Record<string, string | number>).map(([key, item]) => [key, String(item ?? "")]),
  );
}

function gradeMcq(part: Extract<Part, { kind: "mcq" }>, value: AnswerValue | undefined): PartResult {
  const blank = typeof value !== "number";
  const correct = !blank && value === part.correct;
  const earned = correct ? part.points : 0;
  return {
    partId: part.id,
    label: part.label,
    earned,
    points: part.points,
    status: statusFor(earned, part.points, blank),
    studentAnswer: blank ? "" : part.options[value as number] ?? "",
    modelAnswer: part.modelAnswer,
    explanation: part.explanation,
    units: [
      {
        id: part.id,
        label: "الاختيار",
        student: blank ? "" : part.options[value as number] ?? "",
        model: part.options[part.correct],
        earned,
        points: part.points,
        status: statusFor(earned, part.points, blank),
      },
    ],
  };
}

function gradeMulti(part: MultiPart, value: AnswerValue | undefined): PartResult {
  const selected = Array.isArray(value) ? (value as number[]) : [];
  const blank = selected.length === 0;
  const correctCount = Math.max(1, part.correct.filter(Boolean).length);
  const perOption = part.points / correctCount;
  const selectedCorrect = selected.filter((index) => part.correct[index]).length;
  const selectedWrong = selected.length - selectedCorrect;
  const earned = blank
    ? 0
    : score(Math.max(0, Math.min(part.points, (selectedCorrect - selectedWrong) * perOption)));
  return {
    partId: part.id,
    label: part.label,
    earned,
    points: part.points,
    status: statusFor(earned, part.points, blank),
    studentAnswer: selected.map((index) => part.options[index]).join("؛ "),
    modelAnswer: part.modelAnswer,
    explanation: part.explanation,
    units: [
      {
        id: part.id,
        label: "اختيار متعدد",
        student: selected.map((index) => part.options[index]).join("؛ "),
        model: part.options.filter((_, index) => part.correct[index]).join("؛ "),
        earned,
        points: part.points,
        status: statusFor(earned, part.points, blank),
      },
    ],
  };
}

function gradeTf(part: TfPart, value: AnswerValue | undefined): PartResult {
  const truth = typeof value === "boolean" ? value : undefined;
  const blank = typeof truth !== "boolean";
  const correct = !blank && truth === part.correct;
  const earned = correct ? part.points : 0;
  return {
    partId: part.id,
    label: part.label,
    earned,
    points: part.points,
    status: statusFor(earned, part.points, blank),
    studentAnswer: blank ? "" : truth ? "صحيحة" : "خاطئة",
    modelAnswer: part.modelAnswer,
    explanation: part.explanation,
    units: [
      {
        id: part.id,
        label: "الحكم على العبارة",
        student: blank ? "" : truth ? "صحيحة" : "خاطئة",
        model: part.correct ? "صحيحة" : "خاطئة",
        earned,
        points: part.points,
        status: statusFor(earned, part.points, blank),
      },
    ],
  };
}

function gradeFields(part: FieldsPart, value: AnswerValue | undefined): PartResult {
  const values = studentFieldValues(value);
  const blank = part.fields.every((field) => !values[field.id]?.trim());
  let earned = 0;
  const units: UnitResult[] = part.fields.map((field) => {
    const entered = values[field.id] ?? "";
    const correct = fieldIsCorrect(entered, field.accepted, field.numeric);
    if (correct) earned += field.points;
    return {
      id: field.id,
      label: field.label,
      student: entered,
      model: field.accepted[0],
      earned: correct ? field.points : 0,
      points: field.points,
      status: statusFor(correct ? field.points : 0, field.points, !entered.trim()),
    };
  });
  earned = score(earned);
  return {
    partId: part.id,
    label: part.label,
    earned,
    points: part.points,
    status: statusFor(earned, part.points, blank),
    studentAnswer: part.fields
      .map((field) => `${field.label}: ${values[field.id]?.trim() || "—"}`)
      .join("، "),
    modelAnswer: part.modelAnswer,
    explanation: part.explanation,
    units,
  };
}

function gradeMatch(part: MatchPart, value: AnswerValue | undefined): PartResult {
  const values =
    value && typeof value === "object" && !Array.isArray(value)
      ? (value as Record<string, string | number>)
      : {};
  const perRow = part.points / part.rows.length;
  const blank = part.rows.every((row) => typeof values[row.id] !== "number");
  let earned = 0;
  const units: UnitResult[] = part.rows.map((row) => {
    const selected = values[row.id];
    const answered = typeof selected === "number";
    const correct = answered && selected === row.correct;
    if (correct) earned += perRow;
    return {
      id: row.id,
      label: row.item,
      student: answered ? row.options[selected] ?? "" : "",
      model: row.options[row.correct],
      earned: correct ? score(perRow) : 0,
      points: score(perRow),
      status: statusFor(correct ? perRow : 0, perRow, !answered),
    };
  });
  earned = score(earned);
  return {
    partId: part.id,
    label: part.label,
    earned,
    points: part.points,
    status: statusFor(earned, part.points, blank),
    studentAnswer: part.rows
      .map((row) => {
        const selected = values[row.id];
        return `${row.item}: ${typeof selected === "number" ? row.options[selected] : "—"}`;
      })
      .join("، "),
    modelAnswer: part.modelAnswer,
    explanation: part.explanation,
    units,
  };
}

function gradeOrder(part: OrderPart, value: AnswerValue | undefined): PartResult {
  const order = Array.isArray(value) ? (value as number[]) : [];
  const blank = order.length === 0;
  const perItem = part.points / part.correctOrder.length;
  let earned = 0;
  part.correctOrder.forEach((correctIndex, position) => {
    if (order[position] === correctIndex) earned += perItem;
  });
  earned = score(earned);
  const studentOrder = order.map((index) => part.options[index]).filter(Boolean);
  const modelOrder = part.correctOrder.map((index) => part.options[index]);
  const units: UnitResult[] = part.correctOrder.map((correctIndex, position) => {
    const selectedIndex = order[position];
    const correct = selectedIndex === correctIndex;
    return {
      id: `${part.id}-${position}`,
      label: `الموضع ${position + 1}`,
      student: typeof selectedIndex === "number" ? part.options[selectedIndex] ?? "" : "",
      model: part.options[correctIndex],
      earned: correct ? score(perItem) : 0,
      points: score(perItem),
      status: statusFor(correct ? perItem : 0, perItem, typeof selectedIndex !== "number"),
    };
  });
  return {
    partId: part.id,
    label: part.label,
    earned,
    points: part.points,
    status: statusFor(earned, part.points, blank),
    studentAnswer: studentOrder.join(" ← "),
    modelAnswer: `${part.modelAnswer} (${modelOrder.join(" ← ")})`,
    explanation: part.explanation,
    units,
  };
}

function gradeShort(part: ShortPart, value: AnswerValue | undefined): PartResult {
  const text = typeof value === "string" ? value : "";
  const blank = text.trim().length === 0;
  const units: UnitResult[] = part.rubric.map((rubric, index) => {
    const met = requirementsMet(text, rubric.requirements);
    return {
      id: `${part.id}-rubric-${index}`,
      label: rubric.label,
      student: met ? "تحقّق المعيار" : "لم يتحقّق المعيار",
      model: rubric.requirements.map((group) => group[0]).join(" + "),
      earned: met ? rubric.points : 0,
      points: rubric.points,
      status: statusFor(met ? rubric.points : 0, rubric.points, blank),
    };
  });
  const earned = score(units.reduce((sum, unit) => sum + unit.earned, 0));
  return {
    partId: part.id,
    label: part.label,
    earned,
    points: part.points,
    status: statusFor(earned, part.points, blank),
    studentAnswer: text.trim(),
    modelAnswer: part.modelAnswer,
    explanation: part.explanation,
    units,
  };
}

function gradePart(part: Part, answer: AnswerValue | undefined): PartResult {
  switch (part.kind) {
    case "mcq":
      return gradeMcq(part, answer);
    case "multi":
      return gradeMulti(part, answer);
    case "tf":
      return gradeTf(part, answer);
    case "fields":
      return gradeFields(part, answer);
    case "match":
      return gradeMatch(part, answer);
    case "order":
      return gradeOrder(part, answer);
    case "short":
      return gradeShort(part, answer);
  }
}

export function gradeAll(answers: AnswerMap): QuestionResult[] {
  return QUESTIONS.map((question) => {
    const parts = question.parts.map((part) => gradePart(part, answers[part.id]));
    return {
      questionId: question.id,
      title: question.title,
      earned: score(parts.reduce((sum, part) => sum + part.earned, 0)),
      points: score(parts.reduce((sum, part) => sum + part.points, 0)),
      parts,
    };
  });
}

export function buildSubmission(
  studentName: string,
  answers: AnswerMap,
  attemptNumber: number,
): Submission {
  const questions = gradeAll(answers);
  const scoreValue = score(questions.reduce((sum, question) => sum + question.earned, 0));
  const total = score(questions.reduce((sum, question) => sum + question.points, 0));
  const parts = questions.flatMap((question) => question.parts);
  return {
    attemptNumber,
    studentName: studentName.trim(),
    score: scoreValue,
    total,
    percentage: total === 0 ? 0 : Math.round((scoreValue / total) * 1000) / 10,
    correct: parts.filter((part) => part.status === "correct").length,
    partial: parts.filter((part) => part.status === "partial").length,
    wrong: parts.filter((part) => part.status === "wrong").length,
    blank: parts.filter((part) => part.status === "blank").length,
    questions,
    answers,
  };
}

export function partHasAnswer(part: Part, value: AnswerValue | undefined): boolean {
  return hasAnswer(part, value);
}
