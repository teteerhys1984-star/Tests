import { describe, expect, it } from "vitest";
import { EXAM_ID, STORAGE_KEYS } from "@/config";
import { bank } from "@/server/bank";
import { PENDING_PREFIX, pendingKey } from "@/lib/submit";
import { emptyState, loadAttempts, loadState, saveState, upsertAttempt, type Attempt } from "@/lib/storage";

class MemStorage implements Storage {
  private m = new Map<string, string>();
  get length() { return this.m.size; }
  key(i: number) { return [...this.m.keys()][i] ?? null; }
  getItem(k: string) { return this.m.get(k) ?? null; }
  setItem(k: string, v: string) { this.m.set(k, v); }
  removeItem(k: string) { this.m.delete(k); }
  clear() { this.m.clear(); }
}

describe("عزل التخزين المحلي", () => {
  it("لا يستخدم أي مفتاح من اختبارات المنصة الأخرى", () => {
    const st = new MemStorage();
    st.setItem("math8x", JSON.stringify({ name: "طالب آخر" }));
    st.setItem("grade-8-math-mix-model-a-fri2512:state:v1", "{}");
    st.setItem("pending:grade-7-math-model-a-fri2512:abc", "{}");
    const state = emptyState();
    state.name = "سلمى";
    saveState(state, st);
    expect(loadState(st).name).toBe("سلمى");
    expect(st.getItem("math8x")).toBe(JSON.stringify({ name: "طالب آخر" }));
    expect(st.getItem("grade-8-math-mix-model-a-fri2512:state:v1")).toBe("{}");
    expect(st.getItem("pending:grade-7-math-model-a-fri2512:abc")).toBe("{}");
    expect([...Object.values(STORAGE_KEYS), PENDING_PREFIX].every((k) => k.includes(EXAM_ID))).toBe(true);
    expect(pendingKey("attempt-1")).toBe(`pending:${EXAM_ID}:attempt-1`);
  });

  it("يحفظ ويستعيد المحاولات دون تداخل أو فقدان", () => {
    const st = new MemStorage();
    const mk = (id: string, total: number): Attempt => ({
      id,
      name: "طالب " + id,
      answers: bank.map((q) => q.br.map(() => "")),
      scores: bank.map((q) => q.br.map(() => 0)),
      total,
      startAt: "2026-12-24T00:00:00.000Z",
      submitAt: "2026-12-24T00:01:00.000Z",
    });
    upsertAttempt(mk("a1", 40), st);
    upsertAttempt(mk("a2", 75), st);
    expect(loadAttempts(st).map((a) => a.id)).toEqual(["a2", "a1"]);
    upsertAttempt({ ...mk("a2", 80) }, st);
    expect(loadAttempts(st)).toHaveLength(2);
    expect(loadAttempts(st)[0].total).toBe(80);
  });

  it("يتجاهل حالة تالفة أو بم-formed من اختبار آخر", () => {
    const st = new MemStorage();
    st.setItem(STORAGE_KEYS.state, "{bad json");
    expect(loadState(st)).toEqual(emptyState());
    st.setItem(STORAGE_KEYS.state, JSON.stringify({ name: "x", answers: [["1"]] }));
    expect(loadState(st)).toEqual(emptyState());
    st.setItem(STORAGE_KEYS.attempts, "not-an-array");
    expect(loadAttempts(st)).toEqual([]);
  });
});
