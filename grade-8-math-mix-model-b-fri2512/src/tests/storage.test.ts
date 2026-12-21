import { beforeEach, describe, expect, it } from "vitest";
import { EXAM_ID, STORAGE_KEYS } from "../config";
import {
  clearState,
  emptyState,
  isMuted,
  loadAttempts,
  loadState,
  saveState,
  setMuted,
  upsertAttempt,
} from "../lib/storage";
import { gradeExam } from "../lib/grade";
import { fullAnswers } from "./fixtures";

class MemoryStorage {
  private map = new Map<string, string>();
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

const g = globalThis as unknown as { localStorage: MemoryStorage };

beforeEach(() => {
  g.localStorage = new MemoryStorage();
});

const scoresOf = () => {
  const result = gradeExam(fullAnswers());
  return result.items.map((r) => r.fields.map((f) => f.earned));
};

describe("عزل التخزين", () => {
  it("كل مفاتيح التخزين تحتوي EXAM_ID ولا تشبه أي اختبار آخر", () => {
    expect(EXAM_ID).toBe("grade-8-math-mix-model-b-fri2512");
    for (const key of Object.values(STORAGE_KEYS)) expect(key).toContain(EXAM_ID);
    expect(STORAGE_KEYS.state).toBe(`${EXAM_ID}:state:v1`);
    expect(STORAGE_KEYS.attempts).toBe(`${EXAM_ID}:attempts:v1`);
    expect(STORAGE_KEYS.mute).toBe(`${EXAM_ID}:mute:v1`);
    for (const key of Object.values(STORAGE_KEYS)) expect(key).not.toContain("model-a");
  });

  it("يحفظ التقدم ويستعيده", () => {
    const answers = fullAnswers();
    saveState({
      ...emptyState(),
      name: "طالب",
      answers,
      phase: "exam",
      idx: 7,
      startAt: "2026-12-21T08:00:00.000Z",
    });
    const back = loadState();
    expect(back.name).toBe("طالب");
    expect(back.idx).toBe(7);
    expect(back.phase).toBe("exam");
    expect(back.answers).toEqual(answers);
    expect(back.startAt).toBe("2026-12-21T08:00:00.000Z");
  });

  it("يتجاهل الحالة التالفة دون تعطّل", () => {
    g.localStorage.setItem(STORAGE_KEYS.state, "{not json");
    expect(loadState()).toEqual(emptyState());
    g.localStorage.setItem(STORAGE_KEYS.state, JSON.stringify({ idx: 99, phase: "x" }));
    const s = loadState();
    expect(s.idx).toBe(0);
    expect(s.phase).toBe("home");
  });

  it("المحاولات معزولة وتُحدَّث بالمعرّف نفسه", () => {
    const attempt = {
      id: "a1",
      name: "طالب",
      answers: {},
      scores: scoresOf(),
      startAt: "2026-12-21T08:00:00.000Z",
      submittedAt: "2026-12-21T08:10:00.000Z",
    };
    upsertAttempt(attempt);
    upsertAttempt({ ...attempt, name: "طالب 2" });
    const list = loadAttempts();
    expect(list).toHaveLength(1);
    expect(list[0]!.name).toBe("طالب 2");
    expect(list[0]!.scores).toHaveLength(30);
    expect(JSON.parse(g.localStorage.getItem(STORAGE_KEYS.attempts) ?? "[]")).toHaveLength(1);
  });

  it("يرفض المحاولات ذات درجات غير صالحة دون فقدان الأخريات", () => {
    const good = {
      id: "ok",
      name: "طالب",
      answers: {},
      scores: scoresOf(),
      startAt: "2026-12-21T08:00:00.000Z",
      submittedAt: "2026-12-21T08:10:00.000Z",
    };
    const bad = { ...good, id: "bad", scores: [[999]] };
    g.localStorage.setItem(STORAGE_KEYS.attempts, JSON.stringify([good, bad]));
    const list = loadAttempts();
    expect(list).toHaveLength(1);
    expect(list[0]!.id).toBe("ok");
  });

  it("كتم الصوت وحذف الحالة", () => {
    expect(isMuted()).toBe(false);
    setMuted(true);
    expect(isMuted()).toBe(true);
    saveState({ ...emptyState(), name: "x", phase: "exam", idx: 1 });
    clearState();
    expect(g.localStorage.getItem(STORAGE_KEYS.state)).toBeNull();
  });
});
