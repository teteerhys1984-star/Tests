import { describe, expect, it } from "vitest";
import { EXAM_ID, STORAGE_KEYS } from "@/config";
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

const mk = (id: string, total: number): Attempt => ({
  id,
  name: "طالب " + id,
  answers: { g1a: "6" },
  scores: { g1a: 1 },
  total,
  geo: total,
  alg: 0,
  startAt: "2026-12-24T00:00:00.000Z",
  submitAt: "2026-12-24T00:01:00.000Z",
});

describe("عزل التخزين المحلي", () => {
  it("لا يستخدم أي مفتاح من اختبارات المنصة الأخرى", () => {
    const st = new MemStorage();
    st.setItem("math8-exam-v2", JSON.stringify({ name: "طالب آخر" }));
    st.setItem("math8-mute", "1");
    st.setItem("grade-8-math-mixkh-model-a-fri2512:state:v1", "{}");
    st.setItem("pending:grade-8-math-mixkh-model-a-fri2512:abc", "{}");
    const state = emptyState();
    state.name = "سلمى";
    state.answers = { g1a: "6" };
    saveState(state, st);
    expect(loadState(st).name).toBe("سلمى");
    expect(loadState(st).answers).toEqual({ g1a: "6" });
    expect(st.getItem("math8-exam-v2")).toBe(JSON.stringify({ name: "طالب آخر" }));
    expect(st.getItem("grade-8-math-mixkh-model-a-fri2512:state:v1")).toBe("{}");
    expect([...Object.values(STORAGE_KEYS), PENDING_PREFIX].every((k) => k.includes(EXAM_ID))).toBe(true);
    expect(pendingKey("attempt-1")).toBe(`pending:${EXAM_ID}:attempt-1`);
  });

  it("يحفظ ويستعيد المحاولات دون تداخل أو فقدان", () => {
    const st = new MemStorage();
    upsertAttempt(mk("a1", 40), st);
    upsertAttempt(mk("a2", 75), st);
    expect(loadAttempts(st).map((a) => a.id)).toEqual(["a2", "a1"]);
    upsertAttempt(mk("a2", 80), st);
    expect(loadAttempts(st)).toHaveLength(2);
    expect(loadAttempts(st)[0].total).toBe(80);
  });

  it("يتجاهل حالة تالفة أو بشكل من اختبار آخر", () => {
    const st = new MemStorage();
    st.setItem(STORAGE_KEYS.state, "{bad json");
    expect(loadState(st)).toEqual(emptyState());
    st.setItem(STORAGE_KEYS.state, JSON.stringify({ name: "x", answers: [["1"]] }));
    expect(loadState(st)).toEqual(emptyState());
    st.setItem(STORAGE_KEYS.state, JSON.stringify({ name: "x", answers: { zz9: "1" } }));
    expect(loadState(st)).toEqual(emptyState());
    st.setItem(STORAGE_KEYS.attempts, "not-an-array");
    expect(loadAttempts(st)).toEqual([]);
  });
});
