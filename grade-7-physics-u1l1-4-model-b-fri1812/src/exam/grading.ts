import { QUESTIONS } from "./index";
import type {
  AnswerMap,
  AnswerValue,
  Branch,
  BranchGrade,
  ExamGrade,
  GradeBreakdown,
} from "./types";

const arabicDigits = "٠١٢٣٤٥٦٧٨٩";
const persianDigits = "۰۱۲۳۴۵۶۷۸۹";

export function normalizeDigits(value: string): string {
  return value
    .replace(/[٠-٩]/g, (digit) => String(arabicDigits.indexOf(digit)))
    .replace(/[۰-۹]/g, (digit) => String(persianDigits.indexOf(digit)))
    .replace(/٫/g, ".")
    .replace(/،/g, ".");
}

export function normalizeMath(value: string): string {
  return normalizeDigits(value)
    .toLowerCase()
    .replace(/\\left|\\right/g, "")
    .replace(/\\times|\\cdot/g, "*")
    .replace(/\\div/g, "/")
    .replace(/[×x]/g, "*")
    .replace(/÷/g, "/")
    .replace(/[−–—]/g, "-")
    .replace(/\\mathrm\{([^}]*)\}/g, "$1")
    .replace(/\\text\{([^}]*)\}/g, "$1")
    .replace(/\\frac\{([^}]*)\}\{([^}]*)\}/g, "($1)/($2)")
    .replace(/[\\{}\s_]/g, "")
    .replace(/²/g, "^2");
}

export function extractNumbers(value: string): number[] {
  const normalized = normalizeDigits(value).replace(/٫/g, ".");
  return (normalized.match(/-?\d+(?:\.\d+)?/g) ?? []).map(Number).filter(Number.isFinite);
}

export function evaluateNumeric(value: string): number | null {
  let normalized = normalizeDigits(value)
    .trim()
    .replace(/[×x]/gi, "*")
    .replace(/÷/g, "/")
    .replace(/[−–—]/g, "-")
    .replace(/\\frac\{(-?[\d.]+)\}\{(-?[\d.]+)\}/g, "($1)/($2)")
    .replace(/\\times/g, "*")
    .replace(/\\div/g, "/");
  const equalsParts = normalized.split("=");
  if (equalsParts.length > 1) normalized = equalsParts[equalsParts.length - 1];
  const match = normalized.match(/[-+()\d.\s*/]+/g)?.find((part) => /\d/.test(part));
  if (!match) return null;
  const expression = match.replace(/\s/g, "").replace(/\.$/, "");
  if (!/^[-+()\d.*/]+$/.test(expression) || !/\d/.test(expression)) return null;
  if (!/[+\-*/]/.test(expression.slice(1))) return Number(expression);
  try {
    const result = Function(`"use strict"; return (${expression});`)() as number;
    return Number.isFinite(result) ? result : null;
  } catch {
    return null;
  }
}

function closeNumber(actual: number | null, expected: number, tolerance = 0.001): boolean {
  return actual !== null && Math.abs(actual - expected) <= Math.max(tolerance, Math.abs(expected) * 0.0001);
}

function hasFormula(answer: string, accepted: string[]): boolean {
  const normalized = normalizeMath(answer);
  if (!normalized) return false;
  const simplified = normalized.replace(/[()]/g, "");
  return accepted.some((candidate) => {
    const target = normalizeMath(candidate);
    const simpleTarget = target.replace(/[()]/g, "");
    return normalized === target || normalized.includes(target) || simplified.includes(simpleTarget);
  });
}

function hasSubstitution(answer: string, numbers: number[], operators: string[]): boolean {
  const normalized = normalizeMath(answer);
  if (!normalized) return false;
  const actualNumbers = extractNumbers(normalized).map(Math.abs);
  const valuesPresent = numbers.every((expected) => actualNumbers.some((actual) => closeNumber(actual, Math.abs(expected), 0.00001)));
  const operatorsPresent = operators.every((operator) => normalized.includes(operator));
  return valuesPresent && operatorsPresent;
}

function isBlank(value: unknown): boolean {
  return value === undefined || value === null || String(value).trim() === "";
}

export function isBranchAnswered(branch: Branch, answer?: AnswerValue): boolean {
  if (!answer) return false;
  switch (branch.kind) {
    case "mcq":
      return !isBlank(answer.choice);
    case "cloze":
      return Object.values(answer.blanks ?? {}).some((value) => !isBlank(value));
    case "tf":
      return answer.boolean !== undefined || !isBlank(answer.correction);
    case "vector":
      return !isBlank(answer.direction) || (answer.length ?? 0) > 0;
    case "calculation":
      return [answer.law, answer.substitution, answer.result, answer.unit, answer.direction].some((value) => !isBlank(value));
  }
}

export function isBranchComplete(branch: Branch, answer?: AnswerValue): boolean {
  if (!answer) return false;
  switch (branch.kind) {
    case "mcq":
      return !isBlank(answer.choice);
    case "cloze":
      return (branch.blanks ?? []).every((item) => !isBlank(answer.blanks?.[item.id]));
    case "tf":
      return answer.boolean !== undefined && (branch.correctBoolean || !isBlank(answer.correction));
    case "vector":
      return !isBlank(answer.direction) && (answer.length ?? 0) > 0;
    case "calculation":
      return (
        !isBlank(answer.law) &&
        !isBlank(answer.substitution) &&
        !isBlank(answer.result) &&
        !isBlank(answer.unit) &&
        (!branch.calc?.expectedDirection || !isBlank(answer.direction))
      );
  }
}

function roundHalf(value: number): number {
  return Math.round(value * 2) / 2;
}

function gradeCalculation(branch: Branch, answer: AnswerValue): GradeBreakdown[] {
  const spec = branch.calc!;
  const lawOk = hasFormula(answer.law ?? "", spec.formulaAccept);
  const substitutionOk = hasSubstitution(answer.substitution ?? "", spec.substitutionNumbers, spec.substitutionOperators);
  const valueOk = closeNumber(evaluateNumeric(answer.result ?? ""), spec.expectedValue, spec.tolerance);
  const unitOk = answer.unit === spec.expectedUnit;
  const directionOk = !spec.expectedDirection || answer.direction === spec.expectedDirection;

  if (branch.marks === 3) {
    return [
      { item: "القانون أو العلاقة", earned: lawOk ? 1 : 0, max: 1 },
      { item: "التعويض بالمعطيات", earned: substitutionOk ? 0.5 : 0, max: 0.5 },
      { item: "القيمة العددية", earned: valueOk ? 1 : 0, max: 1 },
      { item: "الوحدة", earned: unitOk ? 0.5 : 0, max: 0.5 },
    ];
  }
  if (spec.expectedDirection) {
    return [
      { item: "القانون أو العلاقة", earned: lawOk ? 1 : 0, max: 1 },
      { item: "التعويض بالمعطيات", earned: substitutionOk ? 1 : 0, max: 1 },
      { item: "القيمة العددية", earned: valueOk ? 1 : 0, max: 1 },
      { item: "الوحدة", earned: unitOk ? 0.5 : 0, max: 0.5 },
      { item: "الجهة المطلوبة", earned: directionOk ? 0.5 : 0, max: 0.5 },
    ];
  }
  return [
    { item: "القانون أو العلاقة", earned: lawOk ? 1 : 0, max: 1 },
    { item: "التعويض بالمعطيات", earned: substitutionOk ? 1 : 0, max: 1 },
    { item: "القيمة العددية", earned: valueOk ? 1 : 0, max: 1 },
    { item: "الوحدة", earned: unitOk ? 1 : 0, max: 1 },
  ];
}

export function gradeBranch(branch: Branch, answer: AnswerValue = {}): BranchGrade {
  let breakdown: GradeBreakdown[] = [];
  if (branch.kind === "calculation") {
    breakdown = gradeCalculation(branch, answer);
  } else if (branch.kind === "mcq") {
    const ok = answer.choice === branch.correctOption;
    breakdown = [{ item: "الاختيار الصحيح", earned: ok ? branch.marks : 0, max: branch.marks }];
  } else if (branch.kind === "cloze") {
    const perBlank = branch.marks / (branch.blanks?.length ?? 1);
    breakdown = (branch.blanks ?? []).map((item, index) => {
      const ok = item.accepted.includes(answer.blanks?.[item.id] ?? "");
      return { item: `الفراغ ${index + 1}`, earned: ok ? perBlank : 0, max: perBlank };
    });
  } else if (branch.kind === "tf") {
    const judgmentOk = answer.boolean === branch.correctBoolean;
    const correctionOk = branch.correctBoolean || branch.acceptedCorrection?.includes(answer.correction ?? "");
    breakdown = branch.correctBoolean
      ? [{ item: "الحكم الصحيح", earned: judgmentOk ? branch.marks : 0, max: branch.marks }]
      : [
          { item: "الحكم على العبارة", earned: judgmentOk ? 1 : 0, max: 1 },
          { item: "تصحيح العبارة", earned: correctionOk && judgmentOk ? branch.marks - 1 : 0, max: branch.marks - 1 },
        ];
  } else if (branch.kind === "vector") {
    const spec = branch.vector!;
    const directionOk = answer.direction === spec.expectedDirection;
    const lengthOk = closeNumber(answer.length ?? null, spec.expectedLength, 0.01);
    breakdown = [
      { item: "جهة الشعاع", earned: directionOk ? 1.5 : 0, max: 1.5 },
      { item: "الطول وفق مقياس الرسم", earned: lengthOk ? 1.5 : 0, max: 1.5 },
    ];
  }
  const earned = roundHalf(Math.min(branch.marks, breakdown.reduce((sum, line) => sum + line.earned, 0)));
  return {
    branchId: branch.id,
    questionId: branch.id.slice(0, branch.id.search(/[a-z]/)),
    earned,
    max: branch.marks,
    answered: isBranchAnswered(branch, answer),
    fullyCorrect: Math.abs(earned - branch.marks) < 0.0001,
    breakdown,
  };
}

export function gradeExam(answers: AnswerMap): ExamGrade {
  const questions = QUESTIONS.map((question) => {
    const branches = question.branches.map((branch) => gradeBranch(branch, answers[branch.id]));
    return {
      questionId: question.id,
      earned: roundHalf(branches.reduce((sum, grade) => sum + grade.earned, 0)),
      max: branches.reduce((sum, branch) => sum + branch.max, 0),
      branches,
    };
  });
  const flat = questions.flatMap((question) => question.branches);
  return {
    score: roundHalf(questions.reduce((sum, question) => sum + question.earned, 0)),
    max: 100,
    correct: flat.filter((grade) => grade.fullyCorrect).length,
    wrong: flat.filter((grade) => grade.answered && !grade.fullyCorrect).length,
    unanswered: flat.filter((grade) => !grade.answered).length,
    questions,
  };
}

export function formatMarks(value: number): string {
  return Number.isInteger(value) ? String(value) : value.toFixed(1);
}

export function getBranchGrade(grade: ExamGrade, branchId: string): BranchGrade | undefined {
  return grade.questions.flatMap((question) => question.branches).find((item) => item.branchId === branchId);
}

export function buildReferenceAnswers(): AnswerMap {
  const answers: AnswerMap = {};
  for (const question of QUESTIONS) {
    for (const branch of question.branches) {
      if (branch.kind === "mcq") answers[branch.id] = { choice: branch.correctOption };
      if (branch.kind === "cloze") {
        answers[branch.id] = { blanks: Object.fromEntries((branch.blanks ?? []).map((item) => [item.id, item.accepted[0]])) };
      }
      if (branch.kind === "tf") {
        answers[branch.id] = { boolean: branch.correctBoolean, correction: branch.acceptedCorrection?.[0] };
      }
      if (branch.kind === "vector") {
        answers[branch.id] = { direction: branch.vector!.expectedDirection, length: branch.vector!.expectedLength };
      }
      if (branch.kind === "calculation") {
        const spec = branch.calc!;
        answers[branch.id] = {
          law: spec.formulaAccept[0],
          substitution: spec.substitutionNumbers.join(spec.substitutionOperators[0] ?? ""),
          result: String(spec.expectedValue),
          unit: spec.expectedUnit,
          direction: spec.expectedDirection,
        };
      }
    }
  }
  return answers;
}

export function runGradingAudit(): { label: string; ok: boolean; detail: string }[] {
  const referenceGrade = gradeExam(buildReferenceAnswers());
  const emptyGrade = gradeExam({});
  const equivalentGrade = gradeExam({
    q5c: { law: "1m/s = 3.6km/h", substitution: "12 × 3.6", result: "216/5", unit: "km/h" },
    q6b: { law: "W_2 = -(F_2 × d)", substitution: "-(10 × 4)", result: "-(10 × 4)", unit: "J" },
  });
  const q5c = getBranchGrade(equivalentGrade, "q5c");
  const q6b = getBranchGrade(equivalentGrade, "q6b");
  return [
    {
      label: "مفتاح الإجابة المرجعي",
      ok: referenceGrade.score === 100 && referenceGrade.correct === 30 && referenceGrade.wrong === 0 && referenceGrade.unanswered === 0,
      detail: `النتيجة الفعلية للإجابات المرجعية: ${referenceGrade.score}/100، والفروع الكاملة: ${referenceGrade.correct}/30`,
    },
    {
      label: "حالة عدم الإجابة",
      ok: emptyGrade.score === 0 && emptyGrade.unanswered === 30 && emptyGrade.wrong === 0,
      detail: `عند غياب الإجابات: ${emptyGrade.unanswered} فرعاً غير مجاب، والعلامة ${emptyGrade.score}`,
    },
    {
      label: "الصيغ المكافئة والعمل السالب",
      ok: q5c?.fullyCorrect === true && q6b?.fullyCorrect === true,
      detail: `اختبار الكسر والتحويل: ${q5c?.earned ?? 0}/4، واختبار الأقواس والإشارة السالبة: ${q6b?.earned ?? 0}/4`,
    },
  ];
}

export const GRADING_SELF_AUDIT = runGradingAudit();
