import type { AnswerMap, AnswerValue, StoredAttempt } from "../types";
import { STORAGE_KEYS } from "../config";
import { QUESTION_ORDER, getPart } from "../data/questions";
import { gradeExam } from "./math";

export interface AttemptState {
  attemptId: string | null;
  name: string;
  started: boolean;
  submitted: boolean;
  order: string[];
  answers: AnswerMap;
  currentQuestion: number;
  startedAt: string | null;
  submittedAt: string | null;
}

export const emptyAttempt = (): AttemptState => ({
  attemptId: null,
  name: "",
  started: false,
  submitted: false,
  order: [...QUESTION_ORDER],
  answers: {},
  currentQuestion: 0,
  startedAt: null,
  submittedAt: null,
});

function validOrder(order: unknown): order is string[] {
  return (
    Array.isArray(order) &&
    order.length === QUESTION_ORDER.length &&
    QUESTION_ORDER.every((id) => order.includes(id))
  );
}

function isoOrNull(value: unknown): string | null {
  return typeof value === "string" && Number.isFinite(Date.parse(value)) ? value : null;
}

function sanitizeAnswer(partId: string, raw: unknown): AnswerValue | null {
  const part = getPart(partId);
  if (!part || typeof raw !== "object" || raw === null) return null;
  const candidate = raw as Record<string, unknown>;
  if (part.kind === "mcq") {
    if (candidate.kind !== "mcq") return null;
    if (candidate.value === null) return { kind: "mcq", value: null };
    const v = candidate.value;
    return Number.isInteger(v) && (v as number) >= 0 && (v as number) < part.options.length
      ? { kind: "mcq", value: v as number }
      : null;
  }
  if (part.kind === "numeric") {
    return candidate.kind === "numeric" && typeof candidate.value === "string"
      ? { kind: "numeric", value: candidate.value.slice(0, 120) }
      : null;
  }
  if (part.kind === "point") {
    return candidate.kind === "point" &&
      typeof candidate.x === "string" &&
      typeof candidate.y === "string"
      ? { kind: "point", x: candidate.x.slice(0, 60), y: candidate.y.slice(0, 60) }
      : null;
  }
  if (candidate.kind !== "order" || !Array.isArray(candidate.value)) return null;
  const validIds = new Set(part.items.map((item) => item.id));
  const seen = new Set<string>();
  const value: string[] = [];
  for (const id of candidate.value) {
    if (typeof id !== "string" || !validIds.has(id) || seen.has(id)) continue;
    seen.add(id);
    value.push(id);
  }
  return { kind: "order", value };
}

export function sanitizeAnswers(raw: unknown): AnswerMap {
  if (typeof raw !== "object" || raw === null || Array.isArray(raw)) return {};
  const answers: AnswerMap = {};
  for (const [partId, value] of Object.entries(raw as Record<string, unknown>)) {
    const clean = sanitizeAnswer(partId, value);
    if (clean) answers[partId] = clean;
  }
  return answers;
}

export function loadAttempt(): AttemptState {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.attempt);
    if (!raw) return emptyAttempt();
    const parsed = JSON.parse(raw) as Partial<AttemptState>;
    const name = typeof parsed.name === "string" ? parsed.name.slice(0, 60) : "";
    const started = Boolean(parsed.started) && Boolean(name);
    const maxIndex = QUESTION_ORDER.length - 1;
    return {
      attemptId: typeof parsed.attemptId === "string" && parsed.attemptId ? parsed.attemptId : null,
      name,
      started,
      submitted: started && Boolean(parsed.submitted),
      order: validOrder(parsed.order) ? [...parsed.order] : [...QUESTION_ORDER],
      answers: sanitizeAnswers(parsed.answers),
      currentQuestion:
        typeof parsed.currentQuestion === "number" && Number.isFinite(parsed.currentQuestion)
          ? Math.max(0, Math.min(maxIndex, Math.floor(parsed.currentQuestion)))
          : 0,
      startedAt: isoOrNull(parsed.startedAt),
      submittedAt: isoOrNull(parsed.submittedAt),
    };
  } catch {
    return emptyAttempt();
  }
}

export function saveAttempt(attempt: AttemptState): void {
  try {
    localStorage.setItem(STORAGE_KEYS.attempt, JSON.stringify(attempt));
  } catch {
    // يستمر الاختبار في الجلسة حتى إذا منع المتصفح التخزين.
  }
}

export function loadAttempts(): StoredAttempt[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.attempts);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const records: StoredAttempt[] = [];
    for (const item of parsed.slice(-100)) {
      if (typeof item !== "object" || item === null) continue;
      const row = item as Partial<StoredAttempt>;
      if (typeof row.id !== "string" || typeof row.name !== "string") continue;
      const order = validOrder(row.order) ? [...row.order] : [...QUESTION_ORDER];
      const answers = sanitizeAnswers(row.answers);
      records.push({
        id: row.id,
        name: row.name.slice(0, 60),
        order,
        answers,
        // يُعاد التصحيح من البنك الحالي والإجابات المجمّدة بدل الوثوق بنتيجة مخزنة.
        result: gradeExam(answers, order),
        startedAt: isoOrNull(row.startedAt) ?? undefined,
        submittedAt: isoOrNull(row.submittedAt) ?? undefined,
        sheetsStatus:
          row.sheetsStatus === "success" || row.sheetsStatus === "failed" || row.sheetsStatus === "sending"
            ? row.sheetsStatus
            : undefined,
      });
    }
    return records;
  } catch {
    return [];
  }
}

export function saveAttempts(attempts: StoredAttempt[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.attempts, JSON.stringify(attempts.slice(-100)));
  } catch {
    // النتيجة الحالية تبقى ظاهرة حتى دون أرشيف محلي.
  }
}

export function loadSoundEnabled(): boolean {
  try {
    return localStorage.getItem(STORAGE_KEYS.sound) !== "off";
  } catch {
    return true;
  }
}

export function saveSoundEnabled(enabled: boolean): void {
  try {
    localStorage.setItem(STORAGE_KEYS.sound, enabled ? "on" : "off");
  } catch {
    // تفضيل صوتي غير جوهري.
  }
}
