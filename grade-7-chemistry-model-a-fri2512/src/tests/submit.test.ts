import { describe, expect, it, vi } from "vitest";
import { EXAM_ID, EXAM_TITLE, SHEETS_URL } from "../config";
import {
  buildPayload, hasPending, pendingKey, PENDING_PREFIX, retryPending, sendSubmission, type FetchLike,
} from "../lib/submit";
import { buildReport } from "../lib/results";
import { fullAnswers, MemoryStorage } from "./helpers";

const meta = (attemptId = "att-1") => ({
  attemptId, startAt: "2026-12-23T10:00:00.000Z", submitAt: "2026-12-23T10:05:00.000Z", elapsedSec: 300,
});
const reply = (body: string) => Promise.resolve({ text: () => Promise.resolve(body) });
const sleep = () => Promise.resolve();

describe("حمولة Google Sheets", () => {
  it("حقول العقد المعتمد وقيمها", () => {
    const answers = fullAnswers();
    const p = buildPayload(" طالب تجريبي ", answers, meta());
    expect(Object.keys(p)).toEqual([
      "token", "attemptId", "examId", "examTitle", "studentName", "startAt", "submitAt", "elapsedSec",
      "summary", "lessons", "details", "reportText",
    ]);
    expect(p).toMatchObject({
      attemptId: "att-1", examId: EXAM_ID, examTitle: EXAM_TITLE, studentName: "طالب تجريبي", elapsedSec: 300,
      summary: {
        total: 100, max: 100, percentage: 100, gradeLabel: "ممتاز", fullQuestions: 12, partialQuestions: 0,
        wrongQuestions: 0, correctSubparts: 36, partialSubparts: 0, wrongSubparts: 0, unansweredSubparts: 0,
      },
    });
    expect(p.reportText).toBe(buildReport(" طالب تجريبي ", answers));
    expect(p.details).toHaveLength(36);
    expect(p.details.reduce((s, d) => s + d.marks, 0)).toBe(100);
    expect(p.lessons.reduce((s, l) => s + l.max, 0)).toBe(100);
    expect(JSON.stringify(p.details)).not.toMatch(/\$|\\\\|mathrm/);
  });

  it("محاولة مختلطة: كل فرع في حالة واحدة والمجموع متّسق", () => {
    const p = buildPayload("ط", { q1b1: "1", q1b2: { "0": "0" }, q2b2: "true" }, meta());
    expect(p.summary).toMatchObject({
      total: 3.5, correctSubparts: 1, partialSubparts: 1, wrongSubparts: 1, unansweredSubparts: 33,
      fullQuestions: 0, partialQuestions: 1, wrongQuestions: 11,
    });
    expect(p.details.reduce((s, d) => s + d.awarded, 0)).toBe(3.5);
    expect(p.lessons[0].awarded).toBe(3.5);
  });
});

describe("الإرسال (Mock Fetch فقط)", () => {
  it("نجاح: text/plain ومحاولة واحدة وحذف المعلّق", async () => {
    const storage = new MemoryStorage();
    const f = vi.fn<FetchLike>(() => reply('{"ok":true}'));
    expect(await sendSubmission(buildPayload("ط", {}, meta()), { fetchImpl: f, storage, sleep })).toBe("success");
    expect(f).toHaveBeenCalledTimes(1);
    expect(f.mock.calls[0][0]).toBe(SHEETS_URL);
    expect(f.mock.calls[0][1].headers).toEqual({ "Content-Type": "text/plain;charset=utf-8" });
    expect(storage.length).toBe(0);
  });

  it("فشل: 3 محاولات بفاصل 2 ثم 5 ثوانٍ ثم يُحفظ، والإعادة بالمعرّف نفسه", async () => {
    const storage = new MemoryStorage();
    const delays: number[] = [];
    const bad = vi.fn<FetchLike>(() => Promise.reject(new Error("offline")));
    const p = buildPayload("ط", {}, meta("att-9"));
    const r = await sendSubmission(p, { fetchImpl: bad, storage, sleep: async (ms) => void delays.push(ms) });
    expect(r).toBe("failed");
    expect(bad).toHaveBeenCalledTimes(3);
    expect(delays).toEqual([2000, 5000]);
    expect(hasPending("att-9", { storage })).toBe(true);

    const good = vi.fn<FetchLike>(() => reply('{"duplicate":true}'));
    expect(await retryPending({ fetchImpl: good, storage, sleep })).toBe(1);
    expect(JSON.parse(String(good.mock.calls[0][1].body)).attemptId).toBe("att-9");
    expect(storage.length).toBe(0);
  });

  it("ردّ غير JSON أو ok:false أو مهلة = فشل", async () => {
    const p = buildPayload("ط", {}, meta());
    for (const f of [() => reply("<html>"), () => reply('{"ok":false}'), () => new Promise<never>(() => {})]) {
      const storage = new MemoryStorage();
      expect(await sendSubmission(p, { fetchImpl: f, storage, sleep, timeoutMs: 5 })).toBe("failed");
      expect(storage.keys()).toEqual([pendingKey("att-1")]);
    }
  });

  it("لا يمسّ معلّقات أي اختبار آخر", async () => {
    const storage = new MemoryStorage();
    const others = ["grade5-math-unit1", "grade-7-chemistry-l1-model-a-fri1812", "grade-8-chemistry-model-a-fri2512"]
      .map((id) => `pending:${id}:x`);
    others.forEach((k) => storage.setItem(k, "{}"));
    const f = vi.fn<FetchLike>(() => reply('{"ok":true}'));
    expect(await retryPending({ fetchImpl: f, storage, sleep })).toBe(0);
    expect(f).not.toHaveBeenCalled();
    expect(storage.keys()).toEqual(others);
    expect(PENDING_PREFIX).toBe("pending:grade-7-chemistry-model-a-fri2512:");
  });
});
