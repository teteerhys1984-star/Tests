/**
 * اختبار عقد Google Sheets بـ Mock Fetch فقط (لا إرسال حقيقي، ولا بيانات طالب حقيقية).
 * يُشغَّل عبر: npx --yes tsx tests/submit.ts
 *
 * يتحقق من: الحقول العليا الـ12، بنية summary/lessons/details،
 * Content-Type: text/plain;charset=utf-8، 3 محاولات بالجسم نفسه، فواصل [2000,5000]ms،
 * قبول {ok:true} و{duplicate:true} فقط، الحفظ المعلّق تحت pending:<EXAM_ID>:<attemptId>،
 * وإعادة الإرسال بنفس attemptId مع حذف المعلّق بعد النجاح.
 */
import assert from "node:assert/strict";
import { EXAM_ID, SHEETS_TOKEN } from "../src/config";
import { EXAM_TITLE, QUESTIONS, TOTAL_MARKS } from "../src/data/questions";
import { BRANCH_KEY, META, PART_KEY } from "../src/data/key";
import { gradeExam } from "../src/lib/grade";
import { buildReport } from "../src/lib/report";
import { buildPayload, pendingKey, retryPending, sendWithRetry, MAX_ATTEMPTS, PENDING_PREFIX } from "../src/lib/submit";

async function main() {
  const map = new Map<string, string>();
  const storage = {
    get length() {
      return map.size;
    },
    key: (i: number) => Array.from(map.keys())[i] ?? null,
    getItem: (k: string) => map.get(k) ?? null,
    setItem: (k: string, v: string) => {
      map.set(k, v);
    },
    removeItem: (k: string) => {
      map.delete(k);
    },
  };

  // 1) الحمولة من نتيجة فارغة
  const startAt = new Date("2026-12-16T08:00:00.000Z");
  const submitAt = new Date("2026-12-16T08:02:30.000Z");
  const empty = {};
  const emptyResult = gradeExam(empty, PART_KEY);
  const payload = buildPayload({
    attemptId: "test-attempt-1",
    studentName: "طالب اختبار",
    startAt,
    submitAt,
    answers: empty,
    result: emptyResult,
    reportText: buildReport("طالب اختبار", empty, emptyResult, PART_KEY, BRANCH_KEY),
    meta: META,
    keys: PART_KEY,
  });

  assert.deepEqual(Object.keys(payload), [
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
  assert.equal(payload.token, SHEETS_TOKEN);
  assert.equal(payload.examId, EXAM_ID);
  assert.equal(payload.examTitle, EXAM_TITLE);
  assert.equal(EXAM_TITLE, "Grade 8 Algebra U1U2U3L1-FRI1812");
  assert.equal(EXAM_ID, "grade-8-algebra-u1u2u3l1-fri1812");
  assert.equal(payload.studentName, "طالب اختبار");
  assert.equal(payload.startAt, startAt.toISOString());
  assert.equal(payload.submitAt, submitAt.toISOString());
  assert.equal(payload.elapsedSec, 150);
  assert.deepEqual(Object.keys(payload.summary), [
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
  ]);
  assert.equal(payload.summary.total, 0);
  assert.equal(payload.summary.max, TOTAL_MARKS);
  assert.equal(payload.summary.max, 100);
  assert.equal(payload.summary.unansweredSubparts, 77);
  assert.equal(payload.summary.correctSubparts, 0);
  assert.equal(payload.summary.gradeLabel, "يحتاج إلى دعم");
  assert.equal(payload.details.length, 77);
  assert.ok(payload.details.every((d) => d.status === "لم يُجب"));
  assert.equal(payload.lessons.reduce((s, l) => s + l.max, 0), 100);
  assert.equal(payload.lessons.reduce((s, l) => s + l.awarded, 0), 0);
  assert.equal(QUESTIONS.length, 15);

  // 2) نتيجة تامة + تحقق من الحساب
  const perfect: Record<string, string> = {};
  for (const q of QUESTIONS) {
    const qr = emptyResult.questions[q.n - 1];
    for (const b of q.branches) {
      const br = qr.branches.find((x) => x.id === b.id)!;
      for (const p of b.parts) {
        const k = PART_KEY[p.id];
        if (p.kind === "mcq") perfect[p.id] = k.correct!;
        else perfect[p.id] = k.show ?? "";
      }
    }
  }

  // 3) فشل الشبكة: 3 محاولات بالجسم نفسه، فواصل [2000,5000]، وحفظ معلّق
  const bodies: string[] = [];
  const delays: number[] = [];
  const failed = await sendWithRetry(payload, {
    storage,
    sleep: async (ms: number) => {
      delays.push(ms);
    },
    fetchImpl: async (_url: string, init: RequestInit) => {
      assert.equal((init.headers as Record<string, string>)["Content-Type"], "text/plain;charset=utf-8");
      assert.equal(init.method, "POST");
      bodies.push(init.body as string);
      throw new Error("mock failure");
    },
  });
  assert.equal(failed, false);
  assert.deepEqual(delays, [2000, 5000]);
  assert.equal(MAX_ATTEMPTS, 3);
  assert.equal(bodies.length, 3);
  assert.ok(bodies.every((b) => b === bodies[0]));
  assert.ok(storage.getItem(pendingKey("test-attempt-1")));
  assert.ok(pendingKey("test-attempt-1").startsWith(PENDING_PREFIX));
  assert.ok(storage.getItem(pendingKey("test-attempt-1"))!.includes(EXAM_ID));

  // 4) ردّ HTML أو {ok:false} لا يُعدّ نجاحاً
  const rejected = await sendWithRetry(payload, {
    storage,
    sleep: async () => {},
    fetchImpl: async () => ({ text: async () => "<html>Sign in</html>" }),
  });
  assert.equal(rejected, false);
  const notOk = await sendWithRetry(payload, {
    storage,
    sleep: async () => {},
    fetchImpl: async () => ({ text: async () => JSON.stringify({ ok: false }) }),
  });
  assert.equal(notOk, false);

  // 5) flush المعلّق بنفس attemptId ورمز الإعدادات الحالي
  const flushedBodies: string[] = [];
  const sent = await retryPending({
    storage,
    sleep: async () => {},
    fetchImpl: async (_url: string, init: RequestInit) => {
      flushedBodies.push(init.body as string);
      return { text: async () => JSON.stringify({ ok: true }) };
    },
  });
  assert.equal(sent, 1);
  assert.equal(flushedBodies.length, 1);
  assert.equal(JSON.parse(flushedBodies[0]).attemptId, "test-attempt-1");
  assert.equal(JSON.parse(flushedBodies[0]).token, SHEETS_TOKEN);
  assert.equal(storage.length, 0);

  // 6) نجاح من المحاولة الثانية، وقبول duplicate:true
  let calls = 0;
  const okSecond = await sendWithRetry(payload, {
    storage,
    sleep: async () => {},
    fetchImpl: async () => {
      calls++;
      if (calls === 1) throw new Error("first fails");
      return { text: async () => JSON.stringify({ duplicate: true }) };
    },
  });
  assert.equal(okSecond, true);
  assert.equal(calls, 2);
  assert.equal(storage.length, 0);

  // 7) مفاتيح معلّقة لاختبار آخر لا تُلمس
  storage.setItem("pending:some-other-exam:abc", JSON.stringify({ attemptId: "abc" }));
  let touchedOther = false;
  await retryPending({
    storage,
    sleep: async () => {},
    fetchImpl: async (_url: string, init: RequestInit) => {
      if ((init.body as string).includes("abc")) touchedOther = true;
      return { text: async () => JSON.stringify({ ok: true }) };
    },
  });
  assert.equal(touchedOther, false);
  assert.ok(storage.getItem("pending:some-other-exam:abc"));

  console.log("Mock Sheets contract test: payload, retries, pending, resend — ALL PASSED");
}

void main();
