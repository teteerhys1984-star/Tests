import { describe, expect, it } from "vitest";
import {
  STATE_VERSION,
  STORAGE_KEY,
  clearState,
  elapsedMs,
  emptyState,
  loadState,
  saveState,
} from "../storage";
import type { PersistedState } from "../storage";

function mockStorage() {
  const map = new Map<string, string>();
  return {
    getItem: (k: string) => map.get(k) ?? null,
    setItem: (k: string, v: string) => void map.set(k, v),
    removeItem: (k: string) => void map.delete(k),
    dump: () => map,
  };
}

describe("الحفظ والاستعادة في localStorage", () => {
  it("يدوّر الحالة كاملة (حفظ ثم قراءة)", () => {
    const store = mockStorage();
    const state: PersistedState = {
      ...emptyState(),
      phase: "exam",
      name: "أحمد العلي",
      startEpoch: 1_700_000_000_000,
      answers: { q1a: { choice: 0 }, q8b: { value: "20" } },
      currentQuestion: 4,
    };
    saveState(state, store);
    const loaded = loadState(store);
    expect(loaded).not.toBeNull();
    expect(loaded?.phase).toBe("exam");
    expect(loaded?.name).toBe("أحمد العلي");
    expect(loaded?.startEpoch).toBe(1_700_000_000_000);
    expect(loaded?.answers).toEqual(state.answers);
    expect(loaded?.currentQuestion).toBe(4);
  });

  it("استعادة بعد «التجديد» لا تُنشئ محاولة جديدة ولا تُصفّر المؤقّت", () => {
    const store = mockStorage();
    const start = Date.now() - 65_000;
    saveState({ ...emptyState(), phase: "exam", name: "سارة", startEpoch: start, answers: { q1a: { choice: 2 } } }, store);

    // «تجديد الصفحة»: قراءة جديدة من نفس التخزين
    const restored = loadState(store);
    expect(restored?.phase).toBe("exam");
    expect(restored?.startEpoch).toBe(start);
    expect(restored?.answers).toEqual({ q1a: { choice: 2 } });

    const elapsed = elapsedMs(restored!, start + 65_000);
    expect(elapsed).toBe(65_000);
    // لا يبدأ من الصفر بعد الاستعادة
    expect(elapsed).toBeGreaterThan(60_000);
  });

  it("يتجاهل نسخة تخزين غير متوافقة بدل رمي خطأ", () => {
    const store = mockStorage();
    store.setItem(STORAGE_KEY, JSON.stringify({ version: STATE_VERSION + 1, phase: "exam" }));
    expect(loadState(store)).toBeNull();

    store.setItem(STORAGE_KEY, "ليس JSON");
    expect(loadState(store)).toBeNull();
  });

  it("المسح يحذف المحاولة", () => {
    const store = mockStorage();
    saveState({ ...emptyState(), phase: "results", name: "خالد" }, store);
    expect(loadState(store)?.phase).toBe("results");
    clearState(store);
    expect(loadState(store)).toBeNull();
  });

  it("الزمن المنقضي لا يكون سالبًا", () => {
    const future = { ...emptyState(), startEpoch: Date.now() + 10_000 };
    expect(elapsedMs(future)).toBe(0);
    const notStarted = emptyState();
    expect(elapsedMs(notStarted)).toBe(0);
  });
});
