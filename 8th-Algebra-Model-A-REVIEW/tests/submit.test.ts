/**
 * اختبارات إرسال النتيجة إلى المعلّم (src/submit.ts):
 *   أ) بناء الحمولة: أسماء الحقول بالضبط كما في عقد grade5-math-unit1، مدخل واحد لكل فرع (60)،
 *      والمجاميع تطابق gradeAttempt()، والدروس الإثنا عشر من خريطة التغطية نفسها.
 *   ب) المُرسِل مع fetch وهمي (Mock Fetch): نجاح · إعادة المحاولة بفاصلَي 2 و5 ثوانٍ ·
 *      الحفظ في localStorage عند فشل كل المحاولات · إعادة إرسال المعلّق عند تحميل التطبيق ·
 *      مهلة المحاولة · duplicate:true مقبول.
 *
 * لا يُجرى أي اتصال حقيقي: كل الطلبات تذهب إلى خادم وهمي داخل الاختبار، وfetch العام معطَّل،
 * والانتظار بين المحاولات (2 ثم 5 ثوانٍ) وهمي كذلك فلا ينتظر الاختبار فعلياً.
 *
 * التشغيل (من مجلد الاختبار): npx tsx --test tests/submit.test.ts
 */
import assert from 'node:assert/strict';
import test from 'node:test';
import { EXAM_ID, EXAM_TITLE, SHEETS_TOKEN, SHEETS_URL } from '../src/config';
import { branches, branchMarks, questions } from '../src/data/exam';
import { coverage } from '../src/data/sources';
import { gradeAttempt, round } from '../src/grading';
import { makeReport } from '../src/report';
import {
  ATTEMPT_TIMEOUT_MS, MAX_ATTEMPTS, PENDING_PREFIX, RETRY_DELAYS_MS, TOTAL_MARKS,
  buildPayload, gradeLabel, newAttemptId, pendingKey, retryPending, sendWithRetry,
  type AttemptMeta, type FetchLike, type SendOptions, type StorageLike, type SubmissionPayload,
} from '../src/submit';
import type { Attempt, AnswerBook, Response } from '../src/types';

/* ---- حارس: أي استدعاء لـ fetch الحقيقي يُسجَّل ويُرفض (يجب أن يبقى العدد صفراً) ---- */
let realFetchCalls = 0;
(globalThis as { fetch?: unknown }).fetch = () => {
  realFetchCalls++;
  return Promise.reject(new Error('real fetch is disabled in tests'));
};

class MemStorage implements StorageLike {
  private values = new Map<string, string>();
  get length(): number { return this.values.size; }
  key(index: number): string | null { return [...this.values.keys()][index] ?? null; }
  getItem(key: string): string | null { return this.values.get(key) ?? null; }
  setItem(key: string, value: string): void { this.values.set(key, value); }
  removeItem(key: string): void { this.values.delete(key); }
  keys(): string[] { return [...this.values.keys()]; }
}

interface Call { url: string; init: RequestInit; body: SubmissionPayload }
function fakeFetch(reply: (call: Call, index: number) => string | Promise<string>): { calls: Call[]; fn: FetchLike } {
  const calls: Call[] = [];
  const fn: FetchLike = async (url, init) => {
    const call: Call = { url, init, body: JSON.parse(String(init.body)) as SubmissionPayload };
    calls.push(call);
    return { text: async () => reply(call, calls.length - 1) };
  };
  return { calls, fn };
}
const OK = JSON.stringify({ ok: true });
const netDown = () => { throw new Error('network down'); };
const brokenStorage: StorageLike = {
  get length(): number { throw new Error('broken'); },
  key(): string | null { throw new Error('broken'); },
  getItem(): string | null { throw new Error('broken'); },
  setItem(): void { throw new Error('broken'); },
  removeItem(): void { throw new Error('broken'); },
};

/* ------------------------------------------------------------------ */
/* تسليمان وهميان: كامل الإجابات الصحيحة، وتسليم مختلط الحالات          */
/* ------------------------------------------------------------------ */

const perfectAnswers: AnswerBook = Object.fromEntries(branches.map(b => [b.id, Object.fromEntries(b.criteria.map(c => [c.field, c.expected]))]));
const perfect: Attempt = { id: 1, name: 'طالب التدقيق', answers: perfectAnswers, current: 0, submitted: true };

const mixedAnswers: AnswerBook = Object.fromEntries(branches.map(b => [b.id, Object.fromEntries(b.criteria.map(c => [c.field, c.expected]))]));
delete mixedAnswers['1a']; // فرع بلا إجابة
mixedAnswers['1b'] = { first: '0', final: '0' }; // إجابة خاطئة
const branch1c = branches.find(b => b.id === '1c')!;
mixedAnswers['1c'] = { [branch1c.criteria[0].field]: branch1c.criteria[0].expected } as Response; // جزئي (1 من 2)
mixedAnswers['2a'] = { answer: '0' }; // اختيار خاطئ
delete mixedAnswers['3a'];
delete mixedAnswers['3c'];
const mixed: Attempt = { id: 2, name: 'سارة أحمد', answers: mixedAnswers, current: 5, submitted: true };

const meta: AttemptMeta = {
  studentName: 'سارة أحمد',
  startAt: new Date('2026-12-26T07:00:05.250Z'),
  submitAt: new Date('2026-12-26T07:47:38.900Z'),
  elapsedMs: 2853650,
};
const ATTEMPT = '3f0c2a52-7d1e-4c58-9a6b-1f2e3d4c5b6a';
const payload = buildPayload({ attemptId: ATTEMPT, attempt: mixed, meta });
const wire = JSON.parse(JSON.stringify(payload)) as SubmissionPayload; // كما يصل إلى الخادم
const perfectPayload = buildPayload({ attemptId: ATTEMPT, attempt: perfect, meta: { ...meta, studentName: perfect.name } });

/* ================================================================== */

test('payload top-level, summary, lessons and details field names match the grade5 contract exactly', () => {
  const TOP = ['token', 'attemptId', 'examId', 'examTitle', 'studentName', 'startAt', 'submitAt', 'elapsedSec', 'summary', 'lessons', 'details', 'reportText'];
  const SUMMARY = ['total', 'max', 'percentage', 'gradeLabel', 'fullQuestions', 'partialQuestions', 'wrongQuestions', 'correctSubparts', 'partialSubparts', 'wrongSubparts', 'unansweredSubparts'];
  const LESSON = ['title', 'awarded', 'max'];
  const DETAIL = ['q', 'qTitle', 'lessons', 'label', 'status', 'awarded', 'marks', 'studentAnswer', 'correctAnswer'];
  assert.deepEqual(Object.keys(wire), TOP);
  assert.deepEqual(Object.keys(wire.summary), SUMMARY);
  assert.ok(wire.lessons.every(l => JSON.stringify(Object.keys(l)) === JSON.stringify(LESSON)));
  assert.ok(wire.details.every(d => JSON.stringify(Object.keys(d)) === JSON.stringify(DETAIL)));
  // لا حقل يضيع عند التحويل إلى JSON (لا undefined ولا NaN ولا null)
  assert.ok(!/:null[,}\]]/.test(JSON.stringify(payload)) && !/:NaN/.test(JSON.stringify(payload)));
  assert.equal(typeof wire.token, 'string');
  assert.equal(typeof wire.attemptId, 'string');
  assert.equal(typeof wire.elapsedSec, 'number');
  assert.ok(Array.isArray(wire.lessons) && Array.isArray(wire.details) && typeof wire.reportText === 'string');
});

test('payload metadata: token, examId, exact supplied title, ISO dates and integer elapsed seconds', () => {
  assert.equal(wire.token, SHEETS_TOKEN);
  assert.equal(wire.examId, EXAM_ID);
  assert.equal(EXAM_ID, 'grade-8-algebra-model-a-review');
  assert.equal(wire.examTitle, EXAM_TITLE);
  assert.equal(EXAM_TITLE, 'Grade 7 Algebra-Model-A-REVIEW'); // العنوان المعتمد كما ورد في الطلب حرفياً
  assert.equal(wire.studentName, 'سارة أحمد');
  assert.equal(wire.startAt, '2026-12-26T07:00:05.250Z');
  assert.equal(wire.submitAt, '2026-12-26T07:47:38.900Z');
  assert.equal(wire.elapsedSec, 2853);
  assert.ok(Number.isInteger(wire.elapsedSec));
});

test('summary mirrors gradeAttempt and the counters sum to 20 questions / 60 branches', () => {
  const result = gradeAttempt(mixed);
  assert.equal(wire.summary.total, result.total);
  assert.equal(wire.summary.max, TOTAL_MARKS);
  assert.equal(wire.summary.max, 100); // المجموع مستخرج من بيانات الأسئلة نفسها
  assert.equal(wire.summary.percentage, result.percentage);
  assert.equal(wire.summary.gradeLabel, gradeLabel(result.percentage));
  assert.equal(wire.summary.fullQuestions + wire.summary.partialQuestions + wire.summary.wrongQuestions, questions.length);
  assert.equal(wire.summary.correctSubparts + wire.summary.partialSubparts + wire.summary.wrongSubparts + wire.summary.unansweredSubparts, branches.length);
  // حالة الفرع الواحدة تُشتق من used/full/earned مباشرة
  const expected = result.scores.reduce((acc, s) => {
    if (!s.used) acc.unanswered++; else if (s.full) acc.correct++; else if (s.earned > 0) acc.partial++; else acc.wrong++;
    return acc;
  }, { correct: 0, partial: 0, wrong: 0, unanswered: 0 });
  assert.deepEqual([wire.summary.correctSubparts, wire.summary.partialSubparts, wire.summary.wrongSubparts, wire.summary.unansweredSubparts], [expected.correct, expected.partial, expected.wrong, expected.unanswered]);
  // التسليم المختلط يشمل الحالات الأربع كلها
  assert.ok(wire.summary.correctSubparts > 0 && wire.summary.partialSubparts > 0 && wire.summary.wrongSubparts > 0 && wire.summary.unansweredSubparts > 0);
});

test('perfect attempt: every question full, total = TOTAL_MARKS, label ممتاز', () => {
  const s = perfectPayload.summary;
  assert.equal(s.total, TOTAL_MARKS);
  assert.equal(s.fullQuestions, 20);
  assert.equal(s.partialQuestions, 0);
  assert.equal(s.wrongQuestions, 0);
  assert.equal(s.correctSubparts, 60);
  assert.equal(s.unansweredSubparts, 0);
  assert.equal(s.gradeLabel, 'ممتاز');
});

test('lessons: the 12 coverage lessons, no double counting, sums align with the exam total', () => {
  assert.equal(payload.lessons.length, 12);
  assert.deepEqual(payload.lessons.map(l => l.title), coverage.map(row => row.title));
  assert.equal(payload.lessons.reduce((s, l) => s + l.max, 0), TOTAL_MARKS); // كل فرع يُنسب لدرسه الأساسي مرة واحدة
  assert.equal(round(payload.lessons.reduce((s, l) => s + l.awarded, 0)), payload.summary.total);
  assert.ok(payload.lessons.every(l => l.max > 0 && l.awarded >= 0 && l.awarded <= l.max));
  const perfectMax = perfectPayload.lessons.reduce((s, l) => s + l.max, 0);
  assert.equal(perfectMax, 100);
  assert.ok(perfectPayload.lessons.every(l => l.awarded === l.max));
});

test('details: one entry per branch (60), question grouping, marks, statuses and plain answers', () => {
  assert.equal(payload.details.length, 60);
  assert.equal(perfectPayload.details.length, 60);
  for (let i = 0; i < 60; i++) {
    const d = payload.details[i];
    const b = branches[i];
    const q = Math.floor(i / 3);
    assert.equal(d.q, q + 1);
    assert.ok(d.qTitle.startsWith('السؤال '));
    assert.ok(d.label.startsWith('الفرع ('));
    assert.equal(d.marks, branchMarks(b));
    assert.ok(d.marks === 1 || d.marks === 2);
    assert.ok(d.awarded >= 0 && d.awarded <= d.marks);
    assert.ok(d.studentAnswer.length > 0);
    assert.ok(d.correctAnswer.length > 0);
    assert.ok(['إجابة صحيحة', 'إجابة صحيحة جزئياً', 'إجابة خاطئة', 'لم يُجب'].includes(d.status));
    assert.ok(!/\\(?:frac|sqrt|times)|\$/.test(d.studentAnswer + d.correctAnswer));
    assert.ok(b.sources.length >= 1 && d.lessons.length > 0);
  }
  // الفرع الجزئي (1c) يحمل حالة جزئية وعلامة جزئية، والفرع المتروك (1a) «لم يُجب» وصفر
  assert.equal(payload.details[2].status, 'إجابة صحيحة جزئياً');
  assert.equal(payload.details[2].awarded, 1);
  assert.equal(payload.details[0].status, 'لم يُجب');
  assert.equal(payload.details[0].awarded, 0);
  assert.equal(payload.details[1].status, 'إجابة خاطئة');
  assert.equal(payload.details[1].awarded, 0);
  assert.ok(perfectPayload.details.every(d => d.status === 'إجابة صحيحة' && d.awarded === d.marks));
});

test('reportText is the full downloadable report text', () => {
  assert.equal(wire.reportText, makeReport(mixed));
  assert.ok(wire.reportText.startsWith('\ufeff'));
  assert.ok(wire.reportText.includes('سارة أحمد'));
  assert.equal((wire.reportText.match(/الفرع \(/g) ?? []).length, 60);
});

test('newAttemptId is unique and PENDING_PREFIX isolates this exam id', () => {
  const ids = new Set(Array.from({ length: 50 }, () => newAttemptId()));
  assert.equal(ids.size, 50);
  assert.equal(PENDING_PREFIX, 'pending:grade-8-algebra-model-a-review:');
  assert.equal(pendingKey('abc'), 'pending:grade-8-algebra-model-a-review:abc');
  assert.equal(RETRY_DELAYS_MS.length, 2);
  assert.deepEqual([...RETRY_DELAYS_MS], [2000, 5000]);
  assert.equal(MAX_ATTEMPTS, 3);
  assert.equal(ATTEMPT_TIMEOUT_MS, 30000);
});

test('sendWithRetry succeeds on the first attempt with the exact wire contract', async () => {
  const f = fakeFetch(() => OK);
  const storage = new MemStorage();
  const ok = await sendWithRetry(payload, { fetchImpl: f.fn, storage });
  assert.equal(ok, true);
  assert.equal(f.calls.length, 1);
  assert.equal(f.calls[0].url, SHEETS_URL);
  assert.deepEqual(f.calls[0].init.headers, { 'Content-Type': 'text/plain;charset=utf-8' });
  assert.equal(f.calls[0].init.method, 'POST');
  assert.deepEqual(f.calls[0].body, payload);
  assert.equal(storage.length, 0); // لا شيء معلّق بعد النجاح
});

test('sendWithRetry retries twice with 2s then 5s delays before success', async () => {
  const f = fakeFetch((_, index) => (index === 2 ? OK : netDown()));
  const sleeps: number[] = [];
  const ok = await sendWithRetry(payload, { fetchImpl: f.fn, storage: new MemStorage(), sleep: async ms => { sleeps.push(ms); } });
  assert.equal(ok, true);
  assert.equal(f.calls.length, 3);
  assert.deepEqual(sleeps, [2000, 5000]);
  assert.ok(f.calls.every(c => JSON.stringify(c.body) === JSON.stringify(payload)));
});

test('duplicate:true is accepted (resending the same attemptId is safe)', async () => {
  const f = fakeFetch(() => JSON.stringify({ duplicate: true }));
  const ok = await sendWithRetry(payload, { fetchImpl: f.fn, storage: new MemStorage() });
  assert.equal(ok, true);
  assert.equal(f.calls.length, 1);
});

test('all attempts failing saves the payload under pending:<EXAM_ID>:<attemptId>', async () => {
  const f = fakeFetch(netDown);
  const storage = new MemStorage();
  const ok = await sendWithRetry(payload, { fetchImpl: f.fn, storage, sleep: async () => {} });
  assert.equal(ok, false);
  assert.equal(f.calls.length, 3);
  assert.equal(storage.length, 1);
  const saved = JSON.parse(storage.getItem(pendingKey(ATTEMPT))!) as SubmissionPayload;
  assert.deepEqual(saved, payload);
});

test('non-JSON or non-object replies are failures', async () => {
  for (const reply of ['', 'not json', '123', 'null', JSON.stringify({ ok: false }), JSON.stringify({ nope: true })]) {
    const f = fakeFetch(() => reply);
    const storage = new MemStorage();
    const ok = await sendWithRetry(payload, { fetchImpl: f.fn, storage, sleep: async () => {} });
    assert.equal(ok, false, reply);
    assert.equal(f.calls.length, 3);
    assert.equal(storage.getItem(pendingKey(ATTEMPT)) !== null, true);
  }
});

test('attempt timeout aborts the pending connection and counts as failure', async () => {
  const signals: AbortSignal[] = [];
  const fn: FetchLike = (_url, init) => {
    signals.push(init.signal as AbortSignal);
    return new Promise(() => { /* لا يردّ أبداً */ });
  };
  const storage = new MemStorage();
  const ok = await sendWithRetry(payload, { fetchImpl: fn, storage, timeoutMs: 15, sleep: async () => {} });
  assert.equal(ok, false);
  assert.equal(signals.length, 3);
  assert.ok(signals.every(s => s.aborted));
  assert.equal(storage.getItem(pendingKey(ATTEMPT)) !== null, true);
});

test('storage unavailable or broken: no exception, result is false', async () => {
  const f = fakeFetch(netDown);
  let threw = false;
  let r1 = true, r2 = true, r3 = true;
  try {
    r1 = await sendWithRetry(payload, { fetchImpl: f.fn, storage: null, sleep: async () => {} });
    r2 = await sendWithRetry(payload, { fetchImpl: f.fn, storage: brokenStorage, sleep: async () => {} });
    r3 = await sendWithRetry(payload, { fetchImpl: f.fn, sleep: async () => {} });
  } catch { threw = true; }
  assert.ok(!threw && r1 === false && r2 === false && r3 === false);
  assert.equal(f.calls.length, 9);
  const g = fakeFetch(() => OK);
  let okWithBroken = false;
  try { okWithBroken = await sendWithRetry(payload, { fetchImpl: g.fn, storage: brokenStorage }); } catch { threw = true; }
  assert.ok(!threw && okWithBroken === true);
});

test('retryPending on load: silently resends pending payloads and drops the successful ones', async () => {
  const storage = new MemStorage();
  storage.setItem(pendingKey(ATTEMPT), JSON.stringify(payload)); // فشلت محاولات إرساله سابقاً فبقي معلّقاً
  const second: SubmissionPayload = { ...payload, attemptId: 'older-attempt-0002', studentName: 'ليان محمد' };
  storage.setItem(pendingKey(second.attemptId), JSON.stringify(second));
  storage.setItem('pending:another-exam:abc', '{"attemptId":"abc"}'); // اختبار آخر على الموقع نفسه
  storage.setItem('theme', 'dark'); // مفتاح لا علاقة له
  storage.setItem(pendingKey('corrupt'), '{not json'); // مدخل تالف
  const before = storage.keys().slice().sort();

  const down = fakeFetch(netDown);
  const sent0 = await retryPending({ fetchImpl: down.fn, storage, sleep: async () => {} });
  assert.equal(sent0, 0);
  assert.deepEqual(storage.keys().slice().sort(), before);
  assert.equal(down.calls.length, 6); // 3 محاولات لكل حمولة معلّقة، ولا محاولة للتالف أو لاختبار آخر
  assert.deepEqual([...new Set(down.calls.map(c => c.body.attemptId))].sort(), [ATTEMPT, second.attemptId].sort());

  // الخادم يقبل إحداهما ويرفض الأخرى
  const picky = fakeFetch(call => JSON.stringify({ ok: call.body.attemptId === second.attemptId }));
  const sent1 = await retryPending({ fetchImpl: picky.fn, storage, sleep: async () => {} });
  assert.equal(sent1, 1);
  assert.equal(storage.getItem(pendingKey(second.attemptId)), null);
  assert.ok(storage.getItem(pendingKey(ATTEMPT)) !== null);

  const up = fakeFetch(() => OK);
  const sent2 = await retryPending({ fetchImpl: up.fn, storage });
  assert.equal(sent2, 1);
  assert.equal(up.calls.length, 1);
  assert.equal(up.calls[0].url, SHEETS_URL);
  assert.deepEqual(up.calls[0].body, payload);
  assert.deepEqual(up.calls[0].init.headers, { 'Content-Type': 'text/plain;charset=utf-8' });
  assert.equal(storage.getItem(pendingKey(ATTEMPT)), null);
  assert.equal(storage.getItem('pending:another-exam:abc'), '{"attemptId":"abc"}');
  assert.equal(storage.getItem('theme'), 'dark');

  const idle = fakeFetch(() => OK);
  const sent3 = await retryPending({ fetchImpl: idle.fn, storage });
  assert.equal(sent3, 0);
  assert.equal(idle.calls.length, 0);
});

test('retryPending deduplicates concurrent calls (React StrictMode double mount)', async () => {
  const storage = new MemStorage();
  storage.setItem(pendingKey(ATTEMPT), JSON.stringify(payload));
  const f = fakeFetch(() => OK);
  const opts: SendOptions = { fetchImpl: f.fn, storage };
  const [a, b] = await Promise.all([retryPending(opts), retryPending(opts)]);
  assert.equal(f.calls.length, 1);
  assert.equal(a, 1);
  assert.equal(b, 1);
  assert.equal(storage.length, 0);
});

test('pending payloads are resent with the current token from src/config.ts', async () => {
  const storage = new MemStorage();
  storage.setItem(pendingKey(ATTEMPT), JSON.stringify({ ...payload, token: 'old-token' }));
  const f = fakeFetch(() => OK);
  await retryPending({ fetchImpl: f.fn, storage });
  assert.equal(f.calls.length, 1);
  assert.equal(f.calls[0].body.token, SHEETS_TOKEN);
  assert.deepEqual({ ...f.calls[0].body }, payload);
});

test('retryPending without storage: no exception and no requests', async () => {
  const f = fakeFetch(() => OK);
  let threw = false;
  let a = -1, b = -1, c = -1;
  try {
    a = await retryPending({ fetchImpl: f.fn, storage: null });
    b = await retryPending({ fetchImpl: f.fn, storage: brokenStorage });
    c = await retryPending({ fetchImpl: f.fn });
  } catch { threw = true; }
  assert.ok(!threw && a === 0 && b === 0 && c === 0);
  assert.equal(f.calls.length, 0);
});

test('closing or hiding the page mid-send saves the payload immediately', async () => {
  const g = globalThis as { window?: unknown; document?: unknown };
  const win = new EventTarget();
  const doc = Object.assign(new EventTarget(), { visibilityState: 'visible' });
  g.window = win;
  g.document = doc;
  try {
    const storage = new MemStorage();
    let reply: (text: string) => void = () => {};
    const f = fakeFetch(() => new Promise<string>(resolve => { reply = resolve; }));
    const pending = sendWithRetry(payload, { fetchImpl: f.fn, storage });
    await new Promise(resolve => setTimeout(resolve, 5));
    assert.equal(f.calls.length, 1);
    assert.equal(storage.length, 0);
    doc.dispatchEvent(new Event('visibilitychange'));
    assert.equal(storage.length, 0); // الصفحة ما زالت ظاهرة
    doc.visibilityState = 'hidden';
    doc.dispatchEvent(new Event('visibilitychange'));
    assert.deepEqual(storage.keys(), [pendingKey(ATTEMPT)]);
    assert.deepEqual(JSON.parse(storage.getItem(pendingKey(ATTEMPT))!), payload);
    storage.removeItem(pendingKey(ATTEMPT));
    win.dispatchEvent(new Event('pagehide'));
    assert.deepEqual(storage.keys(), [pendingKey(ATTEMPT)]);
    reply(OK);
    const ok = await pending;
    assert.equal(ok, true);
    assert.equal(storage.length, 0);
    win.dispatchEvent(new Event('pagehide'));
    doc.dispatchEvent(new Event('visibilitychange'));
    assert.equal(storage.length, 0);
  } finally {
    delete g.window;
    delete g.document;
  }
});

test('no real network access happened during the whole suite', () => {
  assert.equal(realFetchCalls, 0);
});
