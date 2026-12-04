/**
 * اختبارات عقد Google Sheets — تطبيق حرفي لعقد grade5-math-unit1.
 *
 * كل الاختبارات هنا بـ Mock Fetch وتخزين وهمي وsleep وهمي: لا يُنفَّذ أي
 * اتصال حقيقي ولا تُرسل أي بيانات طلاب حقيقية أثناء التطوير أو الاختبارات.
 */
import { describe, expect, it, vi } from "vitest";
import { EXAM_ID, EXAM_TITLE, SHEETS_TOKEN, SHEETS_URL } from "../config";
import { EXAM, TOTAL_MARKS, TOTAL_SUBPARTS } from "../data/exam";
import { summarize, type Answers } from "./grade";
import type { AttemptMeta } from "./report";
import {
  ATTEMPT_TIMEOUT_MS,
  MAX_ATTEMPTS,
  PENDING_PREFIX,
  RETRY_DELAYS_MS,
  buildPayload,
  buildPayloadFromAnswers,
  newAttemptId,
  pendingKey,
  retryPending,
  sendWithRetry,
  type FetchLike,
  type StorageLike,
  type SubmissionPayload,
} from "./submit";

const meta: AttemptMeta = {
  studentName: "طالب تجريبي",
  section: "الثامن أ",
  startedAt: new Date("2026-12-04T08:00:00Z").getTime(),
  submittedAt: new Date("2026-12-04T08:45:00Z").getTime(),
  elapsedSec: 2700,
};

const allCorrect = (): Answers => {
  const a: Answers = {};
  for (const q of EXAM) for (const sp of q.subparts) a[sp.id] = sp.correct;
  return a;
};

/* ---------- بدائل قابلة للحقن ---------- */

class FakeStorage implements StorageLike {
  private map = new Map<string, string>();
  get length() {
    return this.map.size;
  }
  key(i: number): string | null {
    return [...this.map.keys()][i] ?? null;
  }
  getItem(k: string): string | null {
    return this.map.get(k) ?? null;
  }
  setItem(k: string, v: string): void {
    this.map.set(k, v);
  }
  removeItem(k: string): void {
    this.map.delete(k);
  }
  keys(): string[] {
    return [...this.map.keys()];
  }
}

interface RecordedCall {
  url: string;
  init: RequestInit;
}

function mockFetchSequence(replies: Array<"ok" | "duplicate" | "bad" | "reject">): {
  fetchImpl: FetchLike;
  calls: RecordedCall[];
} {
  const calls: RecordedCall[] = [];
  let i = 0;
  const fetchImpl: FetchLike = (url, init) => {
    calls.push({ url, init });
    const mode = replies[Math.min(i, replies.length - 1)];
    i++;
    if (mode === "reject") return Promise.reject(new Error("network down"));
    const body = mode === "ok" ? '{"ok":true}' : mode === "duplicate" ? '{"duplicate":true}' : "<html>not json</html>";
    return Promise.resolve({ text: () => Promise.resolve(body) });
  };
  return { fetchImpl, calls };
}

const sleepSpy = () => {
  const delays: number[] = [];
  const sleep = async (ms: number) => {
    delays.push(ms);
  };
  return { sleep, delays };
};

function basePayload(): SubmissionPayload {
  return buildPayloadFromAnswers(newAttemptId(), meta, allCorrect());
}

/* ---------- العقد ---------- */

describe("payload contract (identical to grade5-math-unit1)", () => {
  it("has exactly the agreed top-level fields", () => {
    const p = basePayload();
    expect(Object.keys(p).sort()).toEqual(
      [
        "attemptId",
        "details",
        "elapsedSec",
        "examId",
        "examTitle",
        "lessons",
        "reportText",
        "startAt",
        "studentName",
        "submitAt",
        "summary",
        "token",
      ].sort(),
    );
    expect(p.token).toBe(SHEETS_TOKEN);
    expect(p.examId).toBe(EXAM_ID);
    expect(p.examTitle).toBe(EXAM_TITLE);
    expect(p.studentName).toBe("طالب تجريبي");
    expect(p.startAt).toBe("2026-12-04T08:00:00.000Z");
    expect(p.submitAt).toBe("2026-12-04T08:45:00.000Z");
    expect(p.elapsedSec).toBe(2700);
  });

  it("summary matches the grading numbers exactly", () => {
    const p = basePayload();
    expect(Object.keys(p.summary).sort()).toEqual(
      [
        "correctSubparts",
        "fullQuestions",
        "gradeLabel",
        "max",
        "partialQuestions",
        "partialSubparts",
        "percentage",
        "total",
        "unansweredSubparts",
        "wrongQuestions",
        "wrongSubparts",
      ].sort(),
    );
    expect(p.summary.total).toBe(60);
    expect(p.summary.max).toBe(TOTAL_MARKS);
    expect(p.summary.percentage).toBe(100);
    expect(p.summary.gradeLabel).toBe("ممتاز");
    expect(p.summary.correctSubparts).toBe(TOTAL_SUBPARTS);
    expect(p.summary.partialSubparts).toBe(0);
    expect(p.summary.wrongSubparts).toBe(0);
    expect(p.summary.unansweredSubparts).toBe(0);
  });

  it("details have one row per subpart with the report wording", () => {
    const p = basePayload();
    expect(p.details).toHaveLength(TOTAL_SUBPARTS);
    expect(Object.keys(p.details[0]).sort()).toEqual(
      ["awarded", "correctAnswer", "label", "lessons", "marks", "q", "qTitle", "status", "studentAnswer"].sort(),
    );
    const first = p.details[0];
    expect(first.q).toBe(1);
    expect(first.label).toBe("1.1");
    expect(first.status).toBe("إجابة صحيحة");
    expect(first.awarded).toBe(1);
    expect(first.marks).toBe(1);
    expect(first.studentAnswer).toBe("A - ferry");
    expect(first.correctAnswer).toBe("A - ferry");
    const q6 = p.details.find((d) => d.label === "6.1")!;
    expect(q6.marks).toBe(2);
    expect(q6.lessons).toBe("Lessons 1, 2, 3, 4 (integrated)");
  });

  it("lessons rows come from the same lessonTotals as the report", () => {
    const p = basePayload();
    expect(p.lessons).toHaveLength(4);
    for (const l of p.lessons) {
      expect(Object.keys(l).sort()).toEqual(["awarded", "max", "title"]);
      expect(l.awarded).toBe(l.max);
    }
  });

  it("reportText is the Arabic report (UTF-8) with name and grade", () => {
    const p = basePayload();
    expect(p.reportText).toContain("طالب تجريبي");
    expect(p.reportText).toContain("الشعبة                 : الثامن أ");
    expect(p.reportText).toContain("توزيع العلامات على الدروس");
    expect(p.reportText).toContain("ممتاز");
  });

  it("rebuilding with the same attemptId yields the identical payload (safe resend)", () => {
    const answers = allCorrect();
    const attemptId = newAttemptId();
    const a = buildPayloadFromAnswers(attemptId, meta, answers);
    const b = buildPayloadFromAnswers(attemptId, meta, answers);
    expect(JSON.stringify(a)).toBe(JSON.stringify(b));
  });

  it("newAttemptId returns unique non-empty ids", () => {
    const ids = new Set(Array.from({ length: 50 }, () => newAttemptId()));
    expect(ids.size).toBe(50);
    for (const id of ids) expect(id.length).toBeGreaterThan(4);
  });

  it("buildPayload works from precomputed results (no re-grading drift)", () => {
    const answers = allCorrect();
    const s = summarize(answers);
    const p2 = buildPayload({
      attemptId: "id-1",
      meta,
      answers,
      results: s.results,
      reportText: "REPORT",
    });
    expect(p2.attemptId).toBe("id-1");
    expect(p2.reportText).toBe("REPORT");
    expect(p2.details).toHaveLength(TOTAL_SUBPARTS);
    expect(p2.summary.total).toBe(60);
  });
});

/* ---------- الإرسال ---------- */

describe("sendWithRetry (3 attempts, 2s then 5s, 30s timeout, text/plain)", () => {
  it("posts to the Apps Script URL with Content-Type text/plain;charset=utf-8 and JSON body", async () => {
    const { fetchImpl, calls } = mockFetchSequence(["ok"]);
    const storage = new FakeStorage();
    const ok = await sendWithRetry(basePayload(), { fetchImpl, storage, sleep: async () => {} });
    expect(ok).toBe(true);
    expect(calls).toHaveLength(1);
    expect(calls[0].url).toBe(SHEETS_URL);
    expect(calls[0].init.method).toBe("POST");
    expect((calls[0].init.headers as Record<string, string>)["Content-Type"]).toBe("text/plain;charset=utf-8");
    const body = JSON.parse(String(calls[0].init.body)) as SubmissionPayload;
    expect(body.examId).toBe(EXAM_ID);
  });

  it("retries up to 3 attempts with delays [2000, 5000]ms and gives up saving pending", async () => {
    const { fetchImpl, calls } = mockFetchSequence(["reject"]);
    const storage = new FakeStorage();
    const { sleep, delays } = sleepSpy();
    const payload = basePayload();
    const ok = await sendWithRetry(payload, { fetchImpl, storage, sleep });
    expect(ok).toBe(false);
    expect(calls).toHaveLength(MAX_ATTEMPTS);
    expect(delays).toEqual([...RETRY_DELAYS_MS]);
    expect(RETRY_DELAYS_MS).toEqual([2000, 5000]);
    expect(MAX_ATTEMPTS).toBe(3);
    // الحمولة محفوظة معلّقة بنفس attemptId
    expect(storage.getItem(pendingKey(payload.attemptId))).toBe(JSON.stringify(payload));
  });

  it("succeeds on second attempt and stores nothing pending", async () => {
    const { fetchImpl, calls } = mockFetchSequence(["bad", "ok"]);
    const storage = new FakeStorage();
    const { sleep, delays } = sleepSpy();
    const payload = basePayload();
    const ok = await sendWithRetry(payload, { fetchImpl, storage, sleep });
    expect(ok).toBe(true);
    expect(calls).toHaveLength(2);
    expect(delays).toEqual([2000]);
    expect(storage.getItem(pendingKey(payload.attemptId))).toBeNull();
  });

  it("accepts duplicate:true as success (server already has the attempt)", async () => {
    const { fetchImpl } = mockFetchSequence(["duplicate"]);
    const ok = await sendWithRetry(basePayload(), { fetchImpl, storage: new FakeStorage(), sleep: async () => {} });
    expect(ok).toBe(true);
  });

  it("treats ok:false and non-JSON replies as failure", async () => {
    const no1 = mockFetchSequence(["bad"]);
    const s1 = sleepSpy();
    expect(await sendWithRetry(basePayload(), { fetchImpl: no1.fetchImpl, storage: new FakeStorage(), sleep: s1.sleep })).toBe(false);
    expect(no1.calls).toHaveLength(3);

    const reply = { fetchImpl: (() => Promise.resolve({ text: () => Promise.resolve('{"ok":false}') })) as FetchLike };
    const s2 = sleepSpy();
    expect(await sendWithRetry(basePayload(), { fetchImpl: reply.fetchImpl, storage: new FakeStorage(), sleep: s2.sleep })).toBe(false);
  });

  it("default timeout is 30s and a hung request counts as failure", async () => {
    expect(ATTEMPT_TIMEOUT_MS).toBe(30000);
    const hung: FetchLike = () => new Promise(() => {});
    const payload = basePayload();
    const ok = await sendWithRetry(payload, {
      fetchImpl: hung,
      storage: new FakeStorage(),
      sleep: async () => {},
      timeoutMs: 20,
    });
    expect(ok).toBe(false);
  });

  it("pending key is scoped to this EXAM_ID and resend keeps the same attemptId", async () => {
    expect(PENDING_PREFIX).toBe(`pending:${EXAM_ID}:`);
    const payload = basePayload();
    expect(pendingKey(payload.attemptId)).toBe(`pending:${EXAM_ID}:${payload.attemptId}`);
    const storage = new FakeStorage();
    storage.setItem(pendingKey(payload.attemptId), JSON.stringify(payload));
    const { fetchImpl, calls } = mockFetchSequence(["ok"]);
    const sent = await retryPending({ fetchImpl, storage, sleep: async () => {} });
    expect(sent).toBe(1);
    expect(calls).toHaveLength(1);
    const body = JSON.parse(String(calls[0].init.body)) as SubmissionPayload;
    expect(body.attemptId).toBe(payload.attemptId);
    expect(storage.getItem(pendingKey(payload.attemptId))).toBeNull();
  });

  it("retryPending refreshes the token from current config and leaves other exams untouched", async () => {
    const storage = new FakeStorage();
    const stale = { ...basePayload(), token: "OLD-TOKEN" };
    storage.setItem(pendingKey(stale.attemptId), JSON.stringify(stale));
    storage.setItem("pending:other-exam:xyz", JSON.stringify({ attemptId: "xyz" }));
    storage.setItem("grade-8-english-l1-to-l4:answers", "{}");
    const { fetchImpl, calls } = mockFetchSequence(["ok"]);
    await retryPending({ fetchImpl, storage, sleep: async () => {} });
    const body = JSON.parse(String(calls[0].init.body)) as SubmissionPayload;
    expect(body.token).toBe(SHEETS_TOKEN);
    expect(calls).toHaveLength(1);
    expect(storage.getItem("pending:other-exam:xyz")).not.toBeNull();
    expect(storage.getItem("grade-8-english-l1-to-l4:answers")).toBe("{}");
  });

  it("keeps failed pending payloads for later and never throws without storage", async () => {
    const { fetchImpl } = mockFetchSequence(["reject"]);
    const payload = basePayload();
    const ok = await sendWithRetry(payload, { fetchImpl, storage: null, sleep: async () => {} });
    expect(ok).toBe(false);
    // لا تخزين — لا خطأ
    const sent = await retryPending({ fetchImpl, storage: null, sleep: async () => {} });
    expect(sent).toBe(0);
  });

  it("a corrupted pending entry is skipped without throwing", async () => {
    const storage = new FakeStorage();
    storage.setItem(pendingKey("broken"), "{not json");
    const { fetchImpl, calls } = mockFetchSequence(["ok"]);
    const sent = await retryPending({ fetchImpl, storage, sleep: async () => {} });
    expect(sent).toBe(0);
    expect(calls).toHaveLength(0);
    expect(storage.getItem(pendingKey("broken"))).not.toBeNull();
  });

  it("calls fetch with redirect follow and an abort signal", async () => {
    const { fetchImpl, calls } = mockFetchSequence(["ok"]);
    await sendWithRetry(basePayload(), { fetchImpl, storage: new FakeStorage(), sleep: async () => {} });
    expect(calls[0].init.redirect).toBe("follow");
    expect(calls[0].init.signal).toBeDefined();
  });

  it("console is never used to log student data (module keeps no logging)", () => {
    const spy = vi.spyOn(console, "log");
    const spyErr = vi.spyOn(console, "error");
    // لا استدعاءات logging في وحدة submit نفسها — نتحقق من غياب الاستدعاءات أثناء الإرسال
    return sendWithRetry(basePayload(), {
      fetchImpl: mockFetchSequence(["ok"]).fetchImpl,
      storage: new FakeStorage(),
      sleep: async () => {},
    }).then(() => {
      expect(spy).not.toHaveBeenCalled();
      expect(spyErr).not.toHaveBeenCalled();
      spy.mockRestore();
      spyErr.mockRestore();
    });
  });
});
