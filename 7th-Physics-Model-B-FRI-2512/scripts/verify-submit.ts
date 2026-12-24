/**
 * فحص عقد الإرسال إلى Google Sheets (Mock Fetch — بلا شبكة حقيقية).
 * التشغيل:  npx esbuild scripts/verify-submit.ts --bundle --platform=node --format=esm \
 *             --loader:.css=empty --outfile=/tmp/verify-submit.mjs && node /tmp/verify-submit.mjs
 */
import { exam, TOTAL, BRANCHES } from "../src/exam";
import { abc } from "../src/math";
import { EXAM_ID, EXAM_TITLE, SHEETS_URL } from "../src/config";
import { buildReportText, lessonTotals, summarize } from "../src/lib/report";
import {
  MAX_ATTEMPTS,
  buildPayload,
  pendingKey,
  retryPending,
  sendSubmission,
  type FetchLike,
  type StorageLike,
} from "../src/lib/submit";
import type { Attempt } from "../src/Workspace";

const fails: string[] = [];
const ok = (cond: boolean, msg: string) => {
  if (!cond) fails.push(msg);
};
const eq = (a: unknown, b: unknown, msg: string) =>
  ok(JSON.stringify(a) === JSON.stringify(b), `${msg} — المتوقع ${JSON.stringify(b)} والواقع ${JSON.stringify(a)}`);

/* ── محاولة كاملة صحيحة من الإجابات النموذجية نفسها ── */
function fullAttempt(): Attempt {
  const work: Record<string, string[]> = {};
  exam.forEach((Q, i) =>
    Q.items.forEach((b, j) => {
      work[i + "-" + j] = b.options ? [abc[b.key!]] : [...b.steps];
    }),
  );
  return {
    name: "طالب تجريبي",
    q: 0,
    b: 0,
    work,
    meta: {
      attemptId: "test-attempt-1",
      startAt: "2026-12-24T10:00:00.000Z",
      submitAt: "2026-12-24T10:30:00.000Z",
      elapsedMs: 1800000,
    },
  };
}
const payload = () => {
  const a = fullAttempt();
  return buildPayload(a, buildReportText(a));
};

class MemStorage implements StorageLike {
  private m = new Map<string, string>();
  get length() {
    return this.m.size;
  }
  key(i: number) {
    return [...this.m.keys()][i] ?? null;
  }
  getItem(k: string) {
    return this.m.get(k) ?? null;
  }
  setItem(k: string, v: string) {
    this.m.set(k, v);
  }
  removeItem(k: string) {
    this.m.delete(k);
  }
}

/* ══ 1) بنية الحمولة ══ */
{
  const p = payload();
  eq(
    Object.keys(p).sort(),
    ["attemptId", "details", "elapsedSec", "examId", "examTitle", "lessons", "reportText", "startAt", "studentName", "submitAt", "summary", "token"].sort(),
    "حقول الحمولة",
  );
  eq(
    Object.keys(p.summary).sort(),
    ["total", "max", "percentage", "gradeLabel", "fullQuestions", "partialQuestions", "wrongQuestions", "correctSubparts", "partialSubparts", "wrongSubparts", "unansweredSubparts"].sort(),
    "حقول الملخص",
  );
  eq(p.examId, EXAM_ID, "examId");
  eq(p.examTitle, EXAM_TITLE, "examTitle");
  eq(p.attemptId, "test-attempt-1", "attemptId");
  eq(p.elapsedSec, 1800, "elapsedSec");
  ok(p.token.length > 10, "الرمز token موجود");
  ok(p.startAt === "2026-12-24T10:00:00.000Z" && p.submitAt === "2026-12-24T10:30:00.000Z", "وقت البداية والتسليم");
  eq(p.summary, {
    total: 100,
    max: 100,
    percentage: 100,
    gradeLabel: "ممتاز",
    fullQuestions: 15,
    partialQuestions: 0,
    wrongQuestions: 0,
    correctSubparts: 45,
    partialSubparts: 0,
    wrongSubparts: 0,
    unansweredSubparts: 0,
  }, "ملخص المحاولة الكاملة");
  eq(p.lessons, [
    { title: "الدرس 1 • الحركة والسكون", awarded: 33, max: 33 },
    { title: "الدرس 2 • القوة والحركة", awarded: 33, max: 33 },
    { title: "الدرس 3 • القوى على حامل واحد", awarded: 34, max: 34 },
  ], "توزيع الدروس");
  eq(p.details.length, BRANCHES, "عدد التفاصيل = عدد الفروع");
  eq(p.details[0].q, 1, "أول تفصيل: السؤال 1");
  eq(p.details[0].label, "أ", "أول تفصيل: الفرع أ");
  eq([p.details[0].status, p.details[0].awarded, p.details[0].marks], ["صحيحة", 3, 3], "أول تفصيل: الحالة والدرجة");
  p.details.forEach((d, i) => {
    eq(Object.keys(d).sort(), ["q", "qTitle", "lessons", "label", "status", "awarded", "marks", "studentAnswer", "correctAnswer"].sort(), `حقول التفصيل ${i + 1}`);
    ok(d.correctAnswer.trim().length > 0, `الإجابة النموذجية غير فارغة (${i + 1})`);
    ok(d.studentAnswer.trim().length > 0, `إجابة الطالب غير فارغة (${i + 1})`);
  });
  ok(p.reportText.includes("طالب تجريبي"), "نص التقرير يحوي اسم الطالب");
  ok(p.reportText.includes("الدرجة: 100 / 100"), "نص التقرير يحوي الدرجة");
  ok(p.reportText.includes(EXAM_TITLE), "نص التقرير يحوي عنوان الاختبار");
  ok(p.reportText.includes("بداية الاختبار") && p.reportText.includes("المدة المنقضية"), "نص التقرير يحوي أوقات المحاولة");

  /* ملخص محاولة جزئية: 10 فروع فقط (أ الأولى من كل سؤال) */
  const half = fullAttempt();
  exam.forEach((Q, i) => Q.items.forEach((_, j) => { if (j > 0) delete half.work[i + "-" + j]; }));
  const hs = summarize(half);
  ok(hs.total > 0 && hs.total < 100, "المحاولة الجزئية بين 0 و100");
  ok(hs.unansweredSubparts === 30 && hs.correctSubparts === 15, "عدّ الفروع في المحاولة الجزئية");
  eq(lessonTotals(half).reduce((s, l) => s + l.max, 0), TOTAL, "مجموع دروس المحاولة الجزئية = 100");
}

/* ══ 2) نجاح أول مرة: ترويسة text/plain وحذف المعلّق ══ */
await (async () => {
  const storage = new MemStorage();
  const seen: { url: string; ct?: string; body?: string }[] = [];
  const fetchImpl: FetchLike = async (url, init) => {
    seen.push({ url: String(url), ct: (init.headers as Record<string, string>)["Content-Type"], body: String(init.body ?? "") });
    return { text: async () => JSON.stringify({ ok: true }) };
  };
  const status = await sendSubmission(payload(), { storage, fetchImpl });
  eq(status, "success", "حالة الإرسال الناجح");
  eq(seen.length, 1, "محاولة واحدة عند النجاح");
  eq(seen[0].url, SHEETS_URL, "عنوان Apps Script");
  eq(seen[0].ct, "text/plain;charset=utf-8", "نوع المحتوى text/plain");
  eq(storage.getItem(pendingKey("test-attempt-1")), null, "المعلّق يُحذف بعد النجاح");
})();

/* ══ 3) فشل مرتين ثم duplicate: 3 محاولات بفاصل 2 ثم 5 ثوانٍ والحمولة نفسها ══ */
await (async () => {
  const storage = new MemStorage();
  const bodies: string[] = [];
  const sleeps: number[] = [];
  let n = 0;
  const fetchImpl: FetchLike = async (_u, init) => {
    bodies.push(String(init.body ?? ""));
    n++;
    return { text: async () => (n < 3 ? "not json" : JSON.stringify({ duplicate: true })) };
  };
  const status = await sendSubmission(payload(), { storage, fetchImpl, sleep: async (ms) => { sleeps.push(ms); } });
  eq(status, "success", "النجاح بعد محاولتين فاشلتين");
  eq(bodies.length, 3, "ثلاث محاولات");
  eq(new Set(bodies).size, 1, "الحمولة نفسها في كل محاولة");
  eq(sleeps, [2000, 5000], "فواصل 2 ثم 5 ثوانٍ");
  eq(JSON.parse(bodies[0]).attemptId, "test-attempt-1", "المعرّف نفسه في كل محاولة");
})();

/* ══ 4) فشل كامل: حفظ المعلّق ثم إعادة إرساله عند الفتح ══ */
await (async () => {
  const storage = new MemStorage();
  const status = await sendSubmission(payload(), { storage, fetchImpl: async () => { throw new Error("network"); }, sleep: async () => {} });
  eq(status, "failed", "حالة الفشل الكامل");
  const key = `pending:${EXAM_ID}:test-attempt-1`;
  ok(!!storage.getItem(key), "الحمولة محفوظة في المفتاح المعزول");
  const bodies: string[] = [];
  const sent = await retryPending({ storage, fetchImpl: async (_u, init) => { bodies.push(String(init.body ?? "")); return { text: async () => JSON.stringify({ ok: true }) }; } });
  eq(sent, 1, "عدد ما أُعيد إرساله");
  eq(storage.getItem(key), null, "المعلّق يُحذف بعد نجاح إعادة الإرسال");
  eq(JSON.parse(bodies[0]).attemptId, "test-attempt-1", "إعادة الإرسال بالمعرّف نفسه");
  eq(await retryPending({ storage }), 0, "لا شيء معلّق بعد النجاح");
})();

/* ══ 5) المهلة: اتصال معلّق يُعدّ فشلاً بعد 3 محاولات ══ */
await (async () => {
  let calls = 0;
  const status = await sendSubmission(payload(), { storage: new MemStorage(), fetchImpl: () => { calls++; return new Promise(() => {}); }, sleep: async () => {}, timeoutMs: 15 });
  eq(status, "failed", "حالة انتهاء المهلة");
  eq(calls, MAX_ATTEMPTS, "عدد المحاولات عند المهلة");
})();

console.log("أسئلة الاختبار:", exam.length, "| الفروع:", BRANCHES, "| المجموع:", TOTAL);
if (fails.length) {
  console.log("\n❌ فشل", fails.length, "فحصاً:");
  fails.forEach((f) => console.log(" -", f));
  process.exit(1);
}
console.log("\n✅ عقد Google Sheets ناجح بكل فحوصه (البنية، الترويسة، المحاولات الثلاث، المعلّق، إعادة الإرسال، المهلة).");
