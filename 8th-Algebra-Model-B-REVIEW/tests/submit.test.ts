/**
 * اختبارات إرسال النتيجة إلى المعلّم (src/submit.ts):
 *   أ) بناء الحمولة: أسماء الحقول بالضبط كما في عقد grade5-math-unit1، مدخل واحد لكل فرع (60)،
 *      والمجاميع تطابق summarize()، والدروس الإثنا عشر من خريطة التغطية نفسها (لا ازدواج).
 *   ب) المُرسِل مع fetch وهمي (Mock Fetch): نجاح · إعادة المحاولة بفاصلَي 2 و5 ثوانٍ ·
 *      الحفظ في localStorage عند فشل كل المحاولات · إعادة إرسال المعلّق عند تحميل التطبيق ·
 *      مهلة المحاولة · duplicate:true مقبول · إعادة الإرسال اليدوي بنفس attemptId.
 *
 * لا يُجرى أي اتصال حقيقي: كل الطلبات تذهب إلى خادم وهمي داخل الاختبار، وfetch العام معطَّل،
 * والانتظار بين المحاولات (2 ثم 5 ثوانٍ) وهمي كذلك فلا ينتظر الاختبار فعلياً.
 *
 * التشغيل (من مجلد الاختبار): npx tsx --test tests/submit.test.ts
 */
import assert from 'node:assert/strict';
import test from 'node:test';
import { EXAM_ID, EXAM_TITLE, SHEETS_TOKEN, SHEETS_URL } from '../src/config';
import { branches, questions } from '../src/exam';
import { modelAnswerFor } from './helpers';
import {
  ATTEMPT_TIMEOUT_MS,
  MAX_ATTEMPTS,
  PENDING_PREFIX,
  RETRY_DELAYS_MS,
  TOTAL_MARKS,
  buildPayload,
  gradeLabel,
  newAttemptId,
  pendingKey,
  retryPending,
  resendPending,
  sendWithRetry,
  type AttemptMeta,
  type FetchLike,
  type SendOptions,
  type StorageLike,
  type SubmissionPayload,
} from '../src/submit';
import type { Attempt } from '../src/Results';

/* ---- حارس: أي استدعاء لـ fetch الحقيقي يُسجَّل ويُرفض (يجب أن يبقى العدد صفراً) ---- */
let realFetchCalls = 0;
(globalThis as { fetch?: unknown }).fetch = () => {
  realFetchCalls++;
  return Promise.reject(new Error('real fetch is disabled in tests'));
};

class MemStorage implements StorageLike {
  private values = new Map<string, string>();
  get length(): number {
    return this.values.size;
  }
  key(index: number): string | null {
    return [...this.values.keys()][index] ?? null;
  }
  getItem(key: string): string | null {
    return this.values.get(key) ?? null;
  }
  setItem(key: string, value: string): void {
    this.values.set(key, value);
  }
  removeItem(key: string): void {
    this.values.delete(key);
  }
}

interface Call {
  url: string;
  init: RequestInit;
  body: SubmissionPayload;
}
function fakeFetch(reply: (call: Call, index: number) => string | Promise<string>): {
  calls: Call[];
  fn: FetchLike;
} {
  const calls: Call[] = [];
  const fn: FetchLike = async (url, init) => {
    const call: Call = { url, init, body: JSON.parse(String(init.body)) as SubmissionPayload };
    calls.push(call);
    return { text: async () => reply(call, calls.length - 1) };
  };
  return { calls, fn };
}
const OK = JSON.stringify({ ok: true });
const DUP = JSON.stringify({ duplicate: true });
const netDown = () => {
  throw new Error('network down');
};

function sampleAttempt(): Attempt {
  const answers: Record<string, string[]> = {};
  for (const b of branches) answers[b.id] = modelAnswerFor(b);
  return { name: 'تلميذ تجريبي', answers };
}
function meta(): AttemptMeta {
  const startAt = new Date('2026-12-26T10:00:00.000Z');
  const submitAt = new Date('2026-12-26T10:45:30.000Z');
  return { studentName: 'تلميذ تجريبي', startAt, submitAt, elapsedMs: submitAt.getTime() - startAt.getTime() };
}
const noSleep = async () => {};

test('بناء الحمولة: أسماء الحقول والبنية كما في عقد grade5-math-unit1', () => {
  const payload = buildPayload({ attemptId: 'a1', attempt: sampleAttempt(), meta: meta() });
  assert.equal(payload.token, SHEETS_TOKEN);
  assert.equal(payload.attemptId, 'a1');
  assert.equal(payload.examId, EXAM_ID);
  assert.equal(payload.examTitle, EXAM_TITLE);
  assert.equal(payload.studentName, 'تلميذ تجريبي');
  assert.equal(payload.startAt, meta().startAt.toISOString());
  assert.equal(payload.submitAt, meta().submitAt.toISOString());
  assert.equal(payload.elapsedSec, 2730);
  assert.equal(payload.summary.max, TOTAL_MARKS);
  assert.equal(payload.summary.max, 100);
  assert.equal(payload.summary.total, 100);
  assert.equal(payload.summary.percentage, 100);
  assert.equal(payload.summary.gradeLabel, 'ممتاز');
  assert.equal(payload.summary.fullQuestions, 20);
  assert.equal(payload.summary.wrongQuestions, 0);
  assert.equal(payload.summary.correctSubparts, 60);
  assert.equal(payload.summary.unansweredSubparts, 0);
  // 60 فرعاً → 60 مدخلاً في details
  assert.equal(payload.details.length, branches.length);
  // 12 درساً في lessons (لا ازدواج: مجموع الدرجات = 100)
  assert.equal(payload.lessons.length, 12);
  const lessonSum = payload.lessons.reduce((t, l) => t + l.max, 0);
  assert.equal(Math.round(lessonSum), 100);
  // reportText هو التقرير النصي نفسه
  assert.ok(payload.reportText.includes('تلميذ تجريبي'));
  assert.ok(payload.reportText.includes('100'));
});

test('بناء الحمولة: details و lessons لها الحقول المطلوبة', () => {
  const payload = buildPayload({ attemptId: 'a1', attempt: sampleAttempt(), meta: meta() });
  for (const d of payload.details) {
    assert.equal(typeof d.q, 'number');
    assert.equal(typeof d.qTitle, 'string');
    assert.equal(typeof d.lessons, 'string');
    assert.equal(typeof d.label, 'string');
    assert.equal(typeof d.status, 'string');
    assert.equal(typeof d.awarded, 'number');
    assert.equal(typeof d.marks, 'number');
    assert.equal(typeof d.studentAnswer, 'string');
    assert.equal(typeof d.correctAnswer, 'string');
  }
  for (const l of payload.lessons) {
    assert.equal(typeof l.title, 'string');
    assert.equal(typeof l.awarded, 'number');
    assert.equal(typeof l.max, 'number');
  }
});

test('gradeLabel يطابق عقد المنصة', () => {
  assert.equal(gradeLabel(100), 'ممتاز');
  assert.equal(gradeLabel(90), 'جيد جداً');
  assert.equal(gradeLabel(80), 'جيد');
  assert.equal(gradeLabel(70), 'مقبول');
  assert.equal(gradeLabel(55), 'ضعيف');
  assert.equal(gradeLabel(20), 'يحتاج إلى دعم');
});

test('newAttemptId فريد', () => {
  const ids = new Set(Array.from({ length: 200 }, () => newAttemptId()));
  assert.equal(ids.size, 200);
});

test('الإرسال الناجح: ok:true يعيد true ولا يحفظ معلّقاً', async () => {
  const { fn } = fakeFetch(() => OK);
  const storage = new MemStorage();
  const payload = buildPayload({ attemptId: 'ok1', attempt: sampleAttempt(), meta: meta() });
  const ok = await sendWithRetry(payload, { fetchImpl: fn, storage, sleep: noSleep });
  assert.equal(ok, true);
  assert.equal(storage.getItem(pendingKey('ok1')), null);
});

test('duplicate:true يُعدّ نجاحاً (المحاولة مسجّلة من قبل)', async () => {
  const { fn } = fakeFetch(() => DUP);
  const storage = new MemStorage();
  const payload = buildPayload({ attemptId: 'dup1', attempt: sampleAttempt(), meta: meta() });
  const ok = await sendWithRetry(payload, { fetchImpl: fn, storage, sleep: noSleep });
  assert.equal(ok, true);
  assert.equal(storage.getItem(pendingKey('dup1')), null);
});

test('إعادة المحاولة: 3 محاولات بفاصلَي 2 و5 ثوانٍ ثم فشل', async () => {
  const { fn, calls } = fakeFetch(() => {
    throw new Error('network down');
  });
  let slept: number[] = [];
  const sleep = async (ms: number) => {
    slept.push(ms);
  };
  const storage = new MemStorage();
  const payload = buildPayload({ attemptId: 'fail1', attempt: sampleAttempt(), meta: meta() });
  const ok = await sendWithRetry(payload, { fetchImpl: fn, storage, sleep });
  assert.equal(ok, false);
  assert.equal(calls.length, MAX_ATTEMPTS);
  assert.deepEqual(slept, [...RETRY_DELAYS_MS]);
  // فشل كل المحاولات → حفظ معلّق
  assert.ok(storage.getItem(pendingKey('fail1')) !== null);
});

test('نجاح بعد محاولة واحدة فاشلة (يُعاد حتى ينجح)', async () => {
  const { fn, calls } = fakeFetch((_c, i) => (i === 0 ? netDown() : OK));
  const storage = new MemStorage();
  const payload = buildPayload({ attemptId: 'late1', attempt: sampleAttempt(), meta: meta() });
  const ok = await sendWithRetry(payload, { fetchImpl: fn, storage, sleep: noSleep });
  assert.equal(ok, true);
  assert.equal(calls.length, 2);
  assert.equal(storage.getItem(pendingKey('late1')), null);
});

test('retryPending يعيد إرسال المعلّق عند التحميل ويحذفه بعد النجاح', async () => {
  const { fn } = fakeFetch(() => OK);
  const storage = new MemStorage();
  // يُحفظ معلّق مسبقاً
  const payload = buildPayload({ attemptId: 'pend1', attempt: sampleAttempt(), meta: meta() });
  storage.setItem(pendingKey('pend1'), JSON.stringify(payload));
  const sent = await retryPending({ fetchImpl: fn, storage, sleep: noSleep });
  assert.equal(sent, 1);
  assert.equal(storage.getItem(pendingKey('pend1')), null);
});

test('retryPending لا يرسل إلا حمولات هذا الاختبار (بادئة pending:EXAM_ID:)', async () => {
  const { fn, calls } = fakeFetch(() => OK);
  const storage = new MemStorage();
  const payload = buildPayload({ attemptId: 'own1', attempt: sampleAttempt(), meta: meta() });
  storage.setItem(pendingKey('own1'), JSON.stringify(payload));
  // مفتاح تابع لاختبار آخر (ليس له البادئة الصحيحة) لا يُرسل
  storage.setItem('pending:other-exam:x', JSON.stringify(payload));
  const sent = await retryPending({ fetchImpl: fn, storage, sleep: noSleep });
  assert.equal(sent, 1);
  assert.equal(calls.length, 1);
  assert.equal(calls[0].body.examId, EXAM_ID);
});

test('المهلة: ردّ معلّق بلا ردّ يُعدّ فشلاً بعد ATTEMPT_TIMEOUT_MS', async () => {
  const hanging: FetchLike = (_url, init) =>
    new Promise<{ text: () => Promise<string> }>((_resolve, reject) => {
      // لا يرد أبداً؛ يُرفَض عند انتهاء المهلة
      (init as { signal?: AbortSignal }).signal?.addEventListener('abort', () =>
        reject(new Error('aborted')),
      );
    });
  const storage = new MemStorage();
  const payload = buildPayload({ attemptId: 'to1', attempt: sampleAttempt(), meta: meta() });
  const ok = await sendWithRetry(payload, {
    fetchImpl: hanging,
    storage,
    sleep: noSleep,
    timeoutMs: 30,
  });
  assert.equal(ok, false);
  assert.ok(storage.getItem(pendingKey('to1')) !== null);
});

test('إعادة الإرسال اليدوي بنفس attemptId (آمن ضد التكرار)', async () => {
  // أول إرسال يفشل في كل محاولاته الثلاث، ثم إعادة الإرسال اليدوي تنجح.
  const { fn, calls } = fakeFetch((_c, i) => (i < MAX_ATTEMPTS ? netDown() : OK));
  const storage = new MemStorage();
  const payload = buildPayload({ attemptId: 'manual1', attempt: sampleAttempt(), meta: meta() });
  // أول إرسال يفشل ويُحفظ
  const first = await sendWithRetry(payload, { fetchImpl: fn, storage, sleep: noSleep });
  assert.equal(first, false);
  assert.ok(storage.getItem(pendingKey('manual1')) !== null);
  // إعادة إرسال يدويّة تستعمل الحمولة والمعرّف نفسيهما
  const second = await resendPending(payload, { fetchImpl: fn, storage, sleep: noSleep });
  assert.equal(second, true);
  assert.ok(calls.length >= MAX_ATTEMPTS + 1);
  // كل الطلبات استعملت attemptId نفسه
  assert.ok(calls.every((c) => c.body.attemptId === 'manual1'));
  assert.equal(storage.getItem(pendingKey('manual1')), null);
});

test('لا يُستدعى fetch الحقيقي أبداً', () => {
  assert.equal(realFetchCalls, 0);
});
