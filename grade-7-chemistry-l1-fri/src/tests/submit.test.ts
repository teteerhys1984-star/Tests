import { describe, expect, it } from "vitest";
import { EXAM_ID } from "../config";
import {
  ATTEMPT_TIMEOUT_MS,
  MAX_ATTEMPTS,
  PENDING_PREFIX,
  RETRY_DELAYS_MS,
  buildPayload,
  gradeLabel,
  pendingKey,
  retryPending,
  sendWithRetry,
  type StorageLike,
} from "../lib/submit";

function memStorage(): StorageLike & { map: Map<string, string> } {
  const map = new Map<string, string>();
  return {
    map,
    get length() {
      return map.size;
    },
    key: (i: number) => [...map.keys()][i] ?? null,
    getItem: (k: string) => map.get(k) ?? null,
    setItem: (k: string, v: string) => void map.set(k, v),
    removeItem: (k: string) => void map.delete(k),
  };
}

const meta = {
  studentName: "طالبة تجريبية",
  startAt: new Date("2026-12-10T08:00:00Z"),
  submitAt: new Date("2026-12-10T08:10:00Z"),
  elapsedMs: 600_000,
};

describe("عقد Google Sheets", () => {
  it("ثوابت الإرسال: 3 محاولات، فاصلان 2s ثم 5s، مهلة 30s", () => {
    expect(MAX_ATTEMPTS).toBe(3);
    expect([...RETRY_DELAYS_MS]).toEqual([2000, 5000]);
    expect(ATTEMPT_TIMEOUT_MS).toBe(30000);
    expect(PENDING_PREFIX).toBe(`pending:${EXAM_ID}:`);
    expect(pendingKey("abc")).toBe(`pending:${EXAM_ID}:abc`);
  });

  it("بنية الحمولة مطابقة للعقد", () => {
    const payload = buildPayload({ attemptId: "a1", meta, answers: {}, reportText: "تقرير" });
    expect(Object.keys(payload).sort()).toEqual(
      [
        "attemptId", "details", "elapsedSec", "examId", "examTitle", "lessons",
        "reportText", "startAt", "studentName", "submitAt", "summary", "token",
      ].sort(),
    );
    expect(payload.examId).toBe(EXAM_ID);
    expect(payload.examTitle).toBe("Grade 7 Chemistry L1-FRI");
    expect(payload.elapsedSec).toBe(600);
    expect(payload.details).toHaveLength(33);
    expect(payload.lessons).toHaveLength(1);
    expect(payload.summary.max).toBe(100);
    expect(Object.keys(payload.summary).sort()).toEqual(
      [
        "correctSubparts", "fullQuestions", "gradeLabel", "max", "partialQuestions",
        "partialSubparts", "percentage", "total", "unansweredSubparts", "wrongQuestions",
        "wrongSubparts",
      ].sort(),
    );
  });

  it("نجاح الإرسال يحذف المعلّق", async () => {
    const storage = memStorage();
    const payload = buildPayload({ attemptId: "a2", meta, answers: {}, reportText: "تقرير" });
    const ok = await sendWithRetry(payload, {
      storage,
      sleep: async () => {},
      fetchImpl: async () => ({ text: async () => JSON.stringify({ ok: true }) }),
    });
    expect(ok).toBe(true);
    expect(storage.map.size).toBe(0);
  });

  it("فشل الإرسال يحفظ المعلّق بالمفتاح الصحيح ثم يعاد بنفس attemptId", async () => {
    const storage = memStorage();
    const payload = buildPayload({ attemptId: "a3", meta, answers: {}, reportText: "تقرير" });
    let calls = 0;
    const ok = await sendWithRetry(payload, {
      storage,
      sleep: async () => {},
      fetchImpl: async () => {
        calls += 1;
        throw new Error("network");
      },
    });
    expect(ok).toBe(false);
    expect(calls).toBe(3);
    expect(storage.map.has(pendingKey("a3"))).toBe(true);

    const seen: string[] = [];
    const sent = await retryPending({
      storage,
      sleep: async () => {},
      fetchImpl: async (_url, init) => {
        seen.push(String(init.body));
        return { text: async () => JSON.stringify({ ok: true }) };
      },
    });
    expect(sent).toBe(1);
    expect(storage.map.size).toBe(0);
    expect(JSON.parse(seen[0]).attemptId).toBe("a3");
  });

  it("التقديرات", () => {
    expect(gradeLabel(95)).toBe("ممتاز");
    expect(gradeLabel(85)).toBe("جيد جداً");
    expect(gradeLabel(75)).toBe("جيد");
    expect(gradeLabel(65)).toBe("مقبول");
    expect(gradeLabel(55)).toBe("يحتاج إلى تحسين");
    expect(gradeLabel(40)).toBe("يحتاج إلى إعادة دراسة");
  });
});
