import {
  QUESTIONS,
  TOTAL_MARKS,
  marksOf,
  type Part,
  type Question,
} from "../data/exam";
import { ATTEMPTS_KEY, PREFS_KEY, STORAGE_KEY as STATE_KEY } from "../config";
import { texToPlain } from "./tex";

/* ─────────────────────────── answers ─────────────────────────── */

export type Answer =
  | { kind: "mcq"; value: string | null }
  | {
      kind: "tf";
      judgment: "true" | "false" | null;
      correction: string | null;
    }
  | { kind: "fill"; values: string[] }
  | { kind: "match"; values: string[] };

export type AnswerMap = Record<string, Answer>;

export function emptyAnswer(part: Part): Answer {
  switch (part.kind) {
    case "mcq":
      return { kind: "mcq", value: null };
    case "tf":
      return { kind: "tf", judgment: null, correction: null };
    case "fill":
      return { kind: "fill", values: part.blanks!.map(() => "") };
    case "match":
      return { kind: "match", values: part.rows!.map(() => "") };
  }
}

export function isAnswered(_part: Part, a: Answer | undefined): boolean {
  if (!a) return false;
  switch (a.kind) {
    case "mcq":
      return a.value !== null;
    case "tf":
      return a.judgment !== null;
    case "fill":
      return a.values.some((v) => v.trim() !== "");
    case "match":
      return a.values.some((v) => v !== "");
    default:
      return false;
  }
}

/* ─────────────────────── normalisation ─────────────────────── */

const AR_DIGITS = "٠١٢٣٤٥٦٧٨٩";
const FA_DIGITS = "۰۱۲۳۴۵۶۷۸۹";
const SUBS = "₀₁₂₃₄₅₆₇₈₉";
const LETTERS = ["A", "B", "C", "D"];

export function normalize(input: string): string {
  let s = (input ?? "").trim();
  s = s.replace(/[\u064B-\u0652\u0640]/g, ""); // tashkeel + tatweel
  s = s.replace(/[أإآٱ]/g, "ا");
  s = s.replace(/ى/g, "ي");
  s = s.replace(/ة/g, "ه");
  s = s.replace(/ؤ/g, "و");
  s = s.replace(/ئ/g, "ي");
  s = s.replace(/[٠-٩]/g, (d) => String(AR_DIGITS.indexOf(d)));
  s = s.replace(/[۰-۹]/g, (d) => String(FA_DIGITS.indexOf(d)));
  s = s.replace(/[₀-₉]/g, (d) => String(SUBS.indexOf(d)));
  s = s.replace(/[\s._]/g, "");
  s = s.replace(/[،؛,؛:"'`؟?]/g, "");
  return s;
}

export function isCorrectText(value: string, accept: string[]): boolean {
  const v = normalize(value);
  if (v === "") return false;
  return accept.some((a) => normalize(a) === v);
}

/* ─────────────────────────── grading ─────────────────────────── */

export type PartResult = {
  questionId: string;
  part: Part;
  earned: number;
  max: number;
  correct: boolean;
  answered: boolean;
  studentText: string;
  correctText: string;
};

export type QuestionResult = {
  question: Question;
  earned: number;
  max: number;
  parts: PartResult[];
};

export type ExamResult = {
  name: string;
  earned: number;
  max: number;
  percent: number;
  correctCount: number;
  wrongCount: number;
  blankCount: number;
  questions: QuestionResult[];
};

export function gradePart(part: Part, answer: Answer | undefined): PartResult {
  const max = marksOf(part);
  let earned = 0;
  let answered = isAnswered(part, answer);
  let studentText = "—";
  let correctText = "";

  if (part.kind === "mcq" && answer?.kind === "mcq") {
    const chosen = part.choices?.find((c) => c.key === answer.value);
    studentText = chosen
      ? `${chosen.key}) ${texToPlain(chosen.text)}${chosen.note ? ` (${chosen.note})` : ""}`
      : "—";
    const right = part.choices?.find((c) => c.key === part.answer);
    correctText = right ? `${right.key}) ${texToPlain(right.text)}` : "";
    if (answer.value && answer.value === part.answer) earned = max;
  }

  if (part.kind === "tf" && answer?.kind === "tf") {
    const jm = part.judgmentMarks ?? 1;
    const cm = part.correctionMarks ?? 0;
    const wantsTrue = part.isTrue === true;
    const judged =
      answer.judgment === (wantsTrue ? "true" : "false");
    if (judged) earned += jm;
    if (!wantsTrue) {
      const ok =
        judged &&
        answer.correction !== null &&
        normalize(answer.correction) === normalize(part.correctionAnswer ?? "");
      if (ok) earned += cm;
      const chosen = part.correctionOptions?.find(
        (o) => normalize(o) === normalize(answer.correction ?? ""),
      );
      studentText = `${answer.judgment === "true" ? "صحيح" : answer.judgment === "false" ? "خطأ" : "—"}${chosen ? ` — التصحيح: ${texToPlain(chosen)}` : ""}`;
      correctText = `خطأ — التصحيح: ${texToPlain(part.correctionAnswer ?? "")}`;
    } else {
      studentText = answer.judgment === "true" ? "صحيح" : answer.judgment === "false" ? "خطأ" : "—";
      correctText = "صحيح";
    }
  }

  if (part.kind === "fill" && answer?.kind === "fill") {
    let good = 0;
    const mine: string[] = [];
    const right: string[] = [];
    part.blanks!.forEach((b, i) => {
      const v = answer.values[i] ?? "";
      mine.push(`${texToPlain(b.label)}: ${v.trim() === "" ? "—" : v}`);
      right.push(`${texToPlain(b.label)}: ${texToPlain(b.accept[0])}`);
      if (isCorrectText(v, b.accept)) good += 1;
    });
    earned = good;
    studentText = mine.join(" | ");
    correctText = right.join(" | ");
  }

  if (part.kind === "match" && answer?.kind === "match") {
    let good = 0;
    const mine: string[] = [];
    const right: string[] = [];
    part.rows!.forEach((r, i) => {
      const v = answer.values[i] ?? "";
      const idx = r.options.findIndex(
        (o, oi) => LETTERS[oi] === v || normalize(o) === normalize(v),
      );
      const chosen = idx >= 0 ? r.options[idx] : "";
      mine.push(`${texToPlain(r.left)} ← ${chosen ? texToPlain(chosen) : "—"}`);
      right.push(`${texToPlain(r.left)} ← ${texToPlain(r.answer)}`);
      if (chosen && normalize(chosen) === normalize(r.answer)) good += 1;
    });
    earned = good;
    studentText = mine.join(" | ");
    correctText = right.join(" | ");
  }

  return {
    questionId: part.id.split("-")[0],
    part,
    earned,
    max,
    correct: earned >= max,
    answered,
    studentText,
    correctText,
  };
}

export function gradeExam(name: string, answers: AnswerMap): ExamResult {
  const questions: QuestionResult[] = QUESTIONS.map((q) => {
    const parts = q.parts.map((p) => gradePart(p, answers[p.id]));
    return {
      question: q,
      earned: parts.reduce((s, p) => s + p.earned, 0),
      max: parts.reduce((s, p) => s + p.max, 0),
      parts,
    };
  });
  const earned = questions.reduce((s, q) => s + q.earned, 0);
  const max = questions.reduce((s, q) => s + q.max, 0);
  let correctCount = 0;
  let wrongCount = 0;
  let blankCount = 0;
  questions.forEach((q) =>
    q.parts.forEach((p) => {
      if (!p.answered) blankCount += 1;
      else if (p.correct) correctCount += 1;
      else wrongCount += 1;
    }),
  );
  return {
    name,
    earned,
    max,
    percent: max === 0 ? 0 : Math.round((earned / max) * 1000) / 10,
    correctCount,
    wrongCount,
    blankCount,
    questions,
  };
}

export const PART_COUNT = QUESTIONS.reduce((s, q) => s + q.parts.length, 0);
export { TOTAL_MARKS };

/* ─────────────────────────── storage ─────────────────────────── */

export type SavedState = {
  name: string;
  answers: AnswerMap;
  submitted?: boolean;
  /** معرّف المحاولة — يبقى نفسه عند إعادة الإرسال اليدوي (منع التكرار على الخادم). */
  attemptId?: string;
  startedAt?: number;
  submittedAt?: number;
};

export function saveState(state: SavedState) {
  try {
    localStorage.setItem(STATE_KEY, JSON.stringify(state));
  } catch {
    /* storage unavailable — the exam still works in memory */
  }
}

export function loadState(): SavedState | null {
  try {
    const raw = localStorage.getItem(STATE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as SavedState;
    if (!parsed || typeof parsed.name !== "string" || !parsed.answers)
      return null;
    return parsed;
  } catch {
    return null;
  }
}

export function clearState() {
  try {
    localStorage.removeItem(STATE_KEY);
  } catch {
    /* ignore */
  }
}

export type AttemptRecord = {
  name: string;
  earned: number;
  max: number;
  percent: number;
  correctCount: number;
  wrongCount: number;
  blankCount: number;
  perQuestion: { id: string; earned: number; max: number }[];
};

export function saveAttempt(record: AttemptRecord) {
  try {
    const all = loadAttempts();
    all.push(record);
    localStorage.setItem(ATTEMPTS_KEY, JSON.stringify(all.slice(-60)));
  } catch {
    /* ignore */
  }
}

export function loadAttempts(): AttemptRecord[] {
  try {
    const raw = localStorage.getItem(ATTEMPTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as AttemptRecord[]) : [];
  } catch {
    return [];
  }
}

export function clearAttempts() {
  try {
    localStorage.removeItem(ATTEMPTS_KEY);
  } catch {
    /* ignore */
  }
}

export function loadMuted(): boolean {
  try {
    return localStorage.getItem(PREFS_KEY) === "muted";
  } catch {
    return false;
  }
}

export function saveMuted(muted: boolean) {
  try {
    localStorage.setItem(PREFS_KEY, muted ? "muted" : "on");
  } catch {
    /* ignore */
  }
}

/* ─────────────────────────── TXT report ─────────────────────────── */

export function buildReport(result: ExamResult): string {
  const L: string[] = [];
  const line = (s = "") => L.push(s);

  line("════════════════════════════════════════════════════════");
  line("  Grade 8 – Chemistry Examination — تقرير النتيجة");
  line("  الوحدة الأولى — الكيمياء البنيوية");
  line("════════════════════════════════════════════════════════");
  line();
  line(`اسم الطالب: ${result.name}`);
  line(`العلامة النهائية: ${result.earned} من ${result.max}`);
  line(`النسبة المئوية: ${result.percent}%`);
  line(
    `عدد الفروع: ${result.correctCount + result.wrongCount + result.blankCount} — صحيح: ${result.correctCount} — يحتاج مراجعة: ${result.wrongCount} — غير مجاب: ${result.blankCount}`,
  );
  line();

  result.questions.forEach((qr, qi) => {
    line("────────────────────────────────────────────────────────");
    line(`السؤال ${qi + 1}   (${qr.earned} / ${qr.max})`);
    line(texToPlain(qr.question.stem));
    line();
    qr.parts.forEach((pr) => {
      line(`  ● ${pr.part.id}  (${pr.earned} / ${pr.max})`);
      line(`    ${texToPlain(pr.part.prompt)}`);
      if (pr.part.kind === "tf" && pr.part.statement) {
        line(`    العبارة: ${texToPlain(pr.part.statement)}`);
      }
      if (pr.part.kind === "mcq") {
        pr.part.choices?.forEach((c) => {
          line(
            `      ${c.key}) ${texToPlain(c.text)}${c.note ? ` — ${c.note}` : ""}`,
          );
        });
      }
      if (pr.part.kind === "tf" && pr.part.correctionOptions) {
        pr.part.correctionOptions.forEach((o, i) => {
          line(`      ${String.fromCharCode(65 + i)}) ${texToPlain(o)}`);
        });
      }
      if (pr.part.kind === "fill") {
        pr.part.blanks!.forEach((b) => {
          line(`      ${texToPlain(b.label)}  →  ${texToPlain(b.accept[0])}`);
        });
      }
      if (pr.part.kind === "match") {
        pr.part.rows!.forEach((r) => {
          line(`      ${texToPlain(r.left)} ← ${texToPlain(r.answer)}`);
        });
      }
      line(`    إجابة الطالب: ${pr.studentText}`);
      line(`    الإجابة النموذجية: ${pr.correctText}`);
      if (pr.part.working?.length) {
        line("    خطوات الحل:");
        pr.part.working.forEach((w) => line(`      - ${texToPlain(w)}`));
      }
      line(`    التفسير العلمي: ${texToPlain(pr.part.explain)}`);
      line();
    });
  });

  line("════════════════════════════════════════════════════════");
  line("انتهى التقرير — Grade 8 – Chemistry Examination");
  line("════════════════════════════════════════════════════════");
  return L.join("\n");
}

export function downloadReport(result: ExamResult) {
  const text = buildReport(result);
  const blob = new Blob(["\uFEFF" + text], {
    type: "text/plain;charset=utf-8",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  const safe = result.name.replace(/[\\/:*?"<>|]/g, "").trim() || "student";
  a.href = url;
  a.download = `chemistry-grade8-${safe}.txt`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
