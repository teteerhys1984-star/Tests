/**
 * اختبار عقد Google Sheets بـ Mock Fetch فقط (لا إرسال حقيقي، ولا بيانات طالب حقيقية).
 * يُشغَّل عبر: npx tsx scripts/contract.ts
 *
 * يتحقق من: EXAM_ID والعنوان، الحقول العليا الـ12، بنية summary/lessons/details،
 * Content-Type: text/plain;charset=utf-8، 3 محاولات بالجسم نفسه، فواصل [2000,5000]ms،
 * مهلة 30000ms، قبول {ok:true} و{duplicate:true} فقط، الحفظ المعلّق تحت
 * pending:<EXAM_ID>:<attemptId>، وإعادة الإرسال بنفس attemptId مع حذف المعلّق بعد النجاح.
 */
import assert from 'node:assert/strict';
import { EXAM_ID, EXAM_TITLE, PENDING_PREFIX, SHEETS_TOKEN, SHEETS_URL, STORAGE_KEYS } from '../src/config';
import { KEYS, QUESTIONS, TOTAL_MARKS, TOTAL_PARTS } from '../src/data/exam';
import { gradeAll } from '../src/lib/grade';
import { buildReport } from '../src/lib/report';
import {
  ATTEMPT_TIMEOUT_MS,
  MAX_ATTEMPTS,
  RETRY_DELAYS_MS,
  buildPayload,
  pendingKey,
  resendPending,
  retryPending,
  sendWithRetry,
  type FetchLike,
} from '../src/lib/submit';
import type { Answers } from '../src/data/types';

function memoryStorage() {
  const map = new Map<string, string>();
  return {
    map,
    storage: {
      get length() {
        return map.size;
      },
      key: (i: number) => Array.from(map.keys())[i] ?? null,
      getItem: (k: string) => map.get(k) ?? null,
      setItem: (k: string, v: string) => void map.set(k, v),
      removeItem: (k: string) => void map.delete(k),
    },
  };
}

function perfectAnswers(): Answers {
  const a: Answers = {};
  for (const q of QUESTIONS)
    for (const p of q.parts)
      for (const f of p.fields) {
        const k = KEYS[p.id].fields[f.id];
        if (f.type === 'choice' && k.type === 'choice') a[f.id] = k.answer;
        if (f.type === 'num' && k.type === 'num') {
          const u = f.units?.[0];
          a[f.id] = { v: String(+(k.answer / (u?.f ?? 1)).toPrecision(8)), u: u?.u ?? '' };
        }
        if (f.type === 'text' && k.type === 'text') a[f.id] = k.model;
        if (f.type === 'order' && k.type === 'order') a[f.id] = k.correct;
      }
  return a;
}

function mockFetch(behavior: 'ok' | 'fail' | 'duplicate' | 'html', log: { urls: string[]; bodies: string[]; headers: Record<string, string>[] }): FetchLike {
  return async (url, init) => {
    log.urls.push(url);
    log.bodies.push(init?.body ?? '');
    log.headers.push(init?.headers ?? {});
    if (behavior === 'fail') return { ok: false, status: 500, text: async () => 'error' };
    if (behavior === 'html') return { ok: true, status: 200, text: async () => '<html>sign in</html>' };
    return { ok: true, status: 200, text: async () => (behavior === 'duplicate' ? '{"duplicate":true}' : '{"ok":true}') };
  };
}

async function main() {
  assert.equal(EXAM_ID, 'grade-8-physics-u1u2l1-model-a-fri1812');
  assert.equal(EXAM_TITLE, 'Grade 8 Physics U1U2L1-Model-A-FRI1812');
  assert.equal(PENDING_PREFIX, `pending:${EXAM_ID}:`);
  assert.equal(STORAGE_KEYS.state, `progress:${EXAM_ID}:v1`);
  assert.equal(QUESTIONS.length, 10);
  assert.equal(TOTAL_PARTS, 30);
  assert.equal(TOTAL_MARKS, 100);
  assert.equal(RETRY_DELAYS_MS.length, 2);
  assert.deepEqual([...RETRY_DELAYS_MS], [2000, 5000]);
  assert.equal(MAX_ATTEMPTS, 3);
  assert.equal(ATTEMPT_TIMEOUT_MS, 30000);

  const startAt = new Date('2026-12-16T08:00:00.000Z');
  const submitAt = new Date('2026-12-16T08:02:30.000Z');
  const answers = perfectAnswers();
  const graded = gradeAll(answers);
  const reportText = buildReport('طالب اختبار', answers, graded);
  const payload = buildPayload({ attemptId: 'attempt-1', studentName: 'طالب اختبار', startAt, submitAt, answers, reportText });

  assert.deepEqual(Object.keys(payload), [
    'token',
    'attemptId',
    'examId',
    'examTitle',
    'studentName',
    'startAt',
    'submitAt',
    'elapsedSec',
    'summary',
    'lessons',
    'details',
    'reportText',
  ]);
  assert.equal(payload.token, SHEETS_TOKEN);
  assert.equal(payload.examId, EXAM_ID);
  assert.equal(payload.examTitle, EXAM_TITLE);
  assert.equal(payload.elapsedSec, 150);
  assert.deepEqual(Object.keys(payload.summary), [
    'total',
    'max',
    'percentage',
    'gradeLabel',
    'fullQuestions',
    'partialQuestions',
    'wrongQuestions',
    'correctSubparts',
    'partialSubparts',
    'wrongSubparts',
    'unansweredSubparts',
  ]);
  assert.equal(payload.summary.total, 100);
  assert.equal(payload.summary.max, 100);
  assert.equal(payload.summary.percentage, 100);
  assert.equal(payload.summary.gradeLabel, 'ممتاز');
  assert.equal(payload.summary.fullQuestions, 10);
  assert.equal(payload.summary.correctSubparts, 30);
  assert.equal(payload.details.length, 30);
  assert.deepEqual(Object.keys(payload.details[0]), [
    'q',
    'qTitle',
    'lessons',
    'label',
    'status',
    'awarded',
    'marks',
    'studentAnswer',
    'correctAnswer',
  ]);
  assert.equal(payload.details.reduce((s, d) => s + d.marks, 0), 100);
  assert.equal(payload.lessons.reduce((s, l) => s + l.max, 0), 100);
  assert.equal(payload.lessons.reduce((s, l) => s + l.awarded, 0), 100);
  assert.equal(payload.lessons.length, 3);

  // نموذج فارغ: 30 فرعاً غير مجاب
  const emptyPayload = buildPayload({ attemptId: 'attempt-0', studentName: 'طالب', startAt, submitAt, answers: {}, reportText: 'تقرير' });
  assert.equal(emptyPayload.summary.total, 0);
  assert.equal(emptyPayload.summary.unansweredSubparts, 30);
  assert.equal(emptyPayload.summary.gradeLabel, 'يحتاج إلى دعم');

  // إرسال ناجح
  {
    const log = { urls: [] as string[], bodies: [] as string[], headers: [] as Record<string, string>[] };
    const { storage, map } = memoryStorage();
    const ok = await sendWithRetry(payload, { fetchImpl: mockFetch('ok', log), storage });
    assert.equal(ok, true);
    assert.equal(log.urls.length, 1);
    assert.equal(log.urls[0], SHEETS_URL);
    assert.equal(log.headers[0]['Content-Type'], 'text/plain;charset=utf-8');
    assert.equal(JSON.parse(log.bodies[0]).attemptId, 'attempt-1');
    assert.equal(map.has(pendingKey('attempt-1')), false);
  }

  // قبول duplicate
  {
    const log = { urls: [] as string[], bodies: [] as string[], headers: [] as Record<string, string>[] };
    const { storage, map } = memoryStorage();
    const ok = await sendWithRetry(payload, { fetchImpl: mockFetch('duplicate', log), storage });
    assert.equal(ok, true);
    assert.equal(map.has(pendingKey('attempt-1')), false);
  }

  // ردّ HTML (ليس JSON مقبولاً) = فشل
  {
    const log = { urls: [] as string[], bodies: [] as string[], headers: [] as Record<string, string>[] };
    const { storage, map } = memoryStorage();
    const ok = await sendWithRetry(payload, { fetchImpl: mockFetch('html', log), storage });
    assert.equal(ok, false);
    assert.equal(map.has(pendingKey('attempt-1')), true);
  }

  // فشل تام: 3 محاولات بالجسم نفسه وفواصل 2000 ثم 5000 وحفظ معلّق
  {
    const log = { urls: [] as string[], bodies: [] as string[], headers: [] as Record<string, string>[] };
    const delays: number[] = [];
    const { storage, map } = memoryStorage();
    const ok = await sendWithRetry(payload, {
      fetchImpl: mockFetch('fail', log),
      storage,
      sleep: async (ms: number) => void delays.push(ms),
    });
    assert.equal(ok, false);
    assert.equal(log.urls.length, 3);
    assert.equal(new Set(log.bodies).size, 1);
    assert.deepEqual(delays, [2000, 5000]);
    const stored = map.get(pendingKey('attempt-1'));
    assert.ok(stored);
    assert.equal(JSON.parse(stored as string).attemptId, 'attempt-1');
    assert.equal(JSON.parse(stored as string).examId, EXAM_ID);
  }

  // إعادة إرسال المعلّق بنفس المعرّف، ولا يلمس معلّقات اختبار آخر
  {
    const log = { urls: [] as string[], bodies: [] as string[], headers: [] as Record<string, string>[] };
    const { storage, map } = memoryStorage();
    map.set(pendingKey('attempt-1'), JSON.stringify(payload));
    map.set('pending:grade-5-math-unit1:other', JSON.stringify({ attemptId: 'other' }));
    const sent = await retryPending({ fetchImpl: mockFetch('ok', log), storage });
    assert.equal(sent, 1);
    assert.equal(JSON.parse(log.bodies[0]).attemptId, 'attempt-1');
    assert.equal(map.has(pendingKey('attempt-1')), false);
    assert.equal(map.has('pending:grade-5-math-unit1:other'), true);
  }

  // إعادة الإرسال اليدوي بالزر بنفس attemptId
  {
    const log = { urls: [] as string[], bodies: [] as string[], headers: [] as Record<string, string>[] };
    const { storage, map } = memoryStorage();
    map.set(pendingKey('attempt-1'), JSON.stringify(payload));
    const ok = await resendPending('attempt-1', { fetchImpl: mockFetch('ok', log), storage });
    assert.equal(ok, true);
    assert.equal(JSON.parse(log.bodies[0]).attemptId, 'attempt-1');
    assert.equal(map.has(pendingKey('attempt-1')), false);
  }

  console.log('OK — Google Sheets contract verified with mock fetch only (no live request made).');
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
