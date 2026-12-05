/**
 * حالة المحاولة (Attempt) — نسخة مطابقة لبنية المصدر (attempt في 5th-Arabic):
 *
 *   id, name, startedAt, deadline, answers, idx, submitted, submittedAt,
 *   submitReason, timeUsed, manualScores, finalized, attemptId
 *
 * كل المفاتيح معزولة بـ EXAM_ID (انظر storage.ts)، والمحاولة تُحفظ مع كل تعديل
 * فتُستعاد كما هي عند إعادة فتح الصفحة.
 */
import { DURATION_SEC } from "../config";
import { newAttemptId } from "./submit";
import type { ManualScores } from "./grading";
import type { Answers } from "./types";

export interface Attempt {
  /** معرّف داخلي للمحاولة (المصدر: 'att-' + Date.now().toString(36)). */
  id: string;
  /** معرّف الإرسال إلى Google Sheets (idempotent). */
  attemptId: string;
  name: string;
  startedAt: number;
  deadline: number;
  answers: Answers;
  idx: number;
  submitted: boolean;
  submittedAt: number | null;
  submitReason: "manual" | "time" | null;
  timeUsed: number;
  manualScores: ManualScores;
  finalized: boolean;
}

export function createAttempt(name: string): Attempt {
  const now = Date.now();
  return {
    id: "att-" + now.toString(36),
    attemptId: newAttemptId(),
    name,
    startedAt: now,
    deadline: now + DURATION_SEC * 1000,
    answers: {},
    idx: 0,
    submitted: false,
    submittedAt: null,
    submitReason: null,
    timeUsed: 0,
    manualScores: {},
    finalized: false,
  };
}

/** ثوانٍ متبقية (لا تقل عن صفر). */
export function remainingSec(a: Attempt, now = Date.now()): number {
  return Math.max(0, Math.round((a.deadline - now) / 1000));
}

/**
 * إصلاح محاولة قديمة محفوظة قد لا تحمل الحقول الجديدة (ترقية آمنة للتخزين).
 */
export function normalizeAttempt(a: Attempt | null): Attempt | null {
  if (!a || typeof a !== "object") return null;
  return {
    ...a,
    attemptId: a.attemptId || newAttemptId(),
    answers: a.answers && typeof a.answers === "object" ? a.answers : {},
    idx: typeof a.idx === "number" && a.idx >= 0 ? a.idx : 0,
    manualScores: a.manualScores && typeof a.manualScores === "object" ? a.manualScores : {},
    finalized: !!a.finalized,
    submitted: !!a.submitted,
    submittedAt: a.submittedAt ?? null,
    submitReason: a.submitReason ?? null,
    timeUsed: a.timeUsed ?? 0,
  };
}
