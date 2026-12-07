/**
 * Unit checks for the exam data, score/report agreement, storage isolation,
 * and the grade5-math-unit1 Google Sheets delivery contract.
 * Every network call is injected Mock Fetch; global fetch is disabled below.
 */
import assert from "node:assert/strict";
import { EXAM_ID, EXAM_TITLE, SHEETS_TOKEN, SHEETS_URL, TEACHER_PASSWORD } from "../src/config";
import { QUESTIONS, TOTAL_BRANCHES, MAX_SCORE } from "../src/data/questions";
import { LESSONS, LESSON_IDS_BY_QUESTION, lessonTotals } from "../src/data/lessons";
import {
  buildReport,
  clearAttempts,
  clearState,
  formatPoints,
  freshState,
  grade,
  gradeLabel,
  loadAttempts,
  loadState,
  pushAttempt,
  saveState,
  setTeacherUnlocked,
  isTeacherUnlocked,
  STORAGE_KEYS,
  type Answers,
  type AttemptRecord,
} from "../src/lib/grade";
import {
  buildPayload,
  MAX_ATTEMPTS,
  newAttemptId,
  pendingKey,
  PENDING_PREFIX,
  RETRY_DELAYS_MS,
  retryPending,
  sendWithRetry,
  type FetchLike,
  type SendOptions,
  type StorageLike,
  type SubmissionPayload,
} from "../src/lib/submit";

const EXPECTED_KEY = [
  ["1", "3", "4"],
  ["4", "1", "2"],
  ["3", "4", "2"],
  ["4", "3", "1"],
  ["2", "1", "4"],
  ["3", "4", "1"],
  ["2", "3", "4"],
  ["2", "3", "4"],
  ["2", "1", "1"],
  ["3", "2", "1"],
] as const;

class MemoryStorage implements StorageLike {
  private readonly values = new Map<string, string>();
  get length(): number { return this.values.size; }
  key(index: number): string | null { return [...this.values.keys()][index] ?? null; }
  getItem(key: string): string | null { return this.values.get(key) ?? null; }
  setItem(key: string, value: string): void { this.values.set(key, String(value)); }
  removeItem(key: string): void { this.values.delete(key); }
  keys(): string[] { return [...this.values.keys()]; }
}

type MockCall = { url: string; init: RequestInit; body: SubmissionPayload };
function mockFetch(handler: (index: number, call: MockCall) => string | Promise<string>) {
  const calls: MockCall[] = [];
  const fetchImpl: FetchLike = async (url, init) => {
    const call = { url, init, body: JSON.parse(String(init.body)) as SubmissionPayload };
    calls.push(call);
    const response = await handler(calls.length, call);
    return { text: async () => response };
  };
  return { fetchImpl, calls };
}

function options(fetchImpl: FetchLike, storage: StorageLike | null = new MemoryStorage()) {
  const sleeps: number[] = [];
  const sendOptions: SendOptions = {
    fetchImpl,
    storage,
    sleep: async (ms) => { sleeps.push(ms); },
  };
  return { sendOptions, sleeps, storage };
}

const keyRows = QUESTIONS.map((question) => question.branches.map((branch) => branch.answer));
const allCorrectAnswers: Answers = QUESTIONS.map((question) => question.branches.map((branch) => branch.answer));
const mixedAnswers = allCorrectAnswers.map((row) => row.slice());
mixedAnswers[0][0] = "2";
mixedAnswers[0][1] = null;
mixedAnswers[1][2] = null;

const startedAt = Date.parse("2026-12-07T08:00:00.000Z");
const submittedAt = Date.parse("2026-12-07T08:12:34.000Z");
const ATTEMPT_ID = "3f0c2a52-7d1e-4c58-9a6b-1f2e3d4c5b6a";
const attemptResult = grade(mixedAnswers);
const record: AttemptRecord = {
  attemptId: ATTEMPT_ID,
  name: "Mock Student",
  answers: mixedAnswers,
  score: attemptResult.score,
  rawScore: attemptResult.rawScore,
  percent: attemptResult.percent,
  correct: attemptResult.correct,
  wrong: attemptResult.wrong,
  skipped: attemptResult.skipped,
  startedAt,
  submittedAt,
  elapsedSec: 754,
};
const report = buildReport(record.name, attemptResult, record.answers, {
  startedAt: record.startedAt,
  submittedAt: record.submittedAt,
  elapsedSec: record.elapsedSec,
});
const payload = buildPayload(record, report);

let realFetchCalls = 0;
const originalFetch = globalThis.fetch;
const originalLocalStorage = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
const originalSessionStorage = Object.getOwnPropertyDescriptor(globalThis, "sessionStorage");
const realFetchBlocker: typeof fetch = (() => {
  realFetchCalls++;
  return Promise.reject(new Error("Real fetch is disabled in tests"));
}) as typeof fetch;

globalThis.fetch = realFetchBlocker;

try {
  console.log("== Source content and scoring ==");
  assert.equal(EXAM_ID, "grade-8-algebra-u1-u2-interactive");
  assert.equal(EXAM_TITLE, "Grade 8 Algebra U1 & U2");
  assert.equal(TEACHER_PASSWORD, "somer173");
  assert.equal(QUESTIONS.length, 10);
  assert.equal(TOTAL_BRANCHES, 30);
  assert.equal(MAX_SCORE, 100);
  assert.deepEqual(keyRows, EXPECTED_KEY);
  for (const question of QUESTIONS) {
    assert.deepEqual(question.branches.map((branch) => branch.key), ["A", "B", "C"]);
    assert.equal(question.branches.length, 3);
    for (const branch of question.branches) {
      assert.equal(branch.choices.length, 4);
      assert.deepEqual(branch.choices.map((choice) => choice.key), ["1", "2", "3", "4"]);
      assert.ok(branch.choices.some((choice) => choice.key === branch.answer));
      assert.ok(branch.steps.length >= 3, `Question ${question.id}${branch.key} lost solution steps`);
      assert.ok(branch.rationale.trim().length > 0, `Question ${question.id}${branch.key} lost rationale`);
    }
    assert.ok(question.commonErrors.length > 0, `Question ${question.id} lost teacher feedback`);
  }
  assert.equal(grade(allCorrectAnswers).score, 100);
  assert.equal(grade(allCorrectAnswers).rawScore, 100);
  assert.equal(grade(allCorrectAnswers).correct, 30);
  assert.equal(grade(mixedAnswers).correct, 27);
  assert.equal(grade(mixedAnswers).wrong, 1);
  assert.equal(grade(mixedAnswers).skipped, 2);
  assert.equal(grade(mixedAnswers).partial, 0);
  assert.equal(grade(mixedAnswers).score, 90);
  assert.equal(gradeLabel(95), "ممتاز");
  assert.equal(formatPoints(100 / 30), "3⅓");
  assert.equal(formatPoints(96.67), "96⅔");
  assert.deepEqual(LESSON_IDS_BY_QUESTION[9], ["u1l1", "u1l2"]);
  assert.deepEqual(LESSON_IDS_BY_QUESTION[10], ["u2l4", "u2l5"]);
  assert.equal(LESSONS.length, 9);
  // Source-reference summaries overlap for shared Q9/Q10; only the exam total is 100.
  assert.equal(lessonTotals(allCorrectAnswers).reduce((sum, lesson) => sum + lesson.max, 0), 120);
  assert.match(report, /لا تُجمع هذه الأسطر للحصول على العلامة النهائية/);
  assert.match(report, /المجموع النهائي دون تكرار العلامات المشتركة: 90 \/ 100/);
  assert.doesNotMatch(report, /\$|\\dfrac|\\sqrt/);
  assert.match(report, /التعليل:/);
  assert.match(report, /الإجابة الصحيحة/);
  assert.ok(report.includes("النقاط الموزونة رقمياً قبل التقريب: 90.00 من 100"));
  for (const detail of payload.details) {
    assert.ok(report.includes(`  مراجع توزيع الدروس: ${detail.lessons}`));
    assert.ok(report.includes(`  الفرع (${detail.label}) — ${detail.awarded.toFixed(6)} / ${detail.marks.toFixed(6)} نقطة`));
    const marker = `السؤال ${detail.q}:`;
    const start = report.indexOf(marker);
    const end = report.indexOf("\r\n\r\n", start);
    assert.ok(start >= 0, `Missing report section for question ${detail.q}`);
    const questionReport = report.slice(start, end < 0 ? undefined : end);
    const expectedStudentAnswer = detail.studentAnswer.includes("لم يُجب") ? "لم يُجب" : detail.studentAnswer;
    assert.ok(questionReport.includes(`    إجابة الطالب: ${expectedStudentAnswer}`), `Report mismatch at Q${detail.q}${detail.label}: ${detail.studentAnswer}`);
    assert.ok(questionReport.includes(`    الإجابة الصحيحة: ${detail.correctAnswer}`), `Correct-answer mismatch at Q${detail.q}${detail.label}`);
  }

  console.log("== Google Sheets payload contract ==");
  const TOP_FIELDS = ["token", "attemptId", "examId", "examTitle", "studentName", "startAt", "submitAt", "elapsedSec", "summary", "lessons", "details", "reportText"];
  const SUMMARY_FIELDS = ["total", "max", "percentage", "gradeLabel", "fullQuestions", "partialQuestions", "wrongQuestions", "correctSubparts", "partialSubparts", "wrongSubparts", "unansweredSubparts"];
  const LESSON_FIELDS = ["title", "awarded", "max"];
  const DETAIL_FIELDS = ["q", "qTitle", "lessons", "label", "status", "awarded", "marks", "studentAnswer", "correctAnswer"];
  assert.deepEqual(Object.keys(payload), TOP_FIELDS);
  assert.deepEqual(Object.keys(payload.summary), SUMMARY_FIELDS);
  assert.ok(payload.lessons.every((lesson) => JSON.stringify(Object.keys(lesson)) === JSON.stringify(LESSON_FIELDS)));
  assert.ok(payload.details.every((detail) => JSON.stringify(Object.keys(detail)) === JSON.stringify(DETAIL_FIELDS)));
  assert.equal(payload.token, SHEETS_TOKEN);
  assert.equal(payload.examId, EXAM_ID);
  assert.equal(payload.examTitle, EXAM_TITLE);
  assert.equal(payload.attemptId, ATTEMPT_ID);
  assert.equal(payload.studentName, "Mock Student");
  assert.equal(payload.startAt, "2026-12-07T08:00:00.000Z");
  assert.equal(payload.submitAt, "2026-12-07T08:12:34.000Z");
  assert.equal(payload.elapsedSec, 754);
  assert.equal(payload.reportText, report);
  assert.equal(payload.details.length, 30);
  assert.equal(new Set(payload.details.map((detail) => `${detail.q}/${detail.label}`)).size, 30);
  assert.equal(payload.lessons.length, 9);
  assert.equal(payload.summary.max, 100);
  assert.equal(payload.summary.total, 90);
  assert.equal(payload.summary.percentage, 90);
  assert.equal(payload.summary.correctSubparts, 27);
  assert.equal(payload.summary.wrongSubparts, 1);
  assert.equal(payload.summary.unansweredSubparts, 2);
  assert.equal(payload.summary.fullQuestions, 8);
  assert.equal(payload.summary.partialQuestions, 2);
  assert.equal(payload.summary.wrongQuestions, 0);
  assert.equal(payload.details.filter((detail) => detail.status === "لم يُجب").length, 2);
  assert.equal(payload.details.filter((detail) => detail.status === "إجابة خاطئة").length, 1);
  assert.equal(payload.details[0].studentAnswer.includes("لم يُجب"), false);
  assert.equal(payload.details[1].status, "لم يُجب");
  assert.equal(payload.details[2].status, "إجابة صحيحة");
  assert.equal(
    Math.round(payload.details.reduce((sum, detail) => sum + detail.awarded, 0) * 100) / 100,
    payload.summary.total,
  );
  assert.match(payload.details.find((detail) => detail.q === 9)!.lessons, / \+ /);
  assert.match(payload.details[0].lessons, /الوحدة الأولى/);
  assert.equal(RETRY_DELAYS_MS.join(","), "2000,5000");
  assert.equal(MAX_ATTEMPTS, 3);
  assert.equal(PENDING_PREFIX, `pending:${EXAM_ID}:`);
  assert.equal(pendingKey(ATTEMPT_ID), `pending:${EXAM_ID}:${ATTEMPT_ID}`);
  assert.match(newAttemptId(), /^(?:[0-9a-f-]{36}|\d{13}-[a-z0-9]{8,16})$/i);

  console.log("== local storage namespacing and attempt idempotency ==");
  const local = new MemoryStorage();
  const session = new MemoryStorage();
  Object.defineProperty(globalThis, "localStorage", { configurable: true, value: local });
  Object.defineProperty(globalThis, "sessionStorage", { configurable: true, value: session });
  assert.ok(Object.values(STORAGE_KEYS).every((key) => key.startsWith(`${EXAM_ID}:`)));
  local.setItem("algebra8.state.v1", "legacy unrelated key");
  const state = { ...freshState(), phase: "quiz" as const, name: "Mock Student", answers: mixedAnswers, current: 4, startedAt };
  saveState(state);
  assert.equal(loadState().phase, "quiz");
  assert.equal(loadState().answers[0][0], "2");
  assert.equal(loadState().current, 4);
  assert.equal(local.getItem("algebra8.state.v1"), "legacy unrelated key");
  clearState();
  assert.equal(local.getItem(STORAGE_KEYS.state), null);
  assert.equal(local.getItem("algebra8.state.v1"), "legacy unrelated key");
  setTeacherUnlocked(true);
  assert.equal(isTeacherUnlocked(), true);
  assert.equal(session.getItem(STORAGE_KEYS.teacher), "1");
  pushAttempt(record);
  pushAttempt(record);
  assert.equal(loadAttempts().filter((item) => item.attemptId === ATTEMPT_ID).length, 1);
  clearAttempts();
  assert.equal(loadAttempts().length, 0);

  console.log("== Mock Fetch: success and safe retry ==");
  const OK = JSON.stringify({ ok: true });
  const mockOk = mockFetch(() => OK);
  const okEnv = options(mockOk.fetchImpl);
  assert.equal(await sendWithRetry(payload, okEnv.sendOptions), true);
  assert.equal(mockOk.calls.length, 1);
  assert.equal(mockOk.calls[0].url, SHEETS_URL);
  assert.equal(mockOk.calls[0].init.method, "POST");
  assert.deepEqual(mockOk.calls[0].init.headers, { "Content-Type": "text/plain;charset=utf-8" });
  assert.equal(mockOk.calls[0].init.redirect, "follow");
  assert.equal(mockOk.calls[0].init.body, JSON.stringify(payload));
  assert.ok(mockOk.calls[0].init.signal instanceof AbortSignal);
  assert.equal(okEnv.storage!.length, 0);

  const retry = mockFetch((index) => {
    if (index === 1) throw new TypeError("mock network failure");
    return OK;
  });
  const retryEnv = options(retry.fetchImpl);
  assert.equal(await sendWithRetry(payload, retryEnv.sendOptions), true);
  assert.equal(retry.calls.length, 2);
  assert.deepEqual(retryEnv.sleeps, [2000]);
  assert.equal(retry.calls[0].init.body, retry.calls[1].init.body);
  assert.equal(retry.calls[1].body.attemptId, ATTEMPT_ID);
  assert.equal(retryEnv.storage!.length, 0);

  console.log("== Mock Fetch: failure saves a pending payload and reload retries same id ==");
  const pendingStore = new MemoryStorage();
  const failAll = mockFetch(() => "<html>not JSON</html>");
  const failedEnv = options(failAll.fetchImpl, pendingStore);
  assert.equal(await sendWithRetry(payload, failedEnv.sendOptions), false);
  assert.equal(failAll.calls.length, 3);
  assert.deepEqual(failedEnv.sleeps, [2000, 5000]);
  assert.deepEqual(pendingStore.keys(), [pendingKey(ATTEMPT_ID)]);
  assert.equal(pendingStore.getItem(pendingKey(ATTEMPT_ID)), JSON.stringify(payload));

  pendingStore.setItem("pending:another-exam:other-id", "not for this exam");
  pendingStore.setItem("theme", "dark");
  const recover = mockFetch((_index, _call) => JSON.stringify({ ok: true, duplicate: true }));
  assert.equal(await retryPending({ ...options(recover.fetchImpl, pendingStore).sendOptions }), 1);
  assert.equal(recover.calls.length, 1);
  assert.equal(recover.calls[0].body.attemptId, ATTEMPT_ID);
  assert.equal(pendingStore.getItem(pendingKey(ATTEMPT_ID)), null);
  assert.equal(pendingStore.getItem("pending:another-exam:other-id"), "not for this exam");
  assert.equal(pendingStore.getItem("theme"), "dark");

  const concurrentStore = new MemoryStorage();
  concurrentStore.setItem(pendingKey(ATTEMPT_ID), JSON.stringify({ ...payload, token: "old-token" }));
  const concurrentMock = mockFetch(() => OK);
  const concurrentOptions = options(concurrentMock.fetchImpl, concurrentStore).sendOptions;
  const [flushA, flushB] = await Promise.all([
    retryPending(concurrentOptions),
    retryPending(concurrentOptions),
  ]);
  assert.equal(flushA, 1);
  assert.equal(flushB, 1);
  assert.equal(concurrentMock.calls.length, 1);
  assert.equal(concurrentMock.calls[0].body.token, SHEETS_TOKEN);
  assert.equal(concurrentStore.length, 0);

  const duplicate = mockFetch(() => JSON.stringify({ duplicate: true }));
  assert.equal(await sendWithRetry(payload, options(duplicate.fetchImpl).sendOptions), true);
  assert.equal(duplicate.calls.length, 1);

  console.log("== Mock Fetch: unavailable storage and request timeout ==");
  const brokenStorage: StorageLike = {
    get length(): number { throw new Error("SecurityError"); },
    key(): string | null { throw new Error("SecurityError"); },
    getItem(): string | null { throw new Error("SecurityError"); },
    setItem(): void { throw new Error("QuotaExceededError"); },
    removeItem(): void { throw new Error("SecurityError"); },
  };
  const down = mockFetch(() => { throw new TypeError("mock offline"); });
  assert.equal(await sendWithRetry(payload, options(down.fetchImpl, null).sendOptions), false);
  assert.equal(await sendWithRetry(payload, options(down.fetchImpl, brokenStorage).sendOptions), false);
  assert.equal(down.calls.length, 6);

  const timeoutSignals: AbortSignal[] = [];
  const hangingFetch: FetchLike = (_url, init) => {
    timeoutSignals.push(init.signal as AbortSignal);
    return new Promise(() => {});
  };
  const timeoutEnv = options(hangingFetch);
  assert.equal(await sendWithRetry(payload, { ...timeoutEnv.sendOptions, timeoutMs: 10 }), false);
  assert.equal(timeoutSignals.length, 3);
  assert.ok(timeoutSignals.every((signal) => signal.aborted));
  assert.deepEqual(timeoutEnv.sleeps, [2000, 5000]);
  assert.equal(timeoutEnv.storage!.getItem(pendingKey(ATTEMPT_ID)), JSON.stringify(payload));

  console.log("== Mock Fetch: persist during page exit and remove after confirmation ==");
  const savedWindow = Object.getOwnPropertyDescriptor(globalThis, "window");
  const savedDocument = Object.getOwnPropertyDescriptor(globalThis, "document");
  const fakeWindow = new EventTarget();
  const fakeDocument = new EventTarget() as EventTarget & { visibilityState: string };
  Object.defineProperty(fakeDocument, "visibilityState", { configurable: true, writable: true, value: "visible" });
  Object.defineProperty(globalThis, "window", { configurable: true, value: fakeWindow });
  Object.defineProperty(globalThis, "document", { configurable: true, value: fakeDocument });
  try {
    const exitStore = new MemoryStorage();
    let finishResponse: ((value: string) => void) | undefined;
    let inFlightCalls = 0;
    const delayedFetch: FetchLike = async () => {
      inFlightCalls++;
      return { text: () => new Promise<string>((resolve) => { finishResponse = resolve; }) };
    };
    const pendingSend = sendWithRetry(payload, options(delayedFetch, exitStore).sendOptions);
    await new Promise((resolve) => setTimeout(resolve, 0));
    assert.equal(inFlightCalls, 1);
    assert.equal(exitStore.length, 0);
    fakeDocument.dispatchEvent(new Event("visibilitychange"));
    assert.equal(exitStore.length, 0, "A visible tab must not persist an in-flight request");
    fakeDocument.visibilityState = "hidden";
    fakeDocument.dispatchEvent(new Event("visibilitychange"));
    assert.equal(exitStore.getItem(pendingKey(ATTEMPT_ID)), JSON.stringify(payload));
    exitStore.removeItem(pendingKey(ATTEMPT_ID));
    fakeWindow.dispatchEvent(new Event("pagehide"));
    assert.equal(exitStore.getItem(pendingKey(ATTEMPT_ID)), JSON.stringify(payload));
    finishResponse!(OK);
    assert.equal(await pendingSend, true);
    assert.equal(exitStore.getItem(pendingKey(ATTEMPT_ID)), null);
  } finally {
    if (savedWindow) Object.defineProperty(globalThis, "window", savedWindow);
    else delete (globalThis as { window?: unknown }).window;
    if (savedDocument) Object.defineProperty(globalThis, "document", savedDocument);
    else delete (globalThis as { document?: unknown }).document;
  }

  console.log("== No real network call ==");
  assert.equal(realFetchCalls, 0);
  console.log("PASS: source, grading, isolation, Sheets payload and Mock Fetch retry checks");
} finally {
  globalThis.fetch = originalFetch;
  if (originalLocalStorage) Object.defineProperty(globalThis, "localStorage", originalLocalStorage);
  else delete (globalThis as { localStorage?: unknown }).localStorage;
  if (originalSessionStorage) Object.defineProperty(globalThis, "sessionStorage", originalSessionStorage);
  else delete (globalThis as { sessionStorage?: unknown }).sessionStorage;
}
