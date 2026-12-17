import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { EXAM_ID } from "../src/config";
import { addAttempt, clearState, loadAttempts, loadState, saveState, STORE_KEYS, type Attempt, type StudentState } from "../src/lib/store";

class MemoryStorage implements Storage {
  private values = new Map<string, string>();
  get length() { return this.values.size; }
  clear() { this.values.clear(); }
  getItem(key: string) { return this.values.get(key) ?? null; }
  key(index: number) { return [...this.values.keys()][index] ?? null; }
  removeItem(key: string) { this.values.delete(key); }
  setItem(key: string, value: string) { this.values.set(String(key), String(value)); }
}

let storage: MemoryStorage;
let previousStorage: PropertyDescriptor | undefined;

beforeEach(() => {
  previousStorage = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
  storage = new MemoryStorage();
  Object.defineProperty(globalThis, "localStorage", { configurable: true, value: storage });
});

afterEach(() => {
  if (previousStorage) Object.defineProperty(globalThis, "localStorage", previousStorage);
  else delete (globalThis as { localStorage?: Storage }).localStorage;
});

describe("exam-isolated progress and local attempt storage", () => {
  it("namespaces progress, attempts, mute, and teacher session by EXAM_ID", () => {
    expect(Object.values(STORE_KEYS)).toEqual([
      `${EXAM_ID}:state:v1`,
      `${EXAM_ID}:attempts:v1`,
      `${EXAM_ID}:mute:v1`,
      `${EXAM_ID}:teacher:ok`,
    ]);
  });

  it("restores a student's in-progress state after a reload", () => {
    const state: StudentState = {
      name: "طالب اختباري",
      answers: { q1a: { lines: ["m = 60/10"], finals: ["6 kg"], dir: null } },
      phase: "quiz",
      q: 4,
      attemptId: "attempt-test-0001",
      startedAt: "2026-12-17T08:00:00.000Z",
    };
    saveState(state);
    expect(loadState()).toEqual(state);
    expect(storage.getItem(STORE_KEYS.state)).toContain("attempt-test-0001");
    expect(storage.getItem("phys7_u1_state_v1")).toBeNull();
    clearState();
    expect(loadState()).toMatchObject({ name: "", answers: {}, phase: "start", q: 0 });
  });

  it("upserts a repeated attempt ID rather than duplicating the attempt", () => {
    const attempt: Attempt = {
      id: "attempt-test-0001",
      name: "طالب اختباري",
      answers: {},
      startedAt: "2026-12-17T08:00:00.000Z",
      submittedAt: "2026-12-17T08:15:00.000Z",
      elapsedSec: 900,
    };
    addAttempt(attempt);
    addAttempt({ ...attempt, elapsedSec: 901 });
    expect(loadAttempts()).toHaveLength(1);
    expect(loadAttempts()[0].elapsedSec).toBe(901);
  });
});
