import { STORAGE_KEYS } from "../config";

/** بيانات المحاولة المجمّدة عند التسليم (لإرسال Google Sheets فقط) */
export interface AttemptMeta {
  attemptId: string;
  startAt: string;
  submitAt: string;
  elapsedSec: number;
}

export interface Persisted {
  name: string;
  answers: Record<string, unknown>;
  submitted: boolean;
  muted: boolean;
  screen: "welcome" | "quiz" | "review" | "results" | "teacher";
  startedAt?: number;
  meta?: AttemptMeta;
  /** تأكّد وصول النتيجة إلى الخادم */
  sent?: boolean;
}

const KEY = STORAGE_KEYS.session;

const EMPTY: Persisted = {
  name: "",
  answers: {},
  submitted: false,
  muted: false,
  screen: "welcome",
};

export function loadState(): Persisted {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return { ...EMPTY };
    const parsed = JSON.parse(raw) as Partial<Persisted>;
    return {
      name: typeof parsed.name === "string" ? parsed.name : "",
      answers: parsed.answers && typeof parsed.answers === "object" ? parsed.answers : {},
      submitted: parsed.submitted === true,
      muted: parsed.muted === true,
      screen:
        parsed.screen === "quiz" || parsed.screen === "review" || parsed.screen === "results" || parsed.screen === "teacher"
          ? parsed.screen
          : parsed.submitted
            ? "results"
            : parsed.name
              ? "quiz"
              : "welcome",
      startedAt: typeof parsed.startedAt === "number" ? parsed.startedAt : undefined,
      meta: parsed.meta && typeof parsed.meta.attemptId === "string" ? parsed.meta : undefined,
      sent: parsed.sent === true,
    };
  } catch {
    return { ...EMPTY };
  }
}

export function saveState(s: Persisted) {
  try {
    localStorage.setItem(KEY, JSON.stringify(s));
  } catch {
    /* التخزين المحلي غير متاح */
  }
}

const TAB_KEY = STORAGE_KEYS.tab;

/** حفظ التبويب المفتوح ليعود الطالب إلى نفس السؤال بعد التحديث. */
export function loadTab(): number {
  try {
    const v = Number(localStorage.getItem(TAB_KEY));
    return Number.isInteger(v) && v >= 0 && v < 12 ? v : 0;
  } catch {
    return 0;
  }
}

export function saveTab(v: number) {
  try {
    localStorage.setItem(TAB_KEY, String(v));
  } catch {
    /* تجاهل */
  }
}

export function clearState() {
  try {
    localStorage.removeItem(KEY);
    localStorage.removeItem(TAB_KEY);
  } catch {
    /* تجاهل */
  }
}

/** تقرير TXT بترميز UTF-8 (مع BOM) — بلا أي بيانات وقت. */
export function downloadTxt(filename: string, content: string) {
  const blob = new Blob(["\uFEFF" + content], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

export function safeFileName(name: string): string {
  const cleaned = name.replace(/[\\/:*?"<>|]+/g, "").trim().replace(/\s+/g, "-");
  return cleaned || "طالب";
}
