import { QUESTIONS, QUESTION_BY_ID, SEQUENCE, type Question, type SubPart } from "../data/exam";

/* ============================ MARKING ============================ */

export function normalize(raw: string): string {
  return raw
    .replace(/[\u2018\u2019\u02BC]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/\u00A0/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase()
    .replace(/[.!?;,]+$/g, "")
    .trim();
}

export type AnswerValue = string | number | null;
export type AnswerMap = Record<string, AnswerValue>;

export interface SubResult {
  sub: SubPart;
  given: AnswerValue;
  display: string;
  correctDisplay: string;
  awarded: number;
  possible: number;
  correct: boolean;
  answered: boolean;
}

export interface QuestionResult {
  question: Question;
  subs: SubResult[];
  awarded: number;
  possible: number;
  correct: boolean;
  attempted: boolean;
}

function correctText(sub: SubPart): string {
  if (sub.kind === "mc") return sub.options?.[Number(sub.answer)] ?? String(sub.answer);
  return String(sub.answer);
}

function givenText(sub: SubPart, given: AnswerValue): string {
  if (given === null || given === undefined || given === "") return "";
  if (sub.kind === "mc") return sub.options?.[Number(given)] ?? String(given);
  return String(given);
}

function isCorrect(sub: SubPart, given: AnswerValue): boolean {
  if (given === null || given === undefined || given === "") return false;
  if (sub.kind === "mc") return Number(given) === Number(sub.answer);
  const list = [String(sub.answer), ...(sub.accepted ?? [])].map(normalize).filter(Boolean);
  return list.includes(normalize(String(given)));
}

export function gradeQuestion(q: Question, answers: AnswerMap): QuestionResult {
  const subs: SubResult[] = q.subparts.map((sub) => {
    const given = answers[sub.id] ?? null;
    const answered = given !== null && given !== undefined && String(given).trim() !== "";
    const correct = isCorrect(sub, given);
    return {
      sub,
      given,
      display: answered ? givenText(sub, given) : "— not answered —",
      correctDisplay: correctText(sub),
      awarded: correct ? sub.marks : 0,
      possible: sub.marks,
      correct,
      answered,
    };
  });
  const awarded = subs.reduce((a, s) => a + s.awarded, 0);
  const possible = subs.reduce((a, s) => a + s.possible, 0);
  return {
    question: q,
    subs,
    awarded,
    possible,
    correct: subs.length > 0 && subs.every((s) => s.correct),
    attempted: subs.some((s) => s.answered),
  };
}

export interface ExamReport {
  results: QuestionResult[];
  total: number;
  possible: number;
  percent: number;
  subCorrect: number;
  subIncorrect: number;
  subUnanswered: number;
  questionsCorrect: number;
  questionsAttempted: number;
  needsManualReview: boolean;
}

export function gradeExam(answers: AnswerMap): ExamReport {
  const results = SEQUENCE.map((id) => gradeQuestion(QUESTION_BY_ID[id], answers));
  const total = results.reduce((a, r) => a + r.awarded, 0);
  const possible = results.reduce((a, r) => a + r.possible, 0);
  const allSubs = results.flatMap((r) => r.subs);
  return {
    results,
    total,
    possible,
    percent: possible > 0 ? Math.round((total / possible) * 1000) / 10 : 0,
    subCorrect: allSubs.filter((s) => s.correct).length,
    subIncorrect: allSubs.filter((s) => s.answered && !s.correct).length,
    subUnanswered: allSubs.filter((s) => !s.answered).length,
    questionsCorrect: results.filter((r) => r.correct).length,
    questionsAttempted: results.filter((r) => r.attempted).length,
    needsManualReview: false,
  };
}

export function expectedTotal(): number {
  return QUESTIONS.reduce((a, q) => a + q.subparts.reduce((b, s) => b + s.marks, 0), 0);
}

export function questionMarks(q: Question): number {
  return q.subparts.reduce((a, s) => a + s.marks, 0);
}

/* ============================ STORAGE ============================ */

export const EXAM_ID = "grade-8-english-curriculum-grammar";
const STATE_KEY = `${EXAM_ID}:state-v1`;
const ATTEMPTS_KEY = `${EXAM_ID}:attempts-v1`;

export interface ExamState {
  name: string;
  answers: AnswerMap;
  index: number;
  submitted: boolean;
  startAt?: string;
}

export interface Attempt {
  id: string;
  name: string;
  answers: AnswerMap;
}

export function loadState(): ExamState | null {
  try {
    const raw = localStorage.getItem(STATE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as ExamState;
    if (!parsed || typeof parsed.name !== "string") return null;
    return {
      name: parsed.name,
      answers: parsed.answers ?? {},
      index: Number.isInteger(parsed.index) ? parsed.index : 0,
      submitted: Boolean(parsed.submitted),
      startAt: parsed.startAt,
    };
  } catch {
    return null;
  }
}

export function saveState(state: ExamState): void {
  try {
    localStorage.setItem(STATE_KEY, JSON.stringify(state));
  } catch {
    /* storage unavailable — exam still works in memory */
  }
}

export function clearState(): void {
  try {
    localStorage.removeItem(STATE_KEY);
  } catch {
    /* ignore */
  }
}

export function loadAttempts(): Attempt[] {
  try {
    const raw = localStorage.getItem(ATTEMPTS_KEY);
    if (!raw) return [];
    const list = JSON.parse(raw);
    return Array.isArray(list) ? (list as Attempt[]) : [];
  } catch {
    return [];
  }
}

export function saveAttempt(attempt: Attempt): Attempt[] {
  const list = loadAttempts().filter((a) => a.id !== attempt.id);
  list.push(attempt);
  try {
    localStorage.setItem(ATTEMPTS_KEY, JSON.stringify(list));
  } catch {
    /* ignore */
  }
  return list;
}

export function newAttemptId(_name: string): string {
  return globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}-${Math.random().toString(36).slice(2)}`;
}

/* ============================ TXT REPORT ============================ */

export function buildReport(name: string, report: ExamReport): string {
  const line = "=".repeat(74);
  const thin = "-".repeat(74);
  const out: string[] = [];
  out.push(line);
  out.push(`GRADE 8 - ENGLISH EXAMINATION`);
  out.push(`Student name : ${name}`);
  out.push(`Final score : ${report.total} / ${report.possible}`);
  out.push(`Percentage  : ${report.percent}%`);
  out.push(`Sub-parts correct    : ${report.subCorrect}`);
  out.push(`Sub-parts incorrect  : ${report.subIncorrect}`);
  out.push(`Sub-parts unanswered : ${report.subUnanswered}`);
  out.push(`Questions fully correct : ${report.questionsCorrect} of ${report.results.length}`);
  out.push(line);
  out.push("");
  report.results.forEach((r, i) => {
    out.push(thin);
    out.push(`QUESTION ${String(i + 1).padStart(2, "0")}  —  ${r.question.instruction}`);
    out.push(`Score: ${r.awarded} / ${r.possible}   |   Level: ${r.question.difficulty}`);
    out.push(thin);
    if (r.question.passage) {
      out.push(`READING PASSAGE: ${r.question.passage.title}`);
      r.question.passage.paragraphs.forEach((p) => out.push(`  ${p}`));
      out.push("");
    }
    r.subs.forEach((s, j) => {
      const label = s.sub.ar ? `[${s.sub.ar}] ` : "";
      out.push(`  ${j + 1}. ${label}${s.sub.prompt}`);
      out.push(`     Your answer : ${s.display}`);
      out.push(`     Correct     : ${s.correctDisplay}`);
      out.push(`     Mark        : ${s.awarded} / ${s.possible}`);
      out.push(`     Explanation : ${s.sub.explanation}`);
      out.push("");
    });
    out.push("");
  });
  out.push(line);
  out.push("END OF REPORT");
  out.push(line);
  return out.join("\n");
}

export function downloadReport(name: string, report: ExamReport): void {
  const text = buildReport(name, report);
  const blob = new Blob(["\uFEFF" + text], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const safe =
    normalize(name).replace(/[^a-z0-9\u0600-\u06FF]+/g, "-").replace(/^-+|-+$/g, "") || "student";
  const a = document.createElement("a");
  a.href = url;
  a.download = `Grade8-English-Exam-${safe}-${report.total}-${report.possible}.txt`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

/* ============================ SOUND ============================ */

let ctx: AudioContext | null = null;
function audioCtx(): AudioContext | null {
  try {
    const Ctor = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return null;
    if (!ctx) ctx = new Ctor();
    if (ctx.state === "suspended") void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

function tone(freq: number, start: number, dur: number, gain: number, type: OscillatorType = "sine") {
  const ac = audioCtx();
  if (!ac) return;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, ac.currentTime + start);
  g.gain.setValueAtTime(0.0001, ac.currentTime + start);
  g.gain.exponentialRampToValueAtTime(gain, ac.currentTime + start + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + start + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(ac.currentTime + start);
  osc.stop(ac.currentTime + start + dur + 0.05);
}

export function playStart(): void {
  tone(392, 0, 0.18, 0.16, "triangle");
  tone(587.33, 0.1, 0.24, 0.14, "triangle");
  tone(783.99, 0.22, 0.3, 0.1, "sine");
}

export function playSubmit(): void {
  tone(783.99, 0, 0.2, 0.15, "triangle");
  tone(587.33, 0.1, 0.22, 0.13, "triangle");
  tone(392, 0.2, 0.42, 0.12, "sine");
}
