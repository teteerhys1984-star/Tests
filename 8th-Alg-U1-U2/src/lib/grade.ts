import {
  QUESTIONS,
  TOTAL_QUESTIONS,
  TOTAL_BRANCHES,
  MAX_SCORE,
  type OptionKey,
} from "@/data/questions";

/* ------------------------------------------------------------------ */
/* التخزين المحلي: محاولة الطالب + سجل المحاولات لمنطقة المعلم         */
/* لا يُخزَّن أي حقل «شعبة» ولا أي بيانات زمنية.                       */
/* ------------------------------------------------------------------ */

const STATE_KEY = "algebra8.state.v1";
const ATTEMPTS_KEY = "algebra8.attempts.v1";
const MUTED_KEY = "algebra8.muted.v1";
const TEACHER_KEY = "algebra8.teacher.v1";

export type Phase = "start" | "quiz" | "results";

/** answers[فهرس السؤال][فهرس الفرع] */
export type Answers = (OptionKey | null)[][];

export type QuizState = {
  phase: Phase;
  name: string;
  answers: Answers;
  current: number;
};

export type AttemptRecord = {
  name: string;
  answers: Answers;
  score: number;
  correct: number;
  wrong: number;
  skipped: number;
};

const isKey = (v: unknown): v is OptionKey => v === "1" || v === "2" || v === "3" || v === "4";

const emptyAnswers = (): Answers => QUESTIONS.map((q) => q.branches.map(() => null));

export function freshState(): QuizState {
  return { phase: "start", name: "", answers: emptyAnswers(), current: 0 };
}

export function loadState(): QuizState {
  try {
    const raw = localStorage.getItem(STATE_KEY);
    if (!raw) return freshState();
    const parsed = JSON.parse(raw) as Partial<QuizState>;
    const answers = emptyAnswers();
    if (Array.isArray(parsed.answers)) {
      answers.forEach((row, qi) => {
        const src = parsed.answers?.[qi];
        if (Array.isArray(src)) {
          row.forEach((_, bi) => {
            if (isKey(src[bi])) row[bi] = src[bi];
          });
        }
      });
    }
    return {
      phase: parsed.phase === "quiz" || parsed.phase === "results" ? parsed.phase : "start",
      name: typeof parsed.name === "string" ? parsed.name : "",
      answers,
      current:
        typeof parsed.current === "number"
          ? Math.min(Math.max(0, parsed.current), TOTAL_QUESTIONS - 1)
          : 0,
    };
  } catch {
    return freshState();
  }
}

export function saveState(s: QuizState) {
  try {
    localStorage.setItem(STATE_KEY, JSON.stringify(s));
  } catch {
    /* التخزين غير متاح */
  }
}

export function clearState() {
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

export function saveMuted(v: boolean) {
  try {
    localStorage.setItem(MUTED_KEY, v ? "1" : "0");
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

export function setTeacherUnlocked(v: boolean) {
  try {
    if (v) sessionStorage.setItem(TEACHER_KEY, "1");
    else sessionStorage.removeItem(TEACHER_KEY);
  } catch {
    /* ignore */
  }
}

export function loadAttempts(): AttemptRecord[] {
  try {
    const raw = localStorage.getItem(ATTEMPTS_KEY);
    if (!raw) return [];
    const arr = JSON.parse(raw) as AttemptRecord[];
    return Array.isArray(arr) ? arr : [];
  } catch {
    return [];
  }
}

export function pushAttempt(rec: AttemptRecord) {
  try {
    const list = loadAttempts();
    list.push(rec);
    localStorage.setItem(ATTEMPTS_KEY, JSON.stringify(list.slice(-200)));
  } catch {
    /* ignore */
  }
}

export function clearAttempts() {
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
};

export type QuestionResult = {
  questionId: number;
  branches: BranchResult[];
  correctBranches: number;
};

export type GradeResult = {
  score: number;
  percent: number;
  correct: number;
  wrong: number;
  skipped: number;
  total: number;
  perQuestion: QuestionResult[];
};

export function grade(answers: Answers): GradeResult {
  let correct = 0;
  let skipped = 0;

  const perQuestion = QUESTIONS.map((q, qi) => {
    const branches = q.branches.map((b, bi) => {
      const given = answers[qi]?.[bi] ?? null;
      const isSkipped = given === null;
      const isCorrect = given === b.answer;
      if (isCorrect) correct++;
      if (isSkipped) skipped++;
      return { key: b.key, given, correct: b.answer, isCorrect, isSkipped };
    });
    return {
      questionId: q.id,
      branches,
      correctBranches: branches.filter((x) => x.isCorrect).length,
    };
  });

  const total = TOTAL_BRANCHES;
  const wrong = total - correct - skipped;
  const score = Math.round((correct / total) * MAX_SCORE);

  return {
    score,
    percent: score,
    correct,
    wrong,
    skipped,
    total,
    perQuestion,
  };
}

/** عدد الأفرع المجابة في محاولة (للعرض أثناء الاختبار). */
export function countAnswered(answers: Answers): number {
  return answers.reduce((sum, row) => sum + row.filter((v) => v !== null).length, 0);
}

/** حالة السؤال في هامش الترقيم: مكتمل / جزئي / فارغ. */
export function questionFillState(answers: Answers, qi: number): "full" | "partial" | "empty" {
  const row = answers[qi] ?? [];
  const done = row.filter((v) => v !== null).length;
  if (done === 0) return "empty";
  if (done === row.length) return "full";
  return "partial";
}

/* --------------------------- تقرير TXT ----------------------------- */

export function buildReport(name: string, g: GradeResult): string {
  const lines: string[] = [];
  lines.push("========================================================");
  lines.push("              اختبار الجبر — الصف الثامن");
  lines.push("========================================================");
  lines.push(`اسم الطالب: ${name}`);
  lines.push(`العلامة النهائية: ${g.score} من ${MAX_SCORE}`);
  lines.push(`النسبة: ${g.percent}%`);
  lines.push(`الأفرع الصحيحة: ${g.correct} من ${g.total}`);
  lines.push(`الأفرع الخاطئة: ${g.wrong} من ${g.total}`);
  lines.push(`الأفرع غير المجابة: ${g.skipped} من ${g.total}`);
  lines.push("--------------------------------------------------------");
  lines.push("");

  QUESTIONS.forEach((q, qi) => {
    lines.push(`السؤال ${q.id}: ${plain(q.stem)}`);
    q.branches.forEach((b, bi) => {
      const p = g.perQuestion[qi].branches[bi];
      lines.push(`  الفرع ${b.key}) ${plain(b.prompt)}`);
      b.choices.forEach((c) => {
        const mark = c.key === b.answer ? "   <- الصحيحة" : "";
        lines.push(`     ${c.key}) ${plain(c.text)}${mark}`);
      });
      lines.push(
        `     إجابة الطالب: ${p.given ?? "لم يُجب"} | الإجابة الصحيحة: ${p.correct} | ${
          p.isCorrect ? "صحيحة" : p.isSkipped ? "لم تُجب" : "خاطئة"
        }`
      );
      lines.push("     الحل:");
      b.steps.forEach((s, idx) => lines.push(`       ${idx + 1}. ${plain(s)}`));
      lines.push(`     التعليل: ${plain(b.rationale)}`);
    });
    lines.push("");
  });

  lines.push("========================================================");
  return lines.join("\n");
}

export function downloadReport(name: string, g: GradeResult) {
  const safe = name.replace(/[\\/:*?"<>|]+/g, "").trim() || "طالب";
  const blob = new Blob(["\uFEFF" + buildReport(name, g)], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `تقرير-اختبار-الجبر-${safe}.txt`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

/* تحويل خفيف حتى لا يظهر LaTeX خام في التقرير النصي */
function plain(text: string): string {
  return text.replace(/\$([^$]+)\$/g, (_, t: string) => expr(t));
}

function expr(t: string): string {
  let s = t;
  for (let i = 0; i < 4; i++) {
    s = s.replace(/\\d?frac\{([^{}]+)\}\{([^{}]+)\}/g, "($1)/($2)");
    s = s.replace(/\\sqrt\{([^{}]+)\}/g, "√($1)");
  }
  return s
    .replace(/\\left|\\right/g, "")
    .replace(/\\times/g, "×")
    .replace(/\\div/g, "÷")
    .replace(/\\cdot/g, "·")
    .replace(/\\leqslant|\\leq/g, "≤")
    .replace(/\\geqslant|\\geq/g, "≥")
    .replace(/\^\{([^{}]+)\}/g, "^$1")
    .replace(/_\{([^{}]+)\}/g, "_$1")
    .replace(/[{}]/g, "")
    .replace(/\\,/g, " ");
}
