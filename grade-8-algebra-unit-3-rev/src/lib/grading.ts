import {
  QUESTIONS,
  TOTAL_MARKS,
  type Letter,
  type Question,
} from "../data/exam";

/* ------------------------------------------------------------------ */
/* تطبيع النصوص الرياضية المكتوبة يدوياً                                */
/* ------------------------------------------------------------------ */

const AR_DIGITS = /[\u0660-\u0669]/g;
const FA_DIGITS = /[\u06F0-\u06F9]/g;
const SUPS: Record<string, string> = {
  "⁰": "0",
  "¹": "1",
  "²": "2",
  "³": "3",
  "⁴": "4",
  "⁵": "5",
  "⁶": "6",
  "⁷": "7",
  "⁸": "8",
  "⁹": "9",
};

export function canon(input: unknown, star: "x" | ""): string {
  let s = String(input ?? "").toLowerCase().trim();
  s = s.replace(AR_DIGITS, (d) => String(d.charCodeAt(0) - 0x0660));
  s = s.replace(FA_DIGITS, (d) => String(d.charCodeAt(0) - 0x06f0));
  // الأرقام المرتفعة (²، ¹² …) تتحول إلى صيغة الأس: ^2 ، ^12
  s = s.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, (run) => {
    const digits = Array.from(run).map((c) => SUPS[c] ?? "").join("");
    return digits ? `^${digits}` : "";
  });
  s = s.replace(/\*\*/g, "^");
  s = s.replace(/[{}\s]/g, "");
  s = s.replace(/\\text|\\mathrm|\\left|\\right|\\displaystyle/g, "");
  s = s.replace(/[−–]/g, "-");
  s = s.replace(/[×·⋅]/g, "x");
  s = star === "x" ? s.replace(/\*/g, "x") : s.replace(/\*/g, "");
  s = s.replace(/[÷:]/g, "/");
  s = s.replace(/^[=≈]+/, "");
  s = s.replace(/\.+$/, "");
  // إزالة الوحدات الظاهرة في نهاية الإجابة
  s = s.replace(/(cm\^?[23]?|سم[²³23]?)$/g, "");
  // إزالة الأقواس المحيطة
  s = s.replace(/^\(+/, "").replace(/\)+$/, "");
  return s;
}

export function forms(input: unknown): string[] {
  const a = canon(input, "x");
  const b = canon(input, "");
  return a === b ? [a] : [a, b];
}

/** مطابقة إجابة طالب مع صيغ مقبولة */
export function acceptsAnswer(student: unknown, accepts: string[]): boolean {
  const st = forms(student).filter(Boolean);
  if (!st.length) return false;
  return accepts.some((acc) =>
    forms(acc)
      .filter(Boolean)
      .some((v) => st.includes(v)),
  );
}

/** مطابقة نص خطوات الحل مع رمز/عبارة من معايير التصحيح */
export function matchesStep(student: unknown, token: string): boolean {
  const st = forms(student).filter((x) => x.length > 0);
  if (!st.length) return false;
  const tv = forms(token).filter((x) => x.length > 0);
  return st.some((a) => tv.some((b) => a.includes(b)));
}

export const isFilled = (v: unknown) => forms(v).some(Boolean);

/* ------------------------------------------------------------------ */
/* بنية الإجابات المحفوظة                                               */
/* ------------------------------------------------------------------ */

export interface Answers {
  name: string;
  started: boolean;
  current: number;
  mcq: Record<number, Letter | undefined>;
  fill: Record<number, (string | undefined)[]>;
  parts: Record<number, { final: string; steps: string }[]>;
}

export const emptyAnswers = (): Answers => ({
  name: "",
  started: false,
  current: 0,
  mcq: {},
  fill: {},
  parts: {},
});

/* ------------------------------------------------------------------ */
/* التصحيح                                                             */
/* ------------------------------------------------------------------ */

export interface BlankResult {
  max: number;
  awarded: number;
  student: string;
  answerTex: string;
  correct: boolean;
  answered: boolean;
}

export interface StepResult {
  max: number;
  awarded: number;
  text: string;
  matched: boolean;
}

export interface PartResult {
  prompt: string;
  max: number;
  awarded: number;
  finalMax: number;
  finalAwarded: number;
  studentFinal: string;
  answerTex: string;
  finalCorrect: boolean;
  answered: boolean;
  steps: StepResult[];
}

export interface QuestionResult {
  no: number;
  kind: Question["kind"];
  label?: string;
  prompt?: string;
  solution: string[];
  max: number;
  awarded: number;
  status: "correct" | "partial" | "wrong" | "unanswered";
  studentLabel: string;
  correctLabel: string;
  blanks?: BlankResult[];
  parts?: PartResult[];
}

const stripDash = (s: string) => (s.trim() === "" ? "—" : s.trim());

export function grade(q: Question, a: Answers): QuestionResult {
  if (q.kind === "mcq") {
    const chosen = a.mcq[q.no];
    const chosenOpt = q.options.find((o) => o.letter === chosen);
    const correctOpt = q.options.find((o) => o.letter === q.answer)!;
    const answered = Boolean(chosen);
    const correct = chosen === q.answer;
    return {
      no: q.no,
      kind: "mcq",
      prompt: q.prompt,
      solution: q.solution,
      max: q.marks,
      awarded: correct ? q.marks : 0,
      status: !answered ? "unanswered" : correct ? "correct" : "wrong",
      studentLabel: chosenOpt
        ? `${chosenOpt.letter}) ${chosenOpt.tex}`
        : "لم تُجب",
      correctLabel: `${correctOpt.letter}) ${correctOpt.tex}`,
    };
  }

  if (q.kind === "fill") {
    const stored = a.fill[q.no] ?? [];
    const blanks: BlankResult[] = q.blanks.map((b, i) => {
      const student = stored[i] ?? "";
      const answered = isFilled(student);
      const correct = acceptsAnswer(student, b.accepts);
      return {
        max: b.marks,
        awarded: correct ? b.marks : 0,
        student: answered ? student : "لم تُجب",
        answerTex: b.answerTex,
        correct,
        answered,
      };
    });
    const awarded = blanks.reduce((s, b) => s + b.awarded, 0);
    const max = blanks.reduce((s, b) => s + b.max, 0);
    const any = blanks.some((b) => b.answered);
    return {
      no: q.no,
      kind: "fill",
      prompt: q.prompt,
      solution: q.solution,
      max,
      awarded,
      status: !any ? "unanswered" : awarded === max ? "correct" : awarded === 0 ? "wrong" : "partial",
      studentLabel: blanks.map((b) => b.student).join("  |  "),
      correctLabel: blanks.map((b) => b.answerTex).join("  |  "),
      blanks,
    };
  }

  const stored = a.parts[q.no] ?? [];
  const parts: PartResult[] = q.parts.map((p, i) => {
    const rec = stored[i] ?? { final: "", steps: "" };
    const finalCorrect = acceptsAnswer(rec.final, p.final.accepts);
    const finalAnswered = isFilled(rec.final);
    const steps: StepResult[] = p.steps.map((s) => {
      const matched = s.match.some((m) => matchesStep(rec.steps, m));
      return { max: s.points, awarded: matched ? s.points : 0, text: s.text, matched };
    });
    const stepsAwarded = steps.reduce((x, s) => x + s.awarded, 0);
    const finalAwarded = finalCorrect ? p.finalMarks : 0;
    return {
      prompt: p.prompt,
      max: p.marks,
      awarded: stepsAwarded + finalAwarded,
      finalMax: p.finalMarks,
      finalAwarded,
      studentFinal: finalAnswered ? rec.final : "لم تُجب",
      answerTex: p.final.answerTex,
      finalCorrect,
      answered: finalAnswered || isFilled(rec.steps),
      steps,
    };
  });
  const awarded = parts.reduce((s, p) => s + p.awarded, 0);
  const max = parts.reduce((s, p) => s + p.max, 0);
  const any = parts.some((p) => p.answered);
  return {
    no: q.no,
    kind: "problem",
    label: q.label,
    prompt: q.stem ?? q.parts.map((p) => p.prompt).join(" "),
    solution: q.solution,
    max,
    awarded,
    status: !any ? "unanswered" : awarded === max ? "correct" : awarded === 0 ? "wrong" : "partial",
    studentLabel: parts.map((p) => p.studentFinal).join("  |  "),
    correctLabel: parts.map((p) => p.answerTex).join("  |  "),
    parts,
  };
}

export interface ExamReport {
  name: string;
  total: number;
  max: number;
  percent: number;
  results: QuestionResult[];
  correct: number;
  partial: number;
  wrong: number;
  unanswered: number;
}

export function gradeLabel(percent: number): string {
  if (percent >= 90) return "ممتاز";
  if (percent >= 80) return "جيد جداً";
  if (percent >= 70) return "جيد";
  if (percent >= 60) return "مقبول";
  return "بحاجة إلى تحسين";
}

export function gradeAll(a: Answers): ExamReport {
  const results = QUESTIONS.map((q) => grade(q, a));
  const total = results.reduce((s, r) => s + r.awarded, 0);
  return {
    name: a.name.trim(),
    total,
    max: TOTAL_MARKS,
    percent: Math.round((total / TOTAL_MARKS) * 1000) / 10,
    results,
    correct: results.filter((r) => r.status === "correct").length,
    partial: results.filter((r) => r.status === "partial").length,
    wrong: results.filter((r) => r.status === "wrong").length,
    unanswered: results.filter((r) => r.status === "unanswered").length,
  };
}

/* ------------------------------------------------------------------ */
/* تقرير TXT (UTF-8)                                                    */
/* ------------------------------------------------------------------ */

/** تحويل LaTeX بسيط إلى نص مقروء للتقرير المطبوع */
export function plain(s: string): string {
  return String(s)
    .replace(/\\text\{([^}]*)\}/g, "$1")
    .replace(/\\[a-zA-Z]+/g, " ")
    .replace(/[{}$]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

const statusAr = (s: QuestionResult["status"]) =>
  s === "correct"
    ? "صحيحة"
    : s === "partial"
      ? "جزئية"
      : s === "wrong"
        ? "خاطئة"
        : "غير مُجابة";

export function buildReport(r: ExamReport): string {
  const L: string[] = [];
  const line = (s = "") => L.push(s);
  line("=".repeat(64));
  line("Grade 8 Algebra Unit 3-REV");
  line("تقرير تصحيح الاختبار");
  line("=".repeat(64));
  line(`اسم الطالب: ${r.name || "—"}`);
  line(`العلامة النهائية: ${r.total} من ${r.max}`);
  line(`النسبة المئوية: ${r.percent}%`);
  line(`التقدير: ${gradeLabel(r.percent)}`);
  line(
    `الإجابات: الصحيحة ${r.correct} | الجزئية ${r.partial} | الخاطئة ${r.wrong} | غير المُجابة ${r.unanswered}`,
  );
  line();
  line("-".repeat(64));
  r.results.forEach((q) => {
    line(
      `السؤال ${q.no} — ${statusAr(q.status)} — العلامة: ${q.awarded} من ${q.max}`,
    );
    if (q.label) line(`(${q.label})`);
    if (q.prompt) line(`النص: ${plain(q.prompt)}`);
    line(`إجابة الطالب: ${plain(stripDash(q.studentLabel)) || "—"}`);
    line(`الإجابة الصحيحة: ${plain(q.correctLabel)}`);
    if (q.blanks) {
      q.blanks.forEach((b, bi) => {
        line(
          `  الفراغ ${bi + 1}: إجابة الطالب [${b.student}] — الصحيحة [${plain(b.answerTex)}] — ${b.awarded} من ${b.max}`,
        );
      });
    }
    if (q.parts) {
      q.parts.forEach((p, pi) => {
        line(`  الفرع ${pi + 1}: ${plain(p.prompt)}`);
        p.steps.forEach((s) => {
          line(
            `    • ${plain(s.text)} — ${s.awarded} من ${s.max}${s.matched ? " (مُحتسبة)" : " (لم تُحتسب)"}`,
          );
        });
        line(
          `    الإجابة النهائية: طالب [${p.studentFinal}] — الصحيحة [${plain(p.answerTex)}] — ${p.finalAwarded} من ${p.finalMax}`,
        );
        line(`    مجموع الفرع: ${p.awarded} من ${p.max}`);
      });
    }
    line(`  خطوات الحل النموذجية:`);
    q.solution.forEach((s) => line(`    – ${plain(s)}`));
    line("-".repeat(64));
  });
  line("نهاية التقرير.");
  return L.join("\r\n");
}

export function reportFileName(name: string): string {
  const clean = (name || "طالب")
    .replace(/[\\/:*?"<>|]/g, "")
    .replace(/\s+/g, "_")
    .slice(0, 40);
  return `Grade-8-Algebra-Unit-3-REV-${clean}.txt`;
}
