import { describe, expect, it } from "vitest";
import { EXAM_ID, EXAM_TITLE, SHEETS_TOKEN, SHEETS_URL } from "@/config";
import { bank, keyBank, publicBank, qmarks } from "@/server/bank";
import { gradeAll } from "@/server/grade";
import { buildReportText, sum } from "@/lib/report";
import {
  ATTEMPT_TIMEOUT_MS,
  MAX_ATTEMPTS,
  PENDING_PREFIX,
  RETRY_DELAYS_MS,
  buildPayload,
  flushPending,
  newAttemptId,
  pendingKey,
  pendingPayloads,
  resendPending,
  sendWithRetry,
  type FetchLike,
} from "@/lib/submit";

class MemStorage implements Storage {
  private m = new Map<string, string>();
  get length() { return this.m.size; }
  key(i: number) { return [...this.m.keys()][i] ?? null; }
  getItem(k: string) { return this.m.get(k) ?? null; }
  setItem(k: string, v: string) { this.m.set(k, v); }
  removeItem(k: string) { this.m.delete(k); }
  clear() { this.m.clear(); }
}

const qs = publicBank();
const keys = keyBank(false);
const answers = bank.map((q) =>
  q.br.map((b) =>
    b.k === "choice" || b.k === "select"
      ? String(b.idx)
      : b.k === "proof"
        ? b.cr!.map((c) => c.all.map((g) => g[0]).join(" ")).join(" ")
        : b.k === "sci"
          ? b.a![0].replace("*", "×")
          : b.k === "rad"
            ? "5√(2)"
            : b.a![0],
  ),
);
const scores = gradeAll(answers);

function makePayload(attemptId = "attempt-mock-1") {
  const startAt = new Date("2026-12-24T10:00:00.000Z");
  const submitAt = new Date("2026-12-24T10:05:30.000Z");
  return buildPayload({
    attemptId,
    studentName: "طالب اختبار وهمي",
    startAt,
    submitAt,
    answers,
    scores,
    qs,
    keys,
    qmarks,
    reportText: buildReportText({
      name: "طالب اختبار وهمي",
      answers,
      scores,
      qs,
      keys,
      qmarks,
      startAt: startAt.toISOString(),
      submitAt: submitAt.toISOString(),
    }),
  });
}

describe("تكامل Google Sheets بعقد grade5-math-unit1 (Mock Fetch فقط)", () => {
  it("يبني الحمولة بالحقول الاثني عشر والتفاصيل وتوزيع الدروس", () => {
    const p = makePayload();
    expect(Object.keys(p)).toEqual([
      "token", "attemptId", "examId", "examTitle", "studentName", "startAt", "submitAt",
      "elapsedSec", "summary", "lessons", "details", "reportText",
    ]);
    expect(p.token).toBe(SHEETS_TOKEN);
    expect(p.examId).toBe(EXAM_ID);
    expect(p.examTitle).toBe(EXAM_TITLE);
    expect(p.elapsedSec).toBe(330);
    expect(p.summary.total).toBe(100);
    expect(p.summary.max).toBe(100);
    expect(p.summary.percentage).toBe(100);
    expect(p.lessons).toEqual([
      { title: "الهندسة", awarded: 50, max: 50 },
      { title: "الجبر", awarded: 50, max: 50 },
    ]);
    expect(p.details).toHaveLength(sum(qs.map((q) => q.fields.length)));
    expect(p.reportText).toContain("العلامة النهائية: 100/100");
  });

  it("يستعمل Content-Type: text/plain;charset=utf-8 ويعيد المحاولة 3 مرات بفاصل 2 ثم 5 ثوانٍ", async () => {
    const st = new MemStorage();
    const delays: number[] = [];
    const calls: { url: string; init: RequestInit }[] = [];
    const fetchImpl: FetchLike = async (url, init) => {
      calls.push({ url, init });
      return { text: async () => JSON.stringify({ ok: true }) } as Response;
    };
    const ok = await sendWithRetry(makePayload(), {
      fetchImpl,
      storage: st,
      sleep: async (ms) => { delays.push(ms); },
    });
    expect(ok).toBe(true);
    expect(calls).toHaveLength(1);
    expect(calls[0].url).toBe(SHEETS_URL);
    expect((calls[0].init.headers as Record<string, string>)["Content-Type"]).toBe("text/plain;charset=utf-8");
    expect(st.length).toBe(0);
    expect(RETRY_DELAYS_MS).toEqual([2000, 5000]);
    expect(MAX_ATTEMPTS).toBe(3);
    expect(ATTEMPT_TIMEOUT_MS).toBe(30000);

    delays.length = 0;
    calls.length = 0;
    let n = 0;
    const failTwice: FetchLike = async (url, init) => {
      calls.push({ url, init });
      n++;
      return { text: async () => (n >= 3 ? '{"ok":true}' : '{"ok":false}') } as Response;
    };
    const ok2 = await sendWithRetry(makePayload("attempt-retry"), {
      fetchImpl: failTwice,
      storage: st,
      sleep: async (ms) => { delays.push(ms); },
    });
    expect(ok2).toBe(true);
    expect(calls).toHaveLength(3);
    expect(delays).toEqual([2000, 5000]);
  });

  it("يحفظ المحاولة الفاشلة تحت pending:<EXAM_ID>:<attemptId> ويعيد إرسالها بالمعرّف نفسه", async () => {
    const st = new MemStorage();
    const payload = makePayload("attempt-pending-1");
    const ok = await sendWithRetry(payload, {
      fetchImpl: async () => ({ text: async () => "server error" }) as Response,
      storage: st,
      sleep: async () => {},
    });
    expect(ok).toBe(false);
    expect(st.getItem(pendingKey("attempt-pending-1"))).not.toBeNull();
    expect(pendingKey("attempt-pending-1").startsWith(PENDING_PREFIX)).toBe(true);
    expect(st.getItem(pendingKey("attempt-pending-1"))).toContain('"attemptId":"attempt-pending-1"');
    expect(pendingPayloads(st)).toHaveLength(1);
    expect(pendingPayloads(st)[0].payload.attemptId).toBe("attempt-pending-1");

    // مفاتيح اختبار آخر لا تُمسّ
    st.setItem("pending:grade-5-math-unit1:other", '{"attemptId":"other"}');
    const seen: string[] = [];
    const fetchImpl: FetchLike = async (_url, init) => {
      seen.push(JSON.parse(String(init.body)).attemptId);
      return { text: async () => '{"duplicate":true}' } as Response;
    };
    expect(await flushPending({ fetchImpl, storage: st, sleep: async () => {} })).toBe(1);
    expect(seen).toEqual(["attempt-pending-1"]);
    expect(st.getItem("pending:grade-5-math-unit1:other")).toBe('{"attemptId":"other"}');
    expect(st.getItem(pendingKey("attempt-pending-1"))).toBeNull();

    // زر إعادة الإرسال للمحاولة نفسها
    st.setItem(pendingKey("attempt-pending-1"), JSON.stringify(payload));
    const resentIds: string[] = [];
    const okResend = await resendPending(payload, {
      fetchImpl: async (_url, init) => {
        resentIds.push(JSON.parse(String(init.body)).attemptId);
        return { text: async () => '{"ok":true}' } as Response;
      },
      storage: st,
      sleep: async () => {},
    });
    expect(okResend).toBe(true);
    expect(resentIds).toEqual(["attempt-pending-1"]);
    expect(st.getItem(pendingKey("attempt-pending-1"))).toBeNull();
  });

  it("مهلة 30 ثانية تُعدّ فشلاً وتحفظ المعلّق", async () => {
    const st = new MemStorage();
    const ok = await sendWithRetry(makePayload("timeout-attempt"), {
      fetchImpl: () => new Promise<Response>(() => {}),
      storage: st,
      sleep: async () => {},
      timeoutMs: 15,
    });
    expect(ok).toBe(false);
    expect(st.getItem(pendingKey("timeout-attempt"))).not.toBeNull();
    expect(newAttemptId().length).toBeGreaterThan(5);
  });
});
