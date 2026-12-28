import { describe, expect, it } from "vitest";
import { EXAM_ID, SHEETS_TOKEN, SHEETS_URL } from "../src/config";
import { groups, items, TOTAL } from "../src/exam";
import { blank, type Attempt } from "../src/grade";
import {
  ATTEMPT_TIMEOUT_MS,
  MAX_ATTEMPTS,
  PENDING_PREFIX,
  RETRY_DELAYS_MS,
  buildPayload,
  pendingKey,
  retryPending,
  sendWithRetry,
  type FetchLike,
  type StorageLike,
  type SubmissionPayload,
} from "../src/submit";

class MemoryStorage implements StorageLike {
  data = new Map<string, string>();
  get length() {
    return this.data.size;
  }
  key(i: number) {
    return [...this.data.keys()][i] ?? null;
  }
  getItem(k: string) {
    return this.data.get(k) ?? null;
  }
  setItem(k: string, v: string) {
    this.data.set(k, v);
  }
  removeItem(k: string) {
    this.data.delete(k);
  }
}

const attempt: Attempt = { ...blank(), name: "طالب تجريبي" };
attempt.work[0] = { fields: [], choice: 0 }; // |y| الإجابة الصحيحة
const input = {
  attempt,
  attemptId: "attempt-test-123",
  startAt: "2026-12-28T08:00:00.000Z",
  submitAt: "2026-12-28T08:10:00.000Z",
  elapsedSec: 600,
};

describe("عقد Google Sheets (Mock Fetch فقط)", () => {
  it("يبني الحقول بالترتيب المعتمد", () => {
    const p = buildPayload(input);
    expect(Object.keys(p)).toEqual([
      "token",
      "attemptId",
      "examId",
      "examTitle",
      "studentName",
      "startAt",
      "submitAt",
      "elapsedSec",
      "summary",
      "lessons",
      "details",
      "reportText",
    ]);
    expect(p.token).toBe(SHEETS_TOKEN);
    expect(p.examId).toBe(EXAM_ID);
    expect(p.summary.max).toBe(TOTAL);
    expect(p.summary.max).toBe(600);
    expect(p.details).toHaveLength(items.length);
    expect(p.lessons).toHaveLength(groups.length);
    expect(Object.keys(p.lessons[0])).toEqual(["title", "awarded", "max"]);
    expect(Object.keys(p.details[0])).toEqual([
      "q",
      "qTitle",
      "lessons",
      "label",
      "status",
      "awarded",
      "marks",
      "studentAnswer",
      "correctAnswer",
    ]);
    expect(p.details[0].studentAnswer).toBe("y");
    expect(p.details[0].status).toBe("correct");
  });

  it("يرسل text/plain ويحاول 3 مرات بانتظار 2 ثم 5 ثوانٍ", async () => {
    const headers: unknown[] = [];
    const delays: number[] = [];
    let calls = 0;
    const fetchImpl: FetchLike = async (url, init) => {
      expect(url).toBe(SHEETS_URL);
      calls++;
      headers.push(init.headers);
      return { text: async () => '{"ok":false}' };
    };
    const ok = await sendWithRetry(buildPayload(input), {
      fetchImpl,
      storage: new MemoryStorage(),
      sleep: async (ms) => {
        delays.push(ms);
      },
    });
    expect(ok).toBe(false);
    expect(calls).toBe(MAX_ATTEMPTS);
    expect(MAX_ATTEMPTS).toBe(3);
    expect(RETRY_DELAYS_MS).toEqual([2000, 5000]);
    expect(delays).toEqual([2000, 5000]);
    expect(ATTEMPT_TIMEOUT_MS).toBe(30000);
    for (const h of headers)
      expect(h).toEqual({ "Content-Type": "text/plain;charset=utf-8" });
  });

  it("يحفظ الفشل بالمفتاح pending:<EXAM_ID>:<attemptId> ثم يعيد الإرسال بالمعرّف نفسه", async () => {
    const storage = new MemoryStorage();
    const failing: FetchLike = async () => ({ text: async () => "not-json" });
    expect(
      await sendWithRetry(buildPayload(input), {
        fetchImpl: failing,
        storage,
        sleep: async () => {},
      }),
    ).toBe(false);
    const key = pendingKey(input.attemptId);
    expect(key).toBe(`pending:${EXAM_ID}:${input.attemptId}`);
    expect(key.startsWith(PENDING_PREFIX)).toBe(true);

    const sent: SubmissionPayload[] = [];
    const ok: FetchLike = async (_u, init) => {
      sent.push(JSON.parse(String(init.body)));
      return { text: async () => '{"ok":true}' };
    };
    storage.setItem("pending:other-exam:1", "{}");
    expect(
      await retryPending({ fetchImpl: ok, storage, sleep: async () => {} }),
    ).toBe(1);
    expect(sent[0].attemptId).toBe(input.attemptId);
    expect(storage.getItem(key)).toBeNull();
    // لا يلمس حمولات اختبار آخر
    expect(storage.getItem("pending:other-exam:1")).toBe("{}");
  });

  it("ينجح عند ردّ ok:true بمحاولة واحدة ويحذف المعلّق", async () => {
    const storage = new MemoryStorage();
    let calls = 0;
    const fetchImpl: FetchLike = async () => {
      calls++;
      return { text: async () => '{"ok":true}' };
    };
    expect(
      await sendWithRetry(buildPayload(input), {
        fetchImpl,
        storage,
        sleep: async () => {},
      }),
    ).toBe(true);
    expect(calls).toBe(1);
    expect(storage.length).toBe(0);
  });
});
