/**
 * اختبارات إرسال النتيجة إلى المعلّم (src/exam/submit.ts) مع Mock Fetch.
 * لا يُجرى أي اتصال حقيقي: كل الطلبات تذهب إلى خادم وهمي داخل الاختبار.
 *
 * التشغيل (من مجلد grade-5-math-u1-u2-l1-to-3):
 *   npx esbuild tests/submit.test.ts --bundle --platform=node --format=esm --loader:.css=empty \
 *     --outfile=.tmp-test/submit.test.mjs --log-level=warning && node .tmp-test/submit.test.mjs
 */
import { EXAM_ID, SHEETS_TOKEN, SHEETS_URL } from "../src/config";
import { ALL_BRANCHES, QUESTIONS } from "../src/data/exam";
import type { AnswerValue, Branch } from "../src/data/types";
import { gradeExam } from "../src/lib/grade";
import {
  ATTEMPT_TIMEOUT_MS,
  MAX_ATTEMPTS,
  PENDING_PREFIX,
  RETRY_DELAYS_MS,
  buildPayload,
  newAttemptId,
  pendingKey,
  retryPending,
  sendWithRetry,
  type FetchLike,
  type SendOptions,
  type StorageLike,
} from "../src/exam/submit";

let failures = 0;
let finished = false;
process.exitCode = 1;
process.on("exit", () => {
  if (!finished) console.log("\n❌ لم يكتمل تشغيل الاختبار");
});
function check(name: string, cond: boolean, extra = "") {
  if (!cond) {
    failures++;
    console.log("  ✗ " + name + (extra ? " → " + extra : ""));
  } else console.log("  ✓ " + name + (extra ? " → " + extra : ""));
}

let realFetchCalls = 0;
(globalThis as unknown as { fetch: unknown }).fetch = () => {
  realFetchCalls++;
  return Promise.reject(new Error("real fetch is disabled in tests"));
};

function correctAnswer(b: Branch): AnswerValue {
  switch (b.kind) {
    case "mcq":
      return b.correct;
    case "tf":
      return b.correct;
    case "fill":
      return b.blanks.map((bl) => String(bl.answer));
    case "order":
      return b.correct.slice();
  }
}
const answers: Record<string, AnswerValue> = {};
for (const b of ALL_BRANCHES) answers[b.id] = correctAnswer(b);
answers["q1a"] = 0; // خطأ متعمّد
answers["q2a"] = undefined as unknown as AnswerValue; // فارغ متعمّد

const result = gradeExam(answers, 125);
const startAt = new Date("2026-12-04T08:00:00.000Z");
const submitAt = new Date("2026-12-04T08:02:05.000Z");
const attemptId = "test-attempt-123";
const payload = buildPayload({ attemptId, studentName: "طالبة تجريبية", startAt, submitAt, elapsedSec: 125, result, answers });

console.log("\n== 1) عقد الحمولة ==");
check("الحقول الأساسية", payload.token === SHEETS_TOKEN && payload.attemptId === attemptId && payload.examId === EXAM_ID && payload.examTitle === "Grade 5 Math U1-U2-L1-3");
check("examId = grade-5-math-u1-u2-l1-to-3", payload.examId === "grade-5-math-u1-u2-l1-to-3", payload.examId);
check("studentName/startAt/submitAt/elapsedSec", payload.studentName === "طالبة تجريبية" && payload.startAt === startAt.toISOString() && payload.submitAt === submitAt.toISOString() && payload.elapsedSec === 125);
check("summary.max = 50", payload.summary.max === 50, String(payload.summary.max));
check("summary.total يطابق التصحيح", payload.summary.total === result.score, `${payload.summary.total} vs ${result.score}`);
check("summary.percentage يطابق التصحيح", payload.summary.percentage === result.percent);
check("lessons: 11 درساً", payload.lessons.length === 11, String(payload.lessons.length));
check("details: 43 مدخلاً (فرع لكل مدخل)", payload.details.length === 43, String(payload.details.length));
check("details تغطي كل الأسئلة", new Set(payload.details.map((d) => d.q)).size === 10);
check("reportText يذكر العلامة والتوزيع", payload.reportText.includes("توزيع العلامات على الدروس") && payload.reportText.includes("طالبة تجريبية"));
check("newAttemptId فريد", newAttemptId() !== newAttemptId());
check("ثوابت الإرسال: 3 محاولات، فاصلان 2 ثم 5 ثوانٍ، مهلة 30 ثانية", MAX_ATTEMPTS === 3 && JSON.stringify(RETRY_DELAYS_MS) === JSON.stringify([2000, 5000]) && ATTEMPT_TIMEOUT_MS === 30000);
check("بادئة المعلّق مرتبطة بـ EXAM_ID", PENDING_PREFIX === `pending:${EXAM_ID}:` && pendingKey("x") === `pending:${EXAM_ID}:x`);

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
const noSleep = async () => {};

console.log("\n== 2) المُرسِل مع Mock Fetch ==");
const calls: { url: string; init: RequestInit }[] = [];
const okFetch: FetchLike = async (url, init) => {
  calls.push({ url, init });
  return { text: async () => JSON.stringify({ ok: true }) };
};
const ok = await sendWithRetry(payload, { fetchImpl: okFetch, storage: memStorage(), sleep: noSleep });
check("نجاح الإرسال", ok === true);
check("طلب واحد إلى SHEETS_URL", calls.length === 1 && calls[0].url === SHEETS_URL, String(calls.length));
check("POST بنوع text/plain;charset=utf-8", calls[0].init.method === "POST" && (calls[0].init.headers as Record<string, string>)["Content-Type"] === "text/plain;charset=utf-8");
const sentBody = JSON.parse(String(calls[0].init.body)) as Record<string, unknown>;
check("الجسم المرسل يطابق الحمولة", sentBody.attemptId === attemptId && sentBody.examId === EXAM_ID && (sentBody.summary as Record<string, unknown>).max === 50);

let n = 0;
const flakyFetch: FetchLike = async () => {
  n++;
  if (n < 3) return { text: async () => "not json" };
  return { text: async () => JSON.stringify({ duplicate: true }) };
};
const okFlaky = await sendWithRetry(payload, { fetchImpl: flakyFetch, storage: memStorage(), sleep: noSleep });
check("فشل ثم إعادة ثم نجاح (duplicate مقبول)", okFlaky === true && n === 3, `calls=${n}`);

const storage = memStorage();
const failFetch: FetchLike = async () => ({ text: async () => JSON.stringify({ ok: false }) });
const okFail = await sendWithRetry(payload, { fetchImpl: failFetch, storage, sleep: noSleep });
check("فشل كل المحاولات = false", okFail === false);
check("الحمولة محفوظة كمعلّقة", storage.getItem(pendingKey(attemptId)) !== null);
const sentAgain = await retryPending({ fetchImpl: okFetch, storage, sleep: noSleep });
check("إعادة إرسال المعلّق عند التحميل تنجح وتحذفه", sentAgain === 1 && storage.getItem(pendingKey(attemptId)) === null, String(sentAgain));
check("لا fetch حقيقي أثناء الاختبارات", realFetchCalls === 0, String(realFetchCalls));

const delays: number[] = [];
const timedStorage = memStorage();
let timedCalls = 0;
const neverFetch: FetchLike = async () => { timedCalls++; return new Promise(() => {}); };
const timedOut = await sendWithRetry(payload, { fetchImpl: neverFetch, storage: timedStorage, timeoutMs: 5, sleep: async (ms) => { delays.push(ms); } });
check("timeout retries and persists", !timedOut && timedCalls === 3 && JSON.stringify(delays) === "[2000,5000]" && timedStorage.getItem(pendingKey(attemptId)) !== null);
const manualCalls: string[] = [];
const manualOk = await sendWithRetry(payload, { fetchImpl: async (_url, init) => { manualCalls.push(JSON.parse(String(init.body)).attemptId); return { text: async () => '{"ok":true}' }; }, storage: timedStorage, sleep: noSleep });
check("manual resend retains attemptId and clears pending", manualOk && manualCalls[0] === attemptId && timedStorage.getItem(pendingKey(attemptId)) === null);

console.log(failures === 0 ? "\n✅ كل فحوص الإرسال ناجحة" : `\n❌ ${failures} فشل`);
finished = true;
process.exitCode = failures === 0 ? 0 : 1;
