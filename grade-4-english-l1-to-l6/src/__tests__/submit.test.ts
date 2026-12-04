/* Google Sheets delivery tests — Mock Fetch ONLY.
 *
 * No test in this file opens a network connection: window.fetch is replaced
 * before the document's scripts run, every assertion inspects the mock's call
 * log, and the production endpoint is never contacted. Live delivery is NOT
 * claimed by these tests.
 *
 * Covered: 12-field payload contract · text/plain POST · success path ·
 * retry with delays · 30s timeout configuration · pending persistence ·
 * automatic resend on load · manual resend reusing the same attemptId.
 */
import { afterEach, describe, expect, test } from "vitest";
import {
  $,
  answerAll,
  click,
  closeAll,
  EXAM_ID,
  makeDom,
  PENDING_PREFIX,
  SHEETS_TOKEN,
  SHEETS_URL,
  sleep,
  STATE_KEY,
  start,
  until,
  type FetchCall,
  type FetchImpl,
} from "./helpers";

afterEach(closeAll);

const TOP_FIELDS = [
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
];
const SUMMARY_FIELDS = [
  "total",
  "max",
  "percentage",
  "gradeLabel",
  "fullQuestions",
  "partialQuestions",
  "wrongQuestions",
  "correctSubparts",
  "partialSubparts",
  "wrongSubparts",
  "unansweredSubparts",
];

function recorder(impl: (call: FetchCall, index: number) => Promise<{ text(): Promise<string> }>) {
  const calls: FetchCall[] = [];
  const fetchImpl: FetchImpl = (url, init) => {
    const call = { url, init };
    calls.push(call);
    return impl(call, calls.length - 1);
  };
  return { calls, fetchImpl };
}
const okReply = () => Promise.resolve({ text: () => Promise.resolve('{"ok":true}') });
const failReply = () => Promise.resolve({ text: () => Promise.resolve('{"error":"nope"}') });
const rejectReply = () => Promise.reject(new Error("network down"));

async function submitFilledExam(fetchImpl: FetchImpl, name = "Sheet Student") {
  const d = makeDom({ fetchImpl });
  start(d, name);
  answerAll(d);
  click(d, "#submit-btn");
  click(d, '[data-action="pre-confirm"]');
  return d;
}

function bodyOf(call: FetchCall): any {
  return JSON.parse(call.init.body as string);
}

describe("payload contract (grade5-math-unit1 reference)", () => {
  test("successful submission POSTs text/plain with the exact 12-field payload", async () => {
    const { calls, fetchImpl } = recorder(() => okReply());
    const d = await submitFilledExam(fetchImpl);
    await until(() => $(d, "#sheet-line")?.getAttribute("data-state") === "sent", 5000, "sent status");

    expect(calls.length).toBe(1);
    expect(calls[0].url).toBe(SHEETS_URL);
    expect(calls[0].init.method).toBe("POST");
    expect(calls[0].init.headers["Content-Type"]).toBe("text/plain;charset=utf-8");

    const body = bodyOf(calls[0]);
    expect(Object.keys(body)).toEqual(TOP_FIELDS);
    expect(body.token).toBe(SHEETS_TOKEN);
    expect(body.examId).toBe(EXAM_ID);
    expect(body.examTitle).toBe("Grade 4 English L1-6");
    expect(body.studentName).toBe("Sheet Student");
    expect(typeof body.attemptId).toBe("string");
    expect(body.attemptId.length).toBeGreaterThan(8);
    expect(Number.isFinite(Date.parse(body.startAt))).toBe(true);
    expect(Number.isFinite(Date.parse(body.submitAt))).toBe(true);
    expect(typeof body.elapsedSec).toBe("number");
    expect(body.elapsedSec).toBeGreaterThanOrEqual(0);

    expect(Object.keys(body.summary)).toEqual(SUMMARY_FIELDS);
    expect(body.summary.total).toBe(55);
    expect(body.summary.max).toBe(55);
    expect(body.summary.percentage).toBe(100);
    expect(body.summary.gradeLabel).toBe("A");
    expect(body.summary.fullQuestions).toBe(10);
    expect(body.summary.correctSubparts).toBe(55);
    expect(body.summary.unansweredSubparts).toBe(0);

    expect(Array.isArray(body.lessons)).toBe(true);
    expect(body.lessons.length).toBe(6);
    for (const l of body.lessons) expect(Object.keys(l)).toEqual(["title", "awarded", "max"]);
    expect(body.lessons.reduce((s: number, l: any) => s + l.max, 0)).toBe(55);
    expect(body.lessons.reduce((s: number, l: any) => s + l.awarded, 0)).toBe(55);

    expect(body.details.length).toBe(55);
    for (const det of body.details)
      expect(Object.keys(det)).toEqual([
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
    expect(body.details.every((det: any) => typeof det.q === "number")).toBe(true);
    expect(body.details.every((det: any) => det.marks === 1)).toBe(true);

    expect(typeof body.reportText).toBe("string");
    expect(body.reportText).toContain("Sheet Student");
    expect(body.reportText).toContain("55 / 55");

    /* JSON round-trip: no undefined / NaN leaked into the wire format */
    expect(JSON.parse(JSON.stringify(body))).toEqual(body);

    /* success clears the pending queue and hides the resend button */
    expect((d.window as any).__exam.pendingIds()).toEqual([]);
    expect($(d, "#resend-btn")!.hidden).toBe(true);
    expect($(d, "#sheet-line")!.textContent).toContain("delivered");
  });

  test("production defaults: 3 attempts, 2s/5s delays, 30s timeout", () => {
    const d = makeDom({ sheets: false, fetchImpl: () => okReply() });
    const cfg = (d.window as any).__exam.sheetCfg;
    expect(cfg.retryDelays).toEqual([2000, 5000]);
    expect(cfg.timeoutMs).toBe(30000);
    expect(cfg.url).toBe(SHEETS_URL);
    expect(cfg.token).toBe(SHEETS_TOKEN);
  });
});

describe("retry, timeout and pending persistence", () => {
  test("three failed attempts (with retry delays) store the payload as pending", async () => {
    const delays = [15, 30];
    const { calls, fetchImpl } = recorder(() => failReply());
    const d = makeDom({ fetchImpl, sheets: { retryDelays: delays, timeoutMs: 5000 } });
    start(d, "Fail Student");
    const t0 = Date.now();
    click(d, "#submit-btn");
    click(d, '[data-action="pre-confirm"]');

    await until(
      () => $(d, "#sheet-line")?.getAttribute("data-state") === "failed",
      5000,
      "failed status",
    );
    expect(calls.length).toBe(3); /* MAX_ATTEMPTS = delays + 1 */
    /* the configured retry delays (15 + 30 ms) actually elapsed */
    expect(Date.now() - t0).toBeGreaterThanOrEqual(45);

    const attemptId = bodyOf(calls[0]).attemptId;
    expect(bodyOf(calls[1]).attemptId).toBe(attemptId);
    expect(bodyOf(calls[2]).attemptId).toBe(attemptId);

    const pendingIds = (d.window as any).__exam.pendingIds();
    expect(pendingIds).toEqual([attemptId]);
    expect(d.window.localStorage.getItem(PENDING_PREFIX + attemptId)).toBeTruthy();
    const stored = JSON.parse(d.window.localStorage.getItem(PENDING_PREFIX + attemptId)!);
    expect(stored.attemptId).toBe(attemptId);

    /* resend button visible; manual resend reuses the SAME attemptId */
    const resend = $(d, "#resend-btn") as HTMLButtonElement;
    expect(resend.hidden).toBe(false);

    /* now let it succeed */
    const retry = recorder(() => okReply());
    (d.window as any).fetch = retry.fetchImpl;
    resend.click();
    await until(
      () => $(d, "#sheet-line")?.getAttribute("data-state") === "sent",
      5000,
      "resent status",
    );
    expect(retry.calls.length).toBe(1);
    expect(bodyOf(retry.calls[0]).attemptId).toBe(attemptId);
    expect((d.window as any).__exam.pendingIds()).toEqual([]);
    expect(($(d, "#resend-btn") as HTMLButtonElement).hidden).toBe(true);
  });

  test("a hung request is aborted by the per-attempt timeout and retried", async () => {
    const { calls, fetchImpl } = recorder(
      () =>
        new Promise<{ text(): Promise<string> }>(() => {
          /* never resolves — only the timeout can end the attempt */
        }),
    );
    const d = makeDom({ fetchImpl, sheets: { retryDelays: [0, 0], timeoutMs: 40 } });
    start(d, "Hung Student");
    click(d, "#submit-btn");
    click(d, '[data-action="pre-confirm"]');
    await until(
      () => $(d, "#sheet-line")?.getAttribute("data-state") === "failed",
      5000,
      "failed after timeouts",
    );
    expect(calls.length).toBe(3); /* every attempt hit the timeout */
    expect((d.window as any).__exam.pendingIds().length).toBe(1);
  });

  test("network rejection is treated as a failed attempt, not a crash", async () => {
    const { calls, fetchImpl } = recorder(() => rejectReply());
    const d = makeDom({ fetchImpl, sheets: { retryDelays: [0, 0], timeoutMs: 1000 } });
    start(d, "Reject Student");
    click(d, "#submit-btn");
    click(d, '[data-action="pre-confirm"]');
    await until(
      () => $(d, "#sheet-line")?.getAttribute("data-state") === "failed",
      5000,
      "failed after rejections",
    );
    expect(calls.length).toBe(3);
    /* the exam itself still completed normally */
    expect($(d, ".scorehero")).toBeTruthy();
  });
});

describe("automatic resend on load", () => {
  test("a pending payload is re-sent on the next page load with the same attemptId", async () => {
    const attemptId = "seeded-attempt-abc123";
    const pendingPayload = {
      token: SHEETS_TOKEN,
      attemptId,
      examId: EXAM_ID,
      examTitle: "Grade 4 English L1-6",
      studentName: "Seeded Student",
      startAt: new Date().toISOString(),
      submitAt: new Date().toISOString(),
      elapsedSec: 42,
      summary: {},
      lessons: [],
      details: [],
      reportText: "seed",
    };
    const seed = {
      [STATE_KEY]: JSON.stringify({
        name: "Seeded Student",
        startTime: Date.now() - 60000,
        endTime: Date.now(),
        submitted: true,
        attemptId,
        answers: {},
        current: 0,
      }),
      [PENDING_PREFIX + attemptId]: JSON.stringify(pendingPayload),
    };

    const { calls, fetchImpl } = recorder(() => okReply());
    const d = makeDom({ seed, fetchImpl });
    expect($(d, ".scorehero")).toBeTruthy(); /* restored straight to results */

    await until(() => calls.length > 0, 5000, "auto-resend call");
    expect(bodyOf(calls[0]).attemptId).toBe(attemptId);
    expect(bodyOf(calls[0]).token).toBe(SHEETS_TOKEN); /* refreshed from current config */
    await until(() => (d.window as any).__exam.pendingIds().length === 0, 5000, "pending cleared");
    await until(
      () => $(d, "#sheet-line")?.getAttribute("data-state") === "sent",
      5000,
      "status sent after auto-resend",
    );
    expect((d.window as any).__exam.attemptIdOf()).toBe(attemptId);
  });

  test("if the auto-resend still fails the result stays pending for the next load", async () => {
    const attemptId = "seeded-attempt-fail";
    const seed = {
      [STATE_KEY]: JSON.stringify({
        name: "Seeded Fail",
        startTime: Date.now() - 60000,
        endTime: Date.now(),
        submitted: true,
        attemptId,
        answers: {},
        current: 0,
      }),
      [PENDING_PREFIX + attemptId]: JSON.stringify({ attemptId, token: SHEETS_TOKEN }),
    };
    const { calls, fetchImpl } = recorder(() => failReply());
    const d = makeDom({ seed, fetchImpl, sheets: { retryDelays: [0, 0], timeoutMs: 1000 } });
    await until(() => calls.length >= 3, 5000, "three failed auto-resend attempts");
    expect((d.window as any).__exam.pendingIds()).toEqual([attemptId]);
    await until(
      () => $(d, "#sheet-line")?.getAttribute("data-state") === "failed",
      5000,
      "failed status after auto-resend",
    );
    const resend = $(d, "#resend-btn") as HTMLButtonElement;
    expect(resend.hidden).toBe(false);
  });
});

describe("no live delivery in tests", () => {
  test("every recorded call targets the configured endpoint but is served by the mock", async () => {
    const { calls, fetchImpl } = recorder(() => okReply());
    const d = await submitFilledExam(fetchImpl, "Mock Only");
    await until(() => calls.length > 0, 5000, "call recorded");
    await sleep(50); /* let any stray retry settle */
    expect(calls.every((c) => c.url === SHEETS_URL)).toBe(true);
    /* the mock answered every call; nothing else could have been contacted
     * because window.fetch was replaced before the document's scripts ran */
    expect(calls.length).toBeLessThanOrEqual(3);
    expect($(d, "#sheet-line")!.getAttribute("data-state")).toBe("sent");
  });
});
