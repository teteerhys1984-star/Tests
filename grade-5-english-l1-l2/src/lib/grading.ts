/**
 * Grading, answer-state inspection, and formatting logic.
 * Preserves the exact grading rules from `5th-Eng-L1-2/standalone/app.js`
 * while adding question/part summary counts and lesson totals required by
 * the platform Google Sheets & TXT report contract.
 */
import {
  EXAM,
  LESSON_LABEL,
  MAX_MARKS,
  PART_COUNT,
  type ExamPart,
  type ExamQuestion,
} from "../data/exam";

export type AnswerValue = number | number[] | string | null | undefined;
export type Answers = Record<string, AnswerValue>;

export type PartStatus = "ok" | "part" | "bad" | "un";
export type AnsweredState = "done" | "some" | "none";

export const LET = (i: number): string => String.fromCharCode(65 + i);

/** Plain-text conversion for `$...$` math segments (exact source `plain`). */
export function plain(s: string): string {
  return String(s).replace(/\$([^$]+)\$/g, (_m, t: string) =>
    t.replace(/\{:\}/g, ":")
  );
}

/** Exact text-normalization rule from source `norm`. */
export function norm(s: string): string {
  return String(s)
    .toLowerCase()
    .replace(/[’‘`]/g, "'")
    .replace(/[^a-z' -]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/^(the|a|an) /, "");
}

export const pct = (a: number, b: number): number =>
  b ? +((a / b) * 100).toFixed(1) : 0;

export function scorePart(
  p: ExamPart,
  a: AnswerValue
): { m: number; st: PartStatus } {
  const none: { m: number; st: PartStatus } = { m: 0, st: "un" };
  switch (p.type) {
    case "mcq":
    case "select":
      if (a == null || a === "") return none;
      return a === p.answer ? { m: p.marks, st: "ok" } : { m: 0, st: "bad" };
    case "multi": {
      if (!Array.isArray(a) || !a.length) return none;
      const right = a.filter((i) => p.answer.includes(i)).length;
      const wrong = a.length - right;
      const m = Math.max(0, right - wrong);
      return { m, st: m === p.marks ? "ok" : m > 0 ? "part" : "bad" };
    }
    case "order": {
      if (!Array.isArray(a) || !a.length) return none;
      const s = a.map((i) => p.tokens[i]).join(" ");
      return p.accept.includes(s)
        ? { m: p.marks, st: "ok" }
        : { m: 0, st: "bad" };
    }
    case "text": {
      if (typeof a !== "string" || !a.trim()) return none;
      return p.accept.map(norm).includes(norm(a))
        ? { m: p.marks, st: "ok" }
        : { m: 0, st: "bad" };
    }
  }
}

export interface StudentAnswerInfo {
  t: string;
  raw?: boolean;
}

export function ansInfo(p: ExamPart, a: AnswerValue): StudentAnswerInfo | null {
  switch (p.type) {
    case "mcq":
    case "select":
      return typeof a === "number" && p.options[a] !== undefined
        ? { t: LET(a) + ". " + p.options[a] }
        : null;
    case "multi":
      return Array.isArray(a) && a.length
        ? {
            t: a
              .slice()
              .sort((x, y) => x - y)
              .map((i) => LET(i) + ". " + p.options[i])
              .join("  |  "),
          }
        : null;
    case "order":
      return Array.isArray(a) && a.length
        ? { t: a.map((i) => p.tokens[i]).join(" ") }
        : null;
    case "text":
      return typeof a === "string" && a.trim()
        ? { t: a.trim(), raw: true }
        : null;
  }
}

export function correctInfo(p: ExamPart): string {
  switch (p.type) {
    case "mcq":
    case "select":
      return LET(p.answer) + ". " + p.options[p.answer];
    case "multi":
      return p.answer.map((i) => LET(i) + ". " + p.options[i]).join("  |  ");
    case "order":
      return p.accept[0];
    case "text":
      return (
        p.show +
        (p.accept.length > 1
          ? "  (also accepted: " +
            p.accept.filter((x) => x !== p.show).join(", ") +
            ")"
          : "")
      );
  }
}

export function partPrompt(_q: ExamQuestion, p: ExamPart): string {
  if (p.type === "select") return "Place: " + p.text;
  if (p.type === "text") return p.arabic;
  return p.text;
}

export function markingLine(p: ExamPart): string {
  switch (p.type) {
    case "mcq":
    case "select":
      return (
        p.marks +
        " mark for the correct option; 0 for a wrong option or no answer."
      );
    case "multi":
      return (
        "Up to " +
        p.marks +
        " marks: +1 for each correct sentence selected, −1 for each wrong sentence selected, minimum 0."
      );
    case "order":
      return (
        p.marks +
        " mark only if the complete sentence is in the correct order; 0 otherwise."
      );
    case "text":
      return (
        p.marks +
        " mark for a correct English translation (accepted equivalents listed); 0 otherwise."
      );
  }
}

export interface GradedPart {
  p: ExamPart;
  a: AnswerValue;
  m: number;
  st: PartStatus;
  stu: StudentAnswerInfo | null;
}

export interface GradedQuestion {
  q: ExamQuestion;
  score: number;
  max: number;
  parts: GradedPart[];
}

export interface GradeSummary {
  score: number;
  max: number;
  percentage: number;
  /** Source display counts (part-level: ok, bad = part+bad, un). */
  counts: {
    ok: number;
    bad: number;
    un: number;
  };
  /** Granular subpart counts for Google Sheets contract & detailed report. */
  subpartCounts: {
    correct: number;
    partial: number;
    wrong: number;
    unanswered: number;
  };
  /** Question-level counts (full, partial, wrong/zero). */
  questionCounts: {
    full: number;
    partial: number;
    wrong: number;
  };
  questions: GradedQuestion[];
}

export function gradeAll(answers: Answers): GradeSummary {
  const out: GradeSummary = {
    score: 0,
    max: 0,
    percentage: 0,
    counts: { ok: 0, bad: 0, un: 0 },
    subpartCounts: { correct: 0, partial: 0, wrong: 0, unanswered: 0 },
    questionCounts: { full: 0, partial: 0, wrong: 0 },
    questions: [],
  };
  for (const q of EXAM) {
    const rq: GradedQuestion = { q, score: 0, max: 0, parts: [] };
    for (const p of q.parts) {
      const a = answers[p.id];
      const r = scorePart(p, a);
      rq.parts.push({ p, a, m: r.m, st: r.st, stu: ansInfo(p, a) });
      rq.score += r.m;
      rq.max += p.marks;
      if (r.st === "ok") {
        out.counts.ok++;
        out.subpartCounts.correct++;
      } else if (r.st === "un") {
        out.counts.un++;
        out.subpartCounts.unanswered++;
      } else if (r.st === "part") {
        out.counts.bad++;
        out.subpartCounts.partial++;
      } else {
        out.counts.bad++;
        out.subpartCounts.wrong++;
      }
    }
    if (rq.score === rq.max) out.questionCounts.full++;
    else if (rq.score > 0) out.questionCounts.partial++;
    else out.questionCounts.wrong++;
    out.score += rq.score;
    out.max += rq.max;
    out.questions.push(rq);
  }
  out.percentage = pct(out.score, out.max);
  return out;
}

/** Answered state during the exam — never reveals correctness. */
export function partState(p: ExamPart, a: AnswerValue): AnsweredState {
  switch (p.type) {
    case "multi":
      return Array.isArray(a) && a.length ? "done" : "none";
    case "order":
      return !Array.isArray(a) || !a.length
        ? "none"
        : a.length === p.tokens.length
          ? "done"
          : "some";
    case "text":
      return typeof a === "string" && a.trim() ? "done" : "none";
    default:
      return a == null || a === "" ? "none" : "done";
  }
}

export function qState(q: ExamQuestion, answers: Answers): AnsweredState {
  const st = q.parts.map((p) => partState(p, answers[p.id]));
  if (st.every((x) => x === "done")) return "done";
  if (st.every((x) => x === "none")) return "none";
  return "some";
}

export interface LessonDistribution {
  id: "L1" | "L2";
  title: string;
  awarded: number;
  max: number;
}

/**
 * Lesson distribution across L1 ("Lesson 1 – At School") and L2 ("Lesson 2 – Family").
 * Parts tagged `L1+L2` cover both lessons and are counted in each covered lesson,
 * matching the `grade5-math-unit1` integrated-lesson convention.
 */
export function lessonTotals(g: GradeSummary): LessonDistribution[] {
  const lessons: Array<{ id: "L1" | "L2"; title: string }> = [
    { id: "L1", title: LESSON_LABEL.L1 },
    { id: "L2", title: LESSON_LABEL.L2 },
  ];
  return lessons.map((l) => {
    let awarded = 0;
    let max = 0;
    for (const rq of g.questions) {
      for (const xp of rq.parts) {
        const covers =
          xp.p.lessons === l.id || xp.p.lessons === "L1+L2";
        if (covers) {
          awarded += xp.m;
          max += xp.p.marks;
        }
      }
    }
    return { id: l.id, title: l.title, awarded, max };
  });
}

/** Exact gradeLabel thresholds from `grade5-math-unit1`. */
export function gradeLabel(p: number): string {
  if (p >= 95) return "ممتاز";
  if (p >= 85) return "جيد جداً";
  if (p >= 75) return "جيد";
  if (p >= 65) return "مقبول";
  if (p >= 50) return "ضعيف";
  return "يحتاج إلى دعم";
}

export function gradeLabelEn(p: number): string {
  if (p >= 95) return "Excellent";
  if (p >= 85) return "Very Good";
  if (p >= 75) return "Good";
  if (p >= 65) return "Satisfactory";
  if (p >= 50) return "Pass";
  return "Needs Support";
}

export { MAX_MARKS, PART_COUNT };
