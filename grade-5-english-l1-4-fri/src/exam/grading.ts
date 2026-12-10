import { EXAM_QUESTIONS, OPTION_LETTERS } from "./content";
import type { AnswerValue, Answers, ExamResult, PubQuestion, PubSub, QuestionResult, SubKey, SubResult } from "./types";

/** Normalise text so that capitals, spacing, punctuation and contractions do not matter. */
export function canon(input: string): string {
  let t = input.toLowerCase().replace(/[’‘´`]/g, "'");
  t = t.replace(/[^a-z0-9'\s-]/g, " ");
  const map: [RegExp, string][] = [
    [/\bdoesn't\b/g, "does not"],
    [/\bdon't\b/g, "do not"],
    [/\bisn't\b/g, "is not"],
    [/\baren't\b/g, "are not"],
    [/\bi'm\b/g, "i am"],
    [/\bhe's\b/g, "he is"],
    [/\bshe's\b/g, "she is"],
    [/\bit's\b/g, "it is"],
    [/\bwe're\b/g, "we are"],
    [/\bthey're\b/g, "they are"],
    [/\byou're\b/g, "you are"],
  ];
  for (const [re, rep] of map) t = t.replace(re, rep);
  // remove stray quotes that are not apostrophes inside / at the end of words (keep s')
  t = t.replace(/(^|\s)'+/g, "$1");
  return t.replace(/\s+/g, " ").trim();
}

export function isAnswered(_sub: PubSub, value: AnswerValue | undefined): boolean {
  if (value === undefined || value === null) return false;
  if (Array.isArray(value)) return value.length > 0;
  return String(value).trim().length > 0;
}

export function answerText(sub: PubSub, value: AnswerValue | undefined): string {
  if (!isAnswered(sub, value)) return "";
  if (sub.type === "order" && Array.isArray(value)) return value.map((i) => sub.tokens?.[i] ?? "").join(" ");
  if (sub.type === "choice" && typeof value === "string") {
    const idx = OPTION_LETTERS.indexOf(value);
    return idx >= 0 && sub.options ? `${value}. ${sub.options[idx]}` : value;
  }
  return String(value);
}

export function expectedText(sub: PubSub, key: SubKey): string {
  if (sub.type === "choice") {
    const idx = Number(key.correct);
    return `${OPTION_LETTERS[idx]}. ${sub.options?.[idx] ?? ""}`;
  }
  if (sub.type === "tf" || sub.type === "select") return String(key.correct);
  if (key.model) return key.model;
  return key.accept?.[0] ?? "";
}

export function gradeSub(sub: PubSub, key: SubKey, value: AnswerValue | undefined): SubResult {
  const base = { id: sub.id, max: sub.marks, given: answerText(sub, value), expected: expectedText(sub, key) };
  if (!isAnswered(sub, value)) return { ...base, earned: 0, status: "unanswered" };

  let earned = 0;
  let note: string | undefined;

  if (sub.type === "choice") {
    const idx = OPTION_LETTERS.indexOf(String(value));
    if (idx === Number(key.correct)) earned = sub.marks;
  } else if (sub.type === "tf" || sub.type === "select") {
    if (String(value) === String(key.correct)) earned = sub.marks;
  } else {
    const text = sub.type === "order" && Array.isArray(value) ? value.map((i) => sub.tokens?.[i] ?? "").join(" ") : String(value);
    const c = canon(text);
    if ((key.accept ?? []).some((a) => canon(a) === c)) {
      earned = sub.marks;
    } else {
      for (const p of key.partial ?? []) {
        if (p.accept.some((a) => canon(a) === c)) {
          earned = Math.min(p.marks, sub.marks);
          note = p.note;
          break;
        }
      }
    }
  }
  const status = earned >= sub.marks ? "correct" : earned > 0 ? "partial" : "incorrect";
  return { ...base, earned, status, note };
}

export function gradeQuestion(q: PubQuestion, keys: Record<string, SubKey>, answers: Answers): QuestionResult {
  const subs = q.subs.map((s) => gradeSub(s, keys[s.id], answers[s.id]));
  return {
    id: q.id,
    earned: subs.reduce((a, s) => a + s.earned, 0),
    max: subs.reduce((a, s) => a + s.max, 0),
    subs,
  };
}

export function gradeExam(keys: Record<string, SubKey>, answers: Answers): ExamResult {
  const questions = EXAM_QUESTIONS.map((q) => gradeQuestion(q, keys, answers));
  const all = questions.flatMap((q) => q.subs);
  const total = questions.reduce((a, q) => a + q.earned, 0);
  const max = questions.reduce((a, q) => a + q.max, 0);
  return {
    total,
    max,
    percentage: max ? Math.round((total / max) * 1000) / 10 : 0,
    correct: all.filter((s) => s.status === "correct").length,
    incorrect: all.filter((s) => s.status === "incorrect" || s.status === "partial").length,
    unanswered: all.filter((s) => s.status === "unanswered").length,
    subCount: all.length,
    questionsUnanswered: questions.filter((q) => q.subs.every((s) => s.status === "unanswered")).length,
    questions,
  };
}

export function fmt(n: number): string {
  return Number.isInteger(n) ? String(n) : n.toFixed(1);
}

export function performanceText(pct: number): { label: string; text: string } {
  if (pct >= 90) return { label: "Outstanding", text: "Excellent work! You understand almost everything in this exam. Keep reading and practising." };
  if (pct >= 75) return { label: "Very good", text: "Very good work! You know most of the lessons well. Check the explanations to fix the few mistakes." };
  if (pct >= 60) return { label: "Good", text: "Good effort! You have a good start. Read the explanations and practise the topics where you lost marks." };
  if (pct >= 50) return { label: "Fair", text: "You passed, but there is still room to improve. Review the grammar rules and vocabulary below." };
  return { label: "Needs more practice", text: "Do not worry. Read the explanations carefully, practise each topic, and try again. You can do it!" };
}

export function isAnswerComplete(q: PubQuestion, answers: Answers): { answered: number; total: number } {
  const answered = q.subs.filter((s) => isAnswered(s, answers[s.id])).length;
  return { answered, total: q.subs.length };
}

export function sanitizeFilePart(name: string): string {
  const cleaned = name.trim().replace(/[\\/:*?"<>|\u0000-\u001f]/g, "").replace(/\s+/g, "-");
  return cleaned.slice(0, 40) || "Student";
}
