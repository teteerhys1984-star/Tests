import {
  QUESTIONS,
  TOTAL_QUESTIONS,
  TOTAL_BRANCHES,
  MAX_SCORE,
  type OptionKey,
} from "@/data/questions";
import { EXAM_ID, EXAM_TITLE } from "@/config";
import { lessonTitlesForQuestion, lessonTotals } from "@/data/lessons";

/* ------------------------------------------------------------------ */
/* التخزين المحلي معزول بالكامل بمعرّف هذا الاختبار.                   */
/* ------------------------------------------------------------------ */

const PREFIX = `${EXAM_ID}:`;
export const STORAGE_KEYS = {
  state: `${PREFIX}state-v1`,
  attempts: `${PREFIX}attempts-v1`,
  muted: `${PREFIX}muted-v1`,
  teacher: `${PREFIX}teacher-v1`,
} as const;
const STATE_KEY = STORAGE_KEYS.state;
const ATTEMPTS_KEY = STORAGE_KEYS.attempts;
const MUTED_KEY = STORAGE_KEYS.muted;
const TEACHER_KEY = STORAGE_KEYS.teacher;

export type Phase = "start" | "quiz" | "review" | "results";
export type SendStatus = "idle" | "sending" | "success" | "failed";

/** answers[فهرس السؤال][فهرس الفرع] */
export type Answers = (OptionKey | null)[][];

export type QuizState = {
  phase: Phase;
  name: string;
  answers: Answers;
  current: number;
  startedAt: number | null;
  submittedAt: number | null;
  attemptId: string | null;
  sendStatus: SendStatus;
};

export type AttemptRecord = {
  attemptId: string;
  name: string;
  answers: Answers;
  score: number;
  rawScore: number;
  percent: number;
  correct: number;
  wrong: number;
  skipped: number;
  startedAt: number;
  submittedAt: number;
  elapsedSec: number;
};

export const POINTS_PER_BRANCH = MAX_SCORE / TOTAL_BRANCHES;

const isKey = (value: unknown): value is OptionKey =>
  value === "1" || value === "2" || value === "3" || value === "4";

const emptyAnswers = (): Answers => QUESTIONS.map((question) => question.branches.map(() => null));

function cleanAnswers(value: unknown): Answers {
  const answers = emptyAnswers();
  if (!Array.isArray(value)) return answers;
  answers.forEach((row, qi) => {
    const sourceRow = value[qi];
    if (!Array.isArray(sourceRow)) return;
    row.forEach((_, bi) => {
      if (isKey(sourceRow[bi])) row[bi] = sourceRow[bi];
    });
  });
  return answers;
}

export function freshState(): QuizState {
  return {
    phase: "start",
    name: "",
    answers: emptyAnswers(),
    current: 0,
    startedAt: null,
    submittedAt: null,
    attemptId: null,
    sendStatus: "idle",
  };
}

export function loadState(): QuizState {
  try {
    const raw = localStorage.getItem(STATE_KEY);
    if (!raw) return freshState();
    const parsed = JSON.parse(raw) as Partial<QuizState>;
    const phase: Phase =
      parsed.phase === "quiz" || parsed.phase === "review" || parsed.phase === "results"
        ? parsed.phase
        : "start";
    const sendStatus: SendStatus =
      parsed.sendStatus === "sending" || parsed.sendStatus === "success" || parsed.sendStatus === "failed"
        ? parsed.sendStatus === "sending"
          ? "failed"
          : parsed.sendStatus
        : "idle";
    return {
      phase,
      name: typeof parsed.name === "string" ? parsed.name : "",
      answers: cleanAnswers(parsed.answers),
      current:
        typeof parsed.current === "number"
          ? Math.min(Math.max(0, Math.trunc(parsed.current)), TOTAL_QUESTIONS - 1)
          : 0,
      startedAt: typeof parsed.startedAt === "number" && Number.isFinite(parsed.startedAt) ? parsed.startedAt : null,
      submittedAt:
        typeof parsed.submittedAt === "number" && Number.isFinite(parsed.submittedAt) ? parsed.submittedAt : null,
      attemptId: typeof parsed.attemptId === "string" && parsed.attemptId ? parsed.attemptId : null,
      sendStatus,
    };
  } catch {
    return freshState();
  }
}

export function saveState(state: QuizState): void {
  try {
    localStorage.setItem(STATE_KEY, JSON.stringify(state));
  } catch {
    /* التخزين غير متاح أو ممتلئ؛ تبقى الواجهة قابلة للاستخدام. */
  }
}

export function clearState(): void {
  try {
    localStorage.removeItem(STATE_KEY);
  } catch {
    /* ignore */
  }
}

export function loadMuted(): boolean {
  try {
    return localStorage.getItem(MUTED_KEY) === "1";
  } catch {
    return false;
  }
}

export function saveMuted(value: boolean): void {
  try {
    localStorage.setItem(MUTED_KEY, value ? "1" : "0");
  } catch {
    /* ignore */
  }
}

export function isTeacherUnlocked(): boolean {
  try {
    return sessionStorage.getItem(TEACHER_KEY) === "1";
  } catch {
    return false;
  }
}

export function setTeacherUnlocked(value: boolean): void {
  try {
    if (value) sessionStorage.setItem(TEACHER_KEY, "1");
    else sessionStorage.removeItem(TEACHER_KEY);
  } catch {
    /* ignore */
  }
}

export function loadAttempts(): AttemptRecord[] {
  try {
    const raw = localStorage.getItem(ATTEMPTS_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item): item is AttemptRecord => {
      if (typeof item !== "object" || item === null) return false;
      const record = item as Partial<AttemptRecord>;
      return (
        typeof record.attemptId === "string" &&
        typeof record.name === "string" &&
        typeof record.score === "number" &&
        Array.isArray(record.answers)
      );
    });
  } catch {
    return [];
  }
}

export function pushAttempt(record: AttemptRecord): void {
  try {
    const list = loadAttempts();
    const existing = list.findIndex((item) => item.attemptId === record.attemptId);
    const next =
      existing < 0
        ? [...list, record]
        : list.map((item, index) => (index === existing ? record : item));
    localStorage.setItem(ATTEMPTS_KEY, JSON.stringify(next.slice(-200)));
  } catch {
    /* ignore */
  }
}

export function clearAttempts(): void {
  try {
    localStorage.removeItem(ATTEMPTS_KEY);
  } catch {
    /* ignore */
  }
}

/* ------------------------------ التصحيح ---------------------------- */

export type BranchResult = {
  key: string;
  given: OptionKey | null;
  correct: OptionKey;
  isCorrect: boolean;
  isSkipped: boolean;
  awarded: number;
  max: number;
};

export type QuestionResult = {
  questionId: number;
  branches: BranchResult[];
  correctBranches: number;
  awarded: number;
  max: number;
};

export type GradeResult = {
  /** علامة المصدر المعروضة: round(correct / 30 × 100). */
  score: number;
  /** النقاط المكافئة قبل تقريب العلامة النهائية، إلى منزلتين عشريتين. */
  rawScore: number;
  /** النسبة قبل تقريب العلامة النهائية، إلى منزلة عشرية واحدة. */
  percent: number;
  correct: number;
  wrong: number;
  skipped: number;
  partial: number;
  total: number;
  perQuestion: QuestionResult[];
};

const round2 = (value: number) => Math.round((value + Number.EPSILON) * 100) / 100;

export function grade(answers: Answers): GradeResult {
  let correct = 0;
  let skipped = 0;

  const perQuestion = QUESTIONS.map((question, qi) => {
    const branches = question.branches.map((branch, bi) => {
      const given = answers[qi]?.[bi] ?? null;
      const isSkipped = given === null;
      const isCorrect = given === branch.answer;
      if (isCorrect) correct++;
      if (isSkipped) skipped++;
      return {
        key: branch.key,
        given,
        correct: branch.answer,
        isCorrect,
        isSkipped,
        awarded: isCorrect ? POINTS_PER_BRANCH : 0,
        max: POINTS_PER_BRANCH,
      };
    });
    return {
      questionId: question.id,
      branches,
      correctBranches: branches.filter((branch) => branch.isCorrect).length,
      awarded: round2(branches.reduce((sum, branch) => sum + branch.awarded, 0)),
      max: round2(branches.reduce((sum, branch) => sum + branch.max, 0)),
    };
  });

  const total = TOTAL_BRANCHES;
  const wrong = total - correct - skipped;
  const rawScore = round2((correct / total) * MAX_SCORE);
  const score = Math.round((correct / total) * MAX_SCORE);
  const percent = Math.round((correct / total) * 1000) / 10;

  return { score, rawScore, percent, correct, wrong, skipped, partial: 0, total, perQuestion };
}

export function gradeLabel(percentage: number): string {
  if (percentage >= 95) return "ممتاز";
  if (percentage >= 85) return "جيد جداً";
  if (percentage >= 75) return "جيد";
  if (percentage >= 65) return "مقبول";
  if (percentage >= 50) return "ضعيف";
  return "يحتاج إلى دعم";
}

/** عدد الأفرع المجابة في محاولة (للعرض أثناء الاختبار). */
export function countAnswered(answers: Answers): number {
  return answers.reduce((sum, row) => sum + row.filter((value) => value !== null).length, 0);
}

/** حالة السؤال في هامش الترقيم: مكتمل / جزئي / فارغ. */
export function questionFillState(answers: Answers, questionIndex: number): "full" | "partial" | "empty" {
  const row = answers[questionIndex] ?? [];
  const done = row.filter((value) => value !== null).length;
  if (done === 0) return "empty";
  if (done === row.length) return "full";
  return "partial";
}

/** عرض علامة موزونة بوحدات الأثلاث من دون الإيحاء بأن كل فرع يساوي 3 نقاط. */
export function formatPoints(value: number): string {
  const thirds = Math.round((value * 3) / 10);
  const exactThirds = (thirds * 10) / 3;
  if (Math.abs(value - exactThirds) < 0.006) {
    if (thirds === 0) return "0";
    const whole = Math.floor((thirds * 10) / 3);
    const remainder = (thirds * 10) % 3;
    return `${whole}${remainder === 1 ? "⅓" : remainder === 2 ? "⅔" : ""}`;
  }
  return String(round2(value));
}

/* --------------------------- تقرير TXT ----------------------------- */

export type ReportMeta = Pick<AttemptRecord, "startedAt" | "submittedAt" | "elapsedSec">;

export function buildReport(
  name: string,
  result: GradeResult,
  answers: Answers,
  meta?: ReportMeta,
): string {
  const lines: string[] = [];
  lines.push("=".repeat(64));
  lines.push(EXAM_TITLE);
  lines.push("اختبار الجبر — الصف الثامن — الفصل الأول — الرياضيات");
  lines.push("=".repeat(64));
  lines.push(`اسم الطالب: ${name}`);
  lines.push(`عدد الأسئلة الرئيسية: ${TOTAL_QUESTIONS}`);
  lines.push(`عدد الفروع المقوّمة: ${TOTAL_BRANCHES}`);
  lines.push(`مجموع العلامات في المصدر: ${MAX_SCORE}`);
  if (meta) {
    lines.push(`بداية الاختبار (UTC): ${new Date(meta.startedAt).toISOString()}`);
    lines.push(`تسليم الاختبار (UTC): ${new Date(meta.submittedAt).toISOString()}`);
    lines.push(`المدة المنقضية بالثواني: ${Math.max(0, Math.floor(meta.elapsedSec))}`);
  }
  lines.push("-".repeat(64));
  lines.push(`العلامة النهائية بعد التقريب: ${result.score} من ${MAX_SCORE}`);
  lines.push(`النقاط الموزونة قبل التقريب: ${formatPoints(result.rawScore)} من ${MAX_SCORE}`);
  lines.push(`النقاط الموزونة رقمياً قبل التقريب: ${result.rawScore.toFixed(2)} من ${MAX_SCORE}`);
  lines.push(`النسبة قبل تقريب العلامة: ${result.percent}%`);
  lines.push(`التقدير: ${gradeLabel(result.percent)}`);
  lines.push(`الفروع الصحيحة: ${result.correct} من ${result.total}`);
  lines.push(`الفروع الخاطئة: ${result.wrong} من ${result.total}`);
  lines.push(`الفروع الجزئية: ${result.partial} من ${result.total}`);
  lines.push(`الفروع غير المجابة: ${result.skipped} من ${result.total}`);
  lines.push(`أسئلة صحيحة بالكامل: ${result.perQuestion.filter((question) => question.correctBranches === question.branches.length).length}`);
  lines.push(`أسئلة صحيحة جزئياً: ${result.perQuestion.filter((question) => question.correctBranches > 0 && question.correctBranches < question.branches.length).length}`);
  lines.push(`أسئلة بلا فرع صحيح: ${result.perQuestion.filter((question) => question.correctBranches === 0).length}`);
  lines.push("وزن الفرع الواحد = 100 ÷ 30 = 3⅓ نقطة؛ وتُقرّب العلامة النهائية إلى أقرب عدد صحيح وفق المصدر.");
  lines.push("");
  lines.push("توزيع العلامات حسب الدروس المرجعية:");
  lines.push("الأسئلة المشتركة تظهر في كل درس مرجعي، لذلك لا تُجمع هذه الأسطر للحصول على العلامة النهائية.");
  for (const lesson of lessonTotals(answers)) {
    lines.push(`  - ${lesson.title}: ${lesson.awarded.toFixed(2)} / ${lesson.max.toFixed(2)} (${formatPoints(lesson.awarded)} / ${formatPoints(lesson.max)})`);
  }
  lines.push(`المجموع النهائي دون تكرار العلامات المشتركة: ${result.score} / ${MAX_SCORE}`);

  QUESTIONS.forEach((question, qi) => {
    const questionResult = result.perQuestion[qi];
    lines.push("");
    lines.push("-".repeat(64));
    lines.push(`السؤال ${question.id}: ${plain(question.stem)}`);
    lines.push(`  نتيجة السؤال: ${formatPoints(questionResult.awarded)} / ${formatPoints(questionResult.max)}`);
    lines.push(`  مرجع الوحدة: ${question.unit}`);
    lines.push(`  مرجع الدرس: ${question.lesson}`);
    lines.push(`  مراجع توزيع الدروس: ${lessonTitlesForQuestion(question.id).join(" + ")}`);
    lines.push(`  مستوى الصعوبة: ${question.difficulty}`);
    question.branches.forEach((branch, bi) => {
      const branchResult = questionResult.branches[bi];
      lines.push(`  الفرع (${branch.key}) — ${branchResult.awarded.toFixed(6)} / ${branchResult.max.toFixed(6)} نقطة (${formatPoints(branchResult.awarded)} / ${formatPoints(branchResult.max)}) — ${statusText(branchResult)}`);
      lines.push(`    المطلوب: ${plain(branch.prompt)}`);
      lines.push("    الخيارات:");
      for (const choice of branch.choices) {
        const marks = [
          choice.key === branch.answer ? "الإجابة الصحيحة" : "",
          choice.key === branchResult.given ? "إجابة الطالب" : "",
        ].filter(Boolean);
        lines.push(`      ${choice.key}) ${plain(choice.text)}${marks.length ? ` — ${marks.join("، ")}` : ""}`);
      }
      lines.push(
        `    إجابة الطالب: ${branchResult.given === null ? "لم يُجب" : `${branchResult.given} — ${plain(branch.choices.find((choice) => choice.key === branchResult.given)!.text)}`}`,
      );
      lines.push(`    الإجابة الصحيحة: ${branch.answer} — ${plain(branch.choices.find((choice) => choice.key === branch.answer)!.text)}`);
      lines.push("    الحل:");
      branch.steps.forEach((step, index) => lines.push(`      ${index + 1}. ${plain(step)}`));
      lines.push(`    التعليل: ${plain(branch.rationale)}`);
    });
  });

  lines.push("");
  lines.push("=".repeat(64));
  lines.push("أُنشئ هذا التقرير محلياً داخل المتصفح. حالة إرسال النتيجة منفصلة وتُعرض بحسب تأكيد الخادم.");
  lines.push("=".repeat(64));
  return lines.join("\r\n");
}

function statusText(branch: BranchResult): string {
  if (branch.isSkipped) return "لم يُجب";
  return branch.isCorrect ? "إجابة صحيحة" : "إجابة خاطئة";
}

/** تحويل خفيف للرياضيات حتى لا يظهر LaTeX خام في التقرير النصي. */
export function plain(text: string): string {
  return text.replace(/\$([^$]+)\$/g, (_match, expression: string) => plainExpression(expression));
}

function plainExpression(expression: string): string {
  let value = expression;
  for (let index = 0; index < 5; index++) {
    value = value.replace(/\\d?frac\{([^{}]+)\}\{([^{}]+)\}/g, "($1)/($2)");
    value = value.replace(/\\sqrt\{([^{}]+)\}/g, "√($1)");
  }
  return value
    .replace(/\\left|\\right/g, "")
    .replace(/\\times/g, "×")
    .replace(/\\div/g, "÷")
    .replace(/\\cdot/g, "·")
    .replace(/\\leqslant|\\leq/g, "≤")
    .replace(/\\geqslant|\\geq/g, "≥")
    .replace(/\\neq/g, "≠")
    .replace(/\\in/g, "∈")
    .replace(/\^\{([^{}]+)\}/g, "^$1")
    .replace(/_\{([^{}]+)\}/g, "_$1")
    .replace(/[{}]/g, "")
    .replace(/\\,/g, " ")
    .replace(/\\;/g, " ");
}

export function downloadReport(
  name: string,
  result: GradeResult,
  answers: Answers,
  meta?: ReportMeta,
): void {
  const safe = name.replace(/[\\/:*?"<>|]+/g, "").trim() || "طالب";
  const blob = new Blob(["\uFEFF" + buildReport(name, result, answers, meta)], {
    type: "text/plain;charset=utf-8",
  });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `تقرير-اختبار-الجبر-${safe}.txt`;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}
