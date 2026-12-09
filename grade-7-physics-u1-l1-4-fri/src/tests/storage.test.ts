import { afterEach, beforeEach, describe, expect, it } from "vitest";
import {
  ATTEMPT_KEY,
  RESULTS_KEY,
  SOUND_KEY,
  clearAttempt,
  clearResults,
  loadAttempt,
  loadResults,
  loadSoundPref,
  pushResult,
  saveAttempt,
  saveSoundPref,
} from "../lib/storage";
import { EXAM_ID } from "../config";

class MemoryStorage {
  map = new Map<string, string>();
  get length() {
    return this.map.size;
  }
  key(i: number) {
    return [...this.map.keys()][i] ?? null;
  }
  getItem(k: string) {
    return this.map.get(k) ?? null;
  }
  setItem(k: string, v: string) {
    this.map.set(k, String(v));
  }
  removeItem(k: string) {
    this.map.delete(k);
  }
  clear() {
    this.map.clear();
  }
}

beforeEach(() => {
  (globalThis as unknown as { localStorage: MemoryStorage }).localStorage = new MemoryStorage();
});
afterEach(() => {
  delete (globalThis as unknown as { localStorage?: MemoryStorage }).localStorage;
});

describe("حفظ واستعادة التقدم — مفاتيح معزولة بـ EXAM_ID", () => {
  it("المفاتيح تحمل EXAM_ID هذا الاختبار فقط", () => {
    expect(ATTEMPT_KEY).toBe(`${EXAM_ID}.attempt.v1`);
    expect(RESULTS_KEY).toBe(`${EXAM_ID}.results.v1`);
    expect(SOUND_KEY).toBe(`${EXAM_ID}.sound.v1`);
    expect(EXAM_ID).toBe("grade-7-physics-u1-l1-4-fri");
  });

  it("دورة كاملة: حفظ ثم استعادة بعد إعادة فتح الصفحة", () => {
    saveAttempt({
      version: 1,
      name: "سلمى",
      phase: "quiz",
      answers: { q1b1: "1" },
      index: 3,
      startedAt: "2026-12-09T08:00:00.000Z",
      submitted: false,
    });
    const restored = loadAttempt();
    expect(restored?.name).toBe("سلمى");
    expect(restored?.answers).toEqual({ q1b1: "1" });
    expect(restored?.index).toBe(3);
    expect(restored?.startedAt).toBe("2026-12-09T08:00:00.000Z");
    expect(restored?.phase).toBe("quiz");
  });

  it("يتجاهل النسخ غير المتوافقة والبيانات التالفة", () => {
    localStorage.setItem(ATTEMPT_KEY, JSON.stringify({ version: 2, name: "x", phase: "quiz" }));
    expect(loadAttempt()).toBeNull();
    localStorage.setItem(ATTEMPT_KEY, "{not json");
    expect(loadAttempt()).toBeNull();
  });

  it("المسح يحذف المحاولة فقط", () => {
    saveAttempt({ version: 1, name: "أ", phase: "review", answers: {}, index: 0, startedAt: "2026-12-09T08:00:00.000Z", submitted: false });
    saveSoundPref(false);
    clearAttempt();
    expect(loadAttempt()).toBeNull();
    expect(loadSoundPref()).toBe(false);
  });

  it("سجل النتائج محلي ويُحفظ الأحدث أولاً", () => {
    pushResult({ name: "أ", total: 40, max: 50, percent: 80, correct: 22, wrong: 5, unanswered: 2, submittedAt: "2026-12-09T09:00:00.000Z" });
    pushResult({ name: "ب", total: 50, max: 50, percent: 100, correct: 29, wrong: 0, unanswered: 0, submittedAt: "2026-12-09T10:00:00.000Z" });
    expect(loadResults().map((r) => r.name)).toEqual(["ب", "أ"]);
    clearResults();
    expect(loadResults()).toEqual([]);
  });
});
