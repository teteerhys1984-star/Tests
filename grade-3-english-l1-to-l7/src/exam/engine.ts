import { EXAM_ID } from "../config";
import {
  QUESTIONS, TOTAL_MARKS, EXAM_META, LESSONS, bandFor,
  type Sub, type Question,
} from "./data";

/* ---------------- types ---------------- */

export interface Attempt {
  name: string;
  startedAt: number;
  attemptId?: string;
  qIndex?: number;
  submittedAt?: number;
  autoSubmitted?: boolean;
  answers: Record<string, string>;
}

export interface AttemptRecord extends Attempt {
  id: string;
  submittedAt: number;
  durationSec: number;
  score: number;
  percent: number;
  correct: number;
  incorrect: number;
  unanswered: number;
}

export type SubStatus = "correct" | "incorrect" | "unanswered";

export interface SubResult {
  sub: Sub;
  status: SubStatus;
  mark: 0 | 1;
  student: string;      // raw student value ("" when unanswered)
}

export interface QuestionResult {
  q: Question;
  score: number;
  max: number;
  answered: number;
  subs: SubResult[];
}

export interface LessonTotal {
  lesson: number;
  title: string;
  awarded: number;
  max: number;
}

export interface GradeResult {
  score: number;
  max: number;
  percent: number;
  percentageExact: number;
  fullQuestions: number;
  partialQuestions: number;
  wrongQuestions: number;
  correct: number;
  incorrect: number;
  unanswered: number;
  questions: QuestionResult[];
  lessons: LessonTotal[];
}

/* ---------------- vocabulary normalization ---------------- */

export function normalizeWord(s: string): string {
  return s
    .toLowerCase()
    .trim()
    .replace(/[.!?,;:]+$/g, "")
    .replace(/\s+/g, " ")
    .replace(/^(a|an|the) /, "")
    .trim();
}

export function isVocabCorrect(sub: Sub, value: string): boolean {
  const n = normalizeWord(value);
  if (!n) return false;
  return (sub.accepted ?? [sub.answer]).some((a) => normalizeWord(a) === n);
}

/* ---------------- lesson distribution ---------------- */

/**
 * Computes marks per lesson across Lessons 1–7.
 * Multi-lesson questions count toward each lesson they cover (same convention
 * as the reference exam `grade5-math-unit1`), while in Question 8 (Vocabulary
 * Translation, where every item carries an explicit `sub.lesson`), each word is
 * attributed directly to its own lesson (2 words per lesson across L1–L7).
 */
export function computeLessonTotals(questions: QuestionResult[]): LessonTotal[] {
  return Object.entries(LESSONS).map(([key, title]) => {
    const lessonNum = Number(key);
    let awarded = 0;
    let max = 0;
    for (const qr of questions) {
      const hasPerSubLesson = qr.q.subs.every((s) => typeof s.lesson === "number");
      if (hasPerSubLesson) {
        for (const sr of qr.subs) {
          if (sr.sub.lesson === lessonNum) {
            awarded += sr.mark;
            max += sr.sub.mark;
          }
        }
      } else if (qr.q.lessons.includes(lessonNum)) {
        awarded += qr.score;
        max += qr.max;
      }
    }
    return { lesson: lessonNum, title: `Lesson ${lessonNum}: ${title}`, awarded, max };
  });
}

/* ---------------- grading ---------------- */

export function gradeAttempt(answers: Record<string, string>): GradeResult {
  let correct = 0, incorrect = 0, unanswered = 0;
  let fullQuestions = 0, partialQuestions = 0, wrongQuestions = 0;
  const questions: QuestionResult[] = QUESTIONS.map((q) => {
    let score = 0, answered = 0;
    const subs: SubResult[] = q.subs.map((sub) => {
      const raw = (answers[sub.id] ?? "").toString();
      const has = sub.kind === "vocab" ? normalizeWord(raw) !== "" : raw !== "";
      let ok = false;
      if (has) {
        answered++;
        ok = sub.kind === "vocab" ? isVocabCorrect(sub, raw) : raw === sub.answer;
      }
      const status: SubStatus = !has ? "unanswered" : ok ? "correct" : "incorrect";
      if (status === "correct") { correct++; score++; }
      else if (status === "incorrect") incorrect++;
      else unanswered++;
      return { sub, status, mark: ok ? 1 : 0, student: raw };
    });
    if (score === q.subs.length) fullQuestions++;
    else if (score > 0) partialQuestions++;
    else wrongQuestions++;
    return { q, score, max: q.subs.length, answered, subs };
  });
  const score = correct;
  const percentageExact = Math.round((score / TOTAL_MARKS) * 1000) / 10;
  return {
    score,
    max: TOTAL_MARKS,
    percent: Math.round((score / TOTAL_MARKS) * 100),
    percentageExact,
    fullQuestions,
    partialQuestions,
    wrongQuestions,
    correct,
    incorrect,
    unanswered,
    questions,
    lessons: computeLessonTotals(questions),
  };
}

export function studentAnswerText(sub: Sub, raw: string): string {
  if (!raw || (sub.kind === "vocab" && !normalizeWord(raw))) return "—";
  if (sub.kind === "mcq") {
    const opt = sub.options?.find((o) => o.key === raw);
    return opt ? `${opt.key}) ${opt.text}` : raw;
  }
  return raw;
}

export function correctAnswerText(sub: Sub): string {
  if (sub.kind === "mcq") {
    const opt = sub.options?.find((o) => o.key === sub.answer);
    return opt ? `${opt.key}) ${opt.text}` : sub.answer;
  }
  if (sub.kind === "vocab") return (sub.accepted ?? [sub.answer]).join(" / ");
  return sub.answer;
}

export function isSubAnswered(sub: Sub, answers: Record<string, string>): boolean {
  const v = answers[sub.id] ?? "";
  return sub.kind === "vocab" ? normalizeWord(v) !== "" : v !== "";
}

export function answeredSubs(q: Question, answers: Record<string, string>): number {
  return q.subs.filter((s) => isSubAnswered(s, answers)).length;
}

/* ---------------- pre-submit review (never reveals answers/explanations) ---------------- */

export interface QuestionReviewStatus {
  n: number;
  title: string;
  answered: number;
  total: number;
  complete: boolean;
  unansweredLabels: string[];
}

export function buildReviewSummary(answers: Record<string, string>): {
  answeredTotal: number;
  unansweredTotal: number;
  totalSubs: number;
  questions: QuestionReviewStatus[];
} {
  let answeredTotal = 0;
  const questions: QuestionReviewStatus[] = QUESTIONS.map((q) => {
    const unansweredLabels: string[] = [];
    q.subs.forEach((sub, i) => {
      if (isSubAnswered(sub, answers)) {
        answeredTotal++;
      } else {
        const label = sub.kind === "vocab" ? `${i + 1}` : String.fromCharCode(97 + i);
        unansweredLabels.push(label);
      }
    });
    const answered = q.subs.length - unansweredLabels.length;
    return {
      n: q.n,
      title: q.title,
      answered,
      total: q.subs.length,
      complete: unansweredLabels.length === 0,
      unansweredLabels,
    };
  });
  const totalSubs = TOTAL_MARKS;
  return {
    answeredTotal,
    unansweredTotal: totalSubs - answeredTotal,
    totalSubs,
    questions,
  };
}

/* ---------------- formatting ---------------- */

export function fmtClock(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  return `${String(m).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
}

export function fmtDate(ts: number): string {
  try {
    return new Date(ts).toLocaleString("en-GB", {
      day: "2-digit", month: "short", year: "numeric",
      hour: "2-digit", minute: "2-digit",
    });
  } catch {
    return new Date(ts).toISOString();
  }
}

/* ---------------- storage (isolated by EXAM_ID) ---------------- */

export const STORAGE_KEYS = {
  current: `${EXAM_ID}:current`,
  history: `${EXAM_ID}:history`,
  prefs: `${EXAM_ID}:prefs`,
  teacher: `${EXAM_ID}:teacher`,
} as const;

function readJSON<T>(store: Storage | null, key: string, fallback: T): T {
  try {
    if (!store) return fallback;
    const raw = store.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeJSON(store: Storage | null, key: string, value: unknown) {
  try {
    store?.setItem(key, JSON.stringify(value));
  } catch {
    /* storage unavailable — exam still works in memory */
  }
}

function ls(): Storage | null {
  try { return typeof window !== "undefined" ? window.localStorage : null; } catch { return null; }
}
function ss(): Storage | null {
  try { return typeof window !== "undefined" ? window.sessionStorage : null; } catch { return null; }
}

export const storage = {
  loadCurrent: (): Attempt | null => readJSON<Attempt | null>(ls(), STORAGE_KEYS.current, null),
  saveCurrent: (a: Attempt | null) => {
    if (a === null) { try { ls()?.removeItem(STORAGE_KEYS.current); } catch { /* noop */ } }
    else writeJSON(ls(), STORAGE_KEYS.current, a);
  },
  loadHistory: (): AttemptRecord[] => readJSON<AttemptRecord[]>(ls(), STORAGE_KEYS.history, []),
  saveHistory: (h: AttemptRecord[]) => writeJSON(ls(), STORAGE_KEYS.history, h.slice(0, 200)),
  loadPrefs: (): { muted: boolean } => readJSON(ls(), STORAGE_KEYS.prefs, { muted: false }),
  savePrefs: (p: { muted: boolean }) => writeJSON(ls(), STORAGE_KEYS.prefs, p),
  teacherUnlocked: (): boolean => {
    try { return ss()?.getItem(STORAGE_KEYS.teacher) === "1"; } catch { return false; }
  },
  setTeacherUnlocked: (v: boolean) => {
    try {
      if (v) ss()?.setItem(STORAGE_KEYS.teacher, "1");
      else ss()?.removeItem(STORAGE_KEYS.teacher);
    } catch { /* noop */ }
  },
};

/* ---------------- TXT report (UTF-8 with BOM) ---------------- */

export function buildTxtReport(rec: AttemptRecord): string {
  const g = gradeAttempt(rec.answers);
  const L: string[] = [];
  const line = "=".repeat(62);
  const thin = "-".repeat(62);
  L.push(line);
  L.push(`${EXAM_META.title.toUpperCase()} — ${EXAM_META.grade} · ${EXAM_META.unit} · ${EXAM_META.scope}`);
  L.push(line);
  L.push(`Student name : ${rec.name}`);
  L.push(`Submitted    : ${fmtDate(rec.submittedAt)}${rec.autoSubmitted ? " (time expired — auto-submitted)" : ""}`);
  L.push(`Time taken   : ${fmtClock(rec.durationSec)}`);
  L.push(`Final score  : ${g.score} / ${g.max}  (${g.percent}%) — ${bandFor(g.percent)}`);
  L.push(`Answers      : correct ${g.correct} · incorrect ${g.incorrect} · unanswered ${g.unanswered} (of ${g.max})`);
  L.push(`Questions    : full ${g.fullQuestions} · partial ${g.partialQuestions} · zero ${g.wrongQuestions} (of ${QUESTIONS.length})`);
  L.push("");
  L.push(thin);
  L.push("LESSON DISTRIBUTION (multi-lesson questions count in each covered lesson):");
  L.push(thin);
  for (const lt of g.lessons) {
    L.push(`  ${lt.title.padEnd(32, " ")} : ${lt.awarded} / ${lt.max}`);
  }
  L.push("");
  for (const qr of g.questions) {
    L.push(thin);
    L.push(`Q${qr.q.n}. ${qr.q.title} — score ${qr.score}/${qr.max}`);
    L.push(`Lessons: ${qr.q.lessons.map((n) => `${n} ${LESSONS[n]}`).join("; ")}`);
    L.push(thin);
    qr.subs.forEach((sr, i) => {
      const label = sr.sub.kind === "vocab" ? `${i + 1}` : String.fromCharCode(97 + i);
      const prompt = sr.sub.kind === "vocab" ? `${sr.sub.ar}  →  English` : sr.sub.prompt;
      L.push(`  ${label}) ${prompt}`);
      L.push(`     Your answer   : ${studentAnswerText(sr.sub, sr.student)}`);
      L.push(`     Correct answer: ${correctAnswerText(sr.sub)}`);
      L.push(`     Mark: ${sr.mark}/1  [${sr.status}]`);
      L.push(`     Note: ${sr.sub.explain}`);
      L.push("");
    });
  }
  L.push(line);
  L.push("MARKING: 1 mark per subpart · partial credit = sum of correct subparts ·");
  L.push("vocabulary is case-insensitive with the listed accepted spellings · no negative marking.");
  L.push(`${EXAM_META.engineer.name} · Phone: ${EXAM_META.engineer.phone} · WhatsApp: ${EXAM_META.engineer.whatsapp}`);
  L.push(line);
  return "\uFEFF" + L.join("\r\n");
}

export function downloadTxt(filename: string, text: string) {
  try {
    const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  } catch {
    const a = document.createElement("a");
    a.href = "data:text/plain;charset=utf-8," + encodeURIComponent(text);
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
  }
}

/* ---------------- local sounds (WebAudio, no files) ---------------- */

let ctx: AudioContext | null = null;

function audio(): AudioContext | null {
  try {
    const AC = (window as unknown as { AudioContext?: typeof AudioContext; webkitAudioContext?: typeof AudioContext });
    const Ctor = AC.AudioContext ?? AC.webkitAudioContext;
    if (!Ctor) return null;
    if (!ctx) ctx = new Ctor();
    if (ctx.state === "suspended") void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

function note(c: AudioContext, freq: number, at: number, dur: number, vol: number, type: OscillatorType) {
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  o.frequency.value = freq;
  g.gain.setValueAtTime(0.0001, at);
  g.gain.exponentialRampToValueAtTime(vol, at + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
  o.connect(g).connect(c.destination);
  o.start(at);
  o.stop(at + dur + 0.05);
}

export function playStartSound(muted: boolean) {
  if (muted) return;
  const c = audio();
  if (!c) return;
  try {
    const t = c.currentTime + 0.02;
    note(c, 659.25, t, 0.16, 0.12, "triangle");
    note(c, 880.0, t + 0.14, 0.22, 0.12, "triangle");
  } catch { /* noop */ }
}

export function playSubmitSound(muted: boolean) {
  if (muted) return;
  const c = audio();
  if (!c) return;
  try {
    const t = c.currentTime + 0.02;
    note(c, 523.25, t, 0.18, 0.11, "triangle");
    note(c, 659.25, t + 0.13, 0.18, 0.11, "triangle");
    note(c, 783.99, t + 0.26, 0.3, 0.12, "triangle");
  } catch { /* noop */ }
}
