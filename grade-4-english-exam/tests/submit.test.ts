/* Google Sheets submission tests using a Mock Fetch (no real network).
   Run via: npx esbuild tests/submit.test.ts --bundle --platform=node --format=esm --outfile=.tmp-test/submit.mjs && node .tmp-test/submit.mjs
*/
import { EXAM_ID, EXAM_TITLE, SHEETS_TOKEN, SHEETS_URL } from "../src/config";
import {
  EXAM_QUESTIONS,
  allSubparts,
  type Subpart,
} from "../src/examData";
import {
  buildSubmissionPayload,
  generateAttemptId,
  listPending,
  retryPendingSubmissions,
  submitToSheets,
  PENDING_PREFIX,
} from "../src/utils/submit";
import type { AnswerState } from "../src/utils/storage";

/* ----------------------------- minimal localStorage + fetch mocks ----------------------------- */
function makeStorage() {
  const store = new Map<string, string>();
  return {
    getItem: (k: string) => (store.has(k) ? store.get(k)! : null),
    setItem: (k: string, v: string) => void store.set(k, v),
    removeItem: (k: string) => void store.delete(k),
    key: (i: number) => Array.from(store.keys())[i] ?? null,
    get length() {
      return store.size;
    },
    keys: () => Array.from(store.keys()),
    clear: () => store.clear(),
  };
}
(globalThis as any).localStorage = makeStorage();

function ok(fetchImpl: typeof fetch): typeof fetch {
  return (async () =>
    new Response("ok", { status: 200 })) as unknown as typeof fetch;
}
function fail(status = 500): typeof fetch {
  return (async () =>
    new Response("err", { status })) as unknown as typeof fetch;
}

let fails = 0;
const ok2 = (c: boolean, m: string) => {
  if (!c) {
    fails++;
    console.log("FAIL:", m);
  } else {
    console.log("ok  :", m);
  }
};

/* perfect answers (keyed by item id, matching the app's answer state) */
function perfect(s: Subpart): Record<string, unknown> {
  switch (s.kind) {
    case "choose-form":
      return Object.fromEntries(s.items.map((i) => [i.id, i.answer]));
    case "wordbank":
      return Object.fromEntries(s.sentences.map((i) => [i.id, i.answer]));
    case "map-mcq":
    case "mini-mcq":
    case "reading-mcq":
      return Object.fromEntries(s.items.map((i) => [i.id, i.answer]));
    case "truefalse":
      return Object.fromEntries(s.items.map((i) => [i.id, i.answer]));
    case "matching":
      return Object.fromEntries(s.pairs.map((i) => [i.id, i.answer]));
    case "ordering":
      return Object.fromEntries(s.items.map((i) => [i.id, i.correct]));
    case "fill":
      return Object.fromEntries(s.items.map((i) => [i.id, i.answer]));
    case "fill-double":
      return Object.fromEntries(s.items.map((i) => [i.id, { be: i.answerBe, verb: i.answerVerb }]));
  }
}
const answers: AnswerState = {};
for (const s of allSubparts()) answers[s.id] = perfect(s);

/* 1. payload contract */
const attemptId = generateAttemptId();
const startAt = new Date("2026-12-27T09:00:00Z").toISOString();
const submitAt = new Date("2026-12-27T09:30:00Z").toISOString();
const payload = buildSubmissionPayload({ attemptId, studentName: "Lina", startAt, submitAt, answers });

const requiredFields = [
  "token",
  "attemptId",
  "examId",
  "examTitle",
  "startAt",
  "submitAt",
  "elapsedSec",
  "summary",
  "lessons",
  "details",
  "reportText",
  "studentName",
];
for (const f of requiredFields) {
  ok2((payload as any)[f] !== undefined, `payload has field: ${f}`);
}
ok2(payload.token === SHEETS_TOKEN, "token matches config");
ok2(payload.examId === EXAM_ID, "examId = grade-4-english-exam");
ok2(payload.examTitle === EXAM_TITLE, "examTitle = Grade 4 English-EXAM");
ok2(payload.elapsedSec === 1800, `elapsedSec = 1800 (got ${payload.elapsedSec})`);
ok2(payload.summary.score === 100 && payload.summary.total === 100, "summary score/total = 100");
ok2(payload.summary.correct === 14, "summary correct = 14");
ok2(Array.isArray(payload.lessons) && payload.lessons.length > 0, "lessons array present");
ok2(Array.isArray(payload.details) && payload.details.length === 50, `details = 50 items (got ${payload.details.length})`);
ok2(payload.reportText.includes("Student Name: Lina"), "reportText has student name");
ok2(payload.studentName === "Lina", "studentName = Lina");

/* 2. capture headers + url via a spy fetch */
let seenUrl = "";
let seenHeaders: Record<string, string> | null = null;
let seenBody = "";
const spyFetch = (async (url: any, init: any) => {
  seenUrl = String(url);
  seenHeaders = init?.headers as Record<string, string>;
  seenBody = String(init?.body ?? "");
  return new Response("ok", { status: 200 });
}) as unknown as typeof fetch;
const r1 = await submitToSheets(payload, { fetchFn: spyFetch, retryDelaysMs: [] });
ok2(r1.ok, "submit succeeds with mock 200");
ok2(seenUrl === SHEETS_URL, "POST to SHEETS_URL");
ok2(seenHeaders?.["Content-Type"] === "text/plain;charset=utf-8", "Content-Type = text/plain;charset=utf-8");
ok2(JSON.parse(seenBody).examId === EXAM_ID, "body is JSON payload with examId");
ok2(listPending().length === 0, "no pending saved on success");

/* 3. failure path saves pending + retries 3 attempts */
(globalThis as any).localStorage = makeStorage();
const r2 = await submitToSheets(payload, { fetchFn: fail(500), retryDelaysMs: [] });
ok2(!r2.ok, "submit fails with mock 500");
ok2(r2.attempts === 1, "single attempt when no retries configured");
const pending = listPending();
ok2(pending.length === 1, "failed submission saved as pending");
ok2(pending[0].attemptId === attemptId, "pending uses same attemptId");
ok2(Object.keys(pending[0]).every((k) => requiredFields.includes(k)), "pending payload has all fields");

/* 4. retry pending with success */
const r3 = await retryPendingSubmissions({ fetchFn: ok(200), retryDelaysMs: [] });
ok2(r3.length === 1 && r3[0].ok, "retryPendingSubmissions sends queued payload");
ok2(listPending().length === 0, "pending cleared after successful retry");

/* 5. three attempts with backoff delays */
(globalThis as any).localStorage = makeStorage();
const r4 = await submitToSheets(payload, { fetchFn: fail(500), retryDelaysMs: [0, 0] });
ok2(!r4.ok && r4.attempts === 3, `three attempts on failure (got ${r4.attempts})`);
ok2(listPending().length === 1, "pending saved after 3 failed attempts");

/* 6. pending key uses exam-id prefix */
(globalThis as any).localStorage = makeStorage();
await submitToSheets(payload, { fetchFn: fail(500), retryDelaysMs: [] });
ok2(PENDING_PREFIX === `pending:${EXAM_ID}:`, "pending prefix isolated by exam id");
const keys = (globalThis as any).localStorage.keys();
ok2(keys.some((k: string) => k.startsWith(PENDING_PREFIX)), "pending stored under pending:<EXAM_ID>:<attemptId>");

console.log(fails ? `${fails} FAILURES` : "ALL PASSED");
