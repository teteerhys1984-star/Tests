import { buildAttempt } from "../data/grading";
import { problems } from "../data/questions";
import type { AnswersMap, AttemptRecord } from "./storage";

/** Test-only in-memory Storage; no browser and no real student data. */
export class MemoryStorage {
  private data = new Map<string, string>();

  get length() {
    return this.data.size;
  }

  key(index: number): string | null {
    return Array.from(this.data.keys())[index] ?? null;
  }

  getItem(key: string): string | null {
    return this.data.get(key) ?? null;
  }

  setItem(key: string, value: string): void {
    this.data.set(key, String(value));
  }

  removeItem(key: string): void {
    this.data.delete(key);
  }

  clear(): void {
    this.data.clear();
  }
}

export function perfectAnswers(): AnswersMap {
  return Object.fromEntries(problems.flatMap((problem) => problem.items.map((item) => [item.id, item.correct])));
}

export function makeAttempt(answers: AnswersMap = perfectAnswers()): AttemptRecord {
  return buildAttempt("طالب تجريبي", answers, {
    id: "attempt-test-001",
    startedAt: Date.parse("2026-12-07T09:00:00.000Z"),
    submittedAt: Date.parse("2026-12-07T09:12:34.000Z"),
  });
}
