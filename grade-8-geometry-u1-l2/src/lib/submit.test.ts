/**
 * عقد إرسال Google Sheets — مطابق لحرفيًا عقد grade5-math-unit1 المعتمد:
 * بنية الحمولة، text/plain;charset=utf-8، 3 محاولات بتأخير 2s ثم 5s،
 * مهلة 30 ثانية، حفظ المعلّق وإعادة إرساله، وزر إعادة إرسال مستقل بنفس attemptId.
 *
 * كل الاستدعاءات هنا بـ Mock Fetch المحقون — لا يُرسل أي اتصال حقيقي.
 */
import { describe, expect, it } from 'vitest';
import { EXAM_ID, EXAM_INDEX_TITLE, SHEETS_TOKEN, SHEETS_URL } from '../config';
import { examQuestions, TOTAL_MARKS } from '../data/exam';
import { buildReport } from './report';
import {
  ATTEMPT_TIMEOUT_MS,
  MAX_ATTEMPTS,
  PENDING_PREFIX,
  RETRY_DELAYS_MS,
  buildPayload,
  pendingKey,
  retryPending,
  sendWithRetry,
  type SubmissionPayload,
} from './submit';
import { makeAttempt, makeMockFetch, MemoryStorage, okReply, perfectAnswers, recordingSleep } from './test-helpers';

const CONTRACT_KEYS = [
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
];

const noSleep = async () => {};

describe('ثوابت العقد', () => {
  it('3 محاولات بفاصلين 2 ثانية ثم 5 ثوانٍ، ومهلة 30 ثانية لكل محاولة', () => {
    expect(MAX_ATTEMPTS).toBe(3);
    expect(RETRY_DELAYS_MS).toEqual([2000, 5000]);
    expect(ATTEMPT_TIMEOUT_MS).toBe(30000);
  });

  it('مفاتيح المعلّق ببادئة مستقلة لهذا الاختبار', () => {
    expect(PENDING_PREFIX).toBe(`pending:${EXAM_ID}:`);
    expect(pendingKey('abc')).toBe(`pending:${EXAM_ID}:abc`);
  });
});

describe('buildPayload — بنية الحمولة', () => {
  const attempt = makeAttempt(perfectAnswers(), 'سومر شاهين');
  const payload = buildPayload(attempt, examQuestions);

  it('مفاتيح الحمولة topLevel مطابقة للعقد حرفيًا', () => {
    expect(Object.keys(payload).sort()).toEqual([...CONTRACT_KEYS].sort());
    expect(Object.keys(payload.summary).sort()).toEqual(
      [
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
      ].sort(),
    );
  });

  it('الثوابت: token/examId/examTitle/attemptId والتواريخ ISO', () => {
    expect(payload.token).toBe(SHEETS_TOKEN);
    expect(payload.examId).toBe(EXAM_ID);
    expect(payload.examId).toBe('grade-8-geometry-u1-l2');
    expect(payload.examTitle).toBe(EXAM_INDEX_TITLE);
    expect(payload.examTitle).toBe('Grade 8 Geometry U1 & L2');
    expect(payload.attemptId).toBe(attempt.id);
    expect(payload.studentName).toBe('سومر شاهين');
    expect(payload.startAt).toBe('2026-12-03T08:00:00.000Z');
    expect(payload.submitAt).toBe('2026-12-03T08:30:00.000Z');
    expect(payload.elapsedSec).toBe(1800);
  });

  it('محاولة كاملة: الدرجة 120/120، النسبة 100، التقدير ممتاز، وكل الفروع صحيحة', () => {
    expect(payload.summary.total).toBe(TOTAL_MARKS);
    expect(payload.summary.max).toBe(TOTAL_MARKS);
    expect(payload.summary.percentage).toBe(100);
    expect(payload.summary.gradeLabel).toBe('ممتاز');
    expect(payload.summary.fullQuestions).toBe(12);
    expect(payload.summary.partialQuestions).toBe(0);
    expect(payload.summary.wrongQuestions).toBe(0);
    expect(payload.summary.correctSubparts).toBe(44);
    expect(payload.summary.partialSubparts).toBe(0);
    expect(payload.summary.wrongSubparts).toBe(0);
    expect(payload.summary.unansweredSubparts).toBe(0);
  });

  it('محاولة فارغة: صفر بصدق — النسبة 0 والتقدير الأدنى وكل الفروع غير مجابة', () => {
    const empty = buildPayload(makeAttempt({}, 'طالب'), examQuestions);
    expect(empty.summary.total).toBe(0);
    expect(empty.summary.percentage).toBe(0);
    expect(empty.summary.gradeLabel).toBe('يحتاج إلى دعم');
    expect(empty.summary.fullQuestions).toBe(0);
    expect(empty.summary.unansweredSubparts).toBe(44);
  });

  it('details: مدخل واحد لكل فرع (44) بلا LaTeX خام وحالات عربية', () => {
    const payload2 = buildPayload(makeAttempt({}, 'طالب'), examQuestions);
    expect(payload2.details).toHaveLength(44);
    const statuses = new Set(['صحيح', 'جزئي', 'خطأ', 'لم تُجب']);
    payload2.details.forEach((d) => {
      expect(d.q).toBeGreaterThanOrEqual(1);
      expect(d.q).toBeLessThanOrEqual(12);
      expect(d.qTitle.length).toBeGreaterThan(0);
      expect(d.lessons).toContain('—');
      expect(d.label.length).toBeGreaterThan(0);
      expect(statuses.has(d.status)).toBe(true);
      expect(d.awarded).toBeLessThanOrEqual(d.marks);
      expect(d.studentAnswer).toBe('لم تُجب');
      expect(d.correctAnswer.length).toBeGreaterThan(0);
      for (const text of [d.qTitle, d.label, d.studentAnswer, d.correctAnswer]) {
        expect(text).not.toContain('$');
        expect(text).not.toContain('\\frac');
        expect(text).not.toContain('undefined');
        expect(text).not.toContain('NaN');
      }
    });
    // أسئلة الاختبار الـ12 كلها ممثلة في التفاصيل وبترتيبها
    expect(payload2.details.map((d) => d.q)).toEqual(
      examQuestions.flatMap((q) => q.parts.map(() => q.order)),
    );
  });

  it('details لحالة جزئية: الإجابة الصحيحة والنص الصرف لطالب أجاب إجابة جزئية', () => {
    const answers = perfectAnswers();
    // أفسد إجابة الفرع الأول (mcq) فقط
    answers['q1-a'] = { kind: 'choice', value: 'd' };
    const payload2 = buildPayload(makeAttempt(answers, 'طالب'), examQuestions);
    const first = payload2.details[0];
    expect(first.status).toBe('خطأ');
    expect(first.awarded).toBe(0);
    expect(first.marks).toBe(3);
    expect(first.studentAnswer).not.toBe('لم تُجب');
    expect(first.studentAnswer).not.toContain('$');
    expect(payload2.summary.wrongSubparts).toBe(1);
    expect(payload2.summary.correctSubparts).toBe(43);
  });

  it('lessons: توزيع العلامات حسب الدروس — مجموع awarded = الدرجة ومجموع max = 120', () => {
    const answers = perfectAnswers();
    answers['q1-a'] = { kind: 'choice', value: 'd' }; // خصم 3 من درس q1
    const payload2 = buildPayload(makeAttempt(answers, 'طالب'), examQuestions);
    const awardedSum = payload2.lessons.reduce((s, l) => s + l.awarded, 0);
    const maxSum = payload2.lessons.reduce((s, l) => s + l.max, 0);
    expect(maxSum).toBe(TOTAL_MARKS);
    expect(awardedSum).toBe(payload2.summary.total);
    expect(payload2.lessons.length).toBe(11); // 11 مرجع درس فريد (ق6+ق8 دروس واحد)
    payload2.lessons.forEach((l) => {
      expect(l.title.length).toBeGreaterThan(3);
      expect(l.awarded).toBeGreaterThanOrEqual(0);
      expect(l.max).toBeGreaterThan(0);
    });
    // الدرس المشترك بين السؤالين 6 و 8 مجموعهما 20 لم يتأثر بخطأ السؤال 1
    const shared = payload2.lessons.find((l) => l.title.includes('موازٍ لضلع من منتصف ضلع آخر'));
    expect(shared?.max).toBe(20);
    expect(shared?.awarded).toBe(20);
    // درس السؤال 1 فقد 3 علامات (q1-a = 3 علامات)
    const q1lesson = payload2.lessons.find((l) => l.title.includes('منتصفا ضلعين في المثلث'));
    expect(q1lesson?.max).toBe(10);
    expect(q1lesson?.awarded).toBe(7);
  });

  it('reportText هو نص التقرير نفسه (حتمي) أو النص المُمرر صراحة', () => {
    const attempt2 = makeAttempt({}, 'طالب');
    const auto = buildPayload(attempt2, examQuestions);
    expect(auto.reportText).toBe(buildReport(attempt2, examQuestions));
    const explicit = buildPayload(attempt2, examQuestions, 'نص مخصص');
    expect(explicit.reportText).toBe('نص مخصص');
  });

  it('الحمولة حتمية: بنؤها مرتين بنفس المحاولة متطابق (لإعادة الإرسال الآمنة)', () => {
    const attempt2 = makeAttempt(perfectAnswers(), 'سومر');
    const a = buildPayload(attempt2, examQuestions);
    const b = buildPayload(attempt2, examQuestions);
    expect(JSON.stringify(a)).toBe(JSON.stringify(b));
  });
});

describe('sendWithRetry — الإرسال والمهل والتخزين', () => {
  const attempt = makeAttempt(perfectAnswers(), 'سومر شاهين');
  const payload = buildPayload(attempt, examQuestions);

  it('يُرسل POST إلى عنوان Apps Script بنوع text/plain;charset=utf-8 وbody نصي JSON', async () => {
    const { fn, calls } = makeMockFetch(() => okReply);
    const storage = new MemoryStorage();
    const ok = await sendWithRetry(payload, { fetchImpl: fn, storage, sleep: noSleep });
    expect(ok).toBe(true);
    expect(calls).toHaveLength(1);
    expect(calls[0].url).toBe(SHEETS_URL);
    expect(calls[0].init.method).toBe('POST');
    expect((calls[0].init.headers as Record<string, string>)['Content-Type']).toBe('text/plain;charset=utf-8');
    expect(typeof calls[0].init.body).toBe('string');
    expect(JSON.parse(calls[0].init.body as string)).toEqual(payload);
    // النجاح يمسح أي معلّق سابق بنفس المفتاح
    expect(storage.has(pendingKey(attempt.id))).toBe(false);
  });

  it('ردّ duplicate:true يعتبر نجاحًا (الخادم يتجاهل التكرار)', async () => {
    const { fn } = makeMockFetch(() => ({ text: async () => JSON.stringify({ duplicate: true }) }));
    const storage = new MemoryStorage();
    const ok = await sendWithRetry(payload, { fetchImpl: fn, storage, sleep: noSleep });
    expect(ok).toBe(true);
  });

  it('فشل كامل: 3 محاولات بتأخير [2000, 5000] ثم حفظ المعلّق تحت مفتاح هذا الاختبار', async () => {
    const { fn, calls } = makeMockFetch(() => ({ text: async () => '<html>500</html>' }));
    const storage = new MemoryStorage();
    const sleep = recordingSleep();
    const ok = await sendWithRetry(payload, { fetchImpl: fn, storage, sleep: sleep.fn });
    expect(ok).toBe(false);
    expect(calls).toHaveLength(3);
    expect(sleep.delays).toEqual([2000, 5000]);
    expect(storage.keys()).toEqual([pendingKey(attempt.id)]);
    const saved = JSON.parse(storage.getItem(pendingKey(attempt.id)) as string) as SubmissionPayload;
    expect(saved.attemptId).toBe(attempt.id);
    expect(saved.examId).toBe(EXAM_ID);
  });

  it('النجاح في المحاولة الثانية: استدعاءان فقط وتأخير واحد 2000', async () => {
    const { fn, calls } = makeMockFetch((i) =>
      i === 0 ? { text: async () => JSON.stringify({ ok: false }) } : okReply,
    );
    const storage = new MemoryStorage();
    const sleep = recordingSleep();
    const ok = await sendWithRetry(payload, { fetchImpl: fn, storage, sleep: sleep.fn });
    expect(ok).toBe(true);
    expect(calls).toHaveLength(2);
    expect(sleep.delays).toEqual([2000]);
    expect(storage.keys()).toHaveLength(0);
  });

  it('مهلة المحاولة (timeoutMs محقون) تفشل دون تعليق — و3 محاولات كاملة', async () => {
    const { fn, calls } = makeMockFetch(() => new Promise<Pick<Response, 'text'>>(() => {}));
    const storage = new MemoryStorage();
    const sleep = recordingSleep();
    const ok = await sendWithRetry(payload, { fetchImpl: fn, storage, sleep: sleep.fn, timeoutMs: 10 });
    expect(ok).toBe(false);
    expect(calls).toHaveLength(3);
    expect(sleep.delays).toEqual([2000, 5000]);
  });

  it('لا يمسّ مفاتيح الاختبارات الأخرى في التخزين', async () => {
    const storage = new MemoryStorage();
    storage.setItem('grade5-math-unit1:attempt-v1', '{"keep":true}');
    storage.setItem('pending:grade5-math-unit1:old-attempt', '{"stale":1}');
    const { fn } = makeMockFetch(() => ({ text: async () => 'nope' }));
    const sleep = recordingSleep();
    await sendWithRetry(payload, { fetchImpl: fn, storage, sleep: sleep.fn });
    expect(storage.getItem('grade5-math-unit1:attempt-v1')).toBe('{"keep":true}');
    expect(storage.getItem('pending:grade5-math-unit1:old-attempt')).toBe('{"stale":1}');
    expect(storage.keys().filter((k) => k.startsWith(PENDING_PREFIX))).toEqual([pendingKey(attempt.id)]);
  });

  it('يعمل بلا تخزين (storage=null) دون رمي أخطاء', async () => {
    const { fn } = makeMockFetch(() => ({ text: async () => 'nope' }));
    const sleep = recordingSleep();
    const ok = await sendWithRetry(payload, { fetchImpl: fn, storage: null, sleep: sleep.fn });
    expect(ok).toBe(false);
  });
});

describe('retryPending — إعادة الإرسال الصامتة عند التحميل', () => {
  const attempt = makeAttempt(perfectAnswers(), 'سومر شاهين');
  const payload = buildPayload(attempt, examQuestions);

  it('يعيد إرسال المعلّق بنجاح ويمسحه — ويستبدل التوكن بتاريخ الإعدادات الحالية', async () => {
    const storage = new MemoryStorage();
    const stale = { ...payload, token: 'OLD-TOKEN' };
    storage.setItem(pendingKey(attempt.id), JSON.stringify(stale));
    storage.setItem('grade5-math-unit1:attempt-v1', '{"keep":true}');
    const { fn, calls } = makeMockFetch(() => okReply);
    const sent = await retryPending({ fetchImpl: fn, storage, sleep: noSleep });
    expect(sent).toBe(1);
    expect(calls).toHaveLength(1);
    expect(JSON.parse(calls[0].init.body as string).token).toBe(SHEETS_TOKEN);
    expect(storage.has(pendingKey(attempt.id))).toBe(false);
    expect(storage.getItem('grade5-math-unit1:attempt-v1')).toBe('{"keep":true}');
  });

  it('فشل إعادة الإرسال يترك المعلّق مكانه للمحاولة القادمة', async () => {
    const storage = new MemoryStorage();
    storage.setItem(pendingKey(attempt.id), JSON.stringify(payload));
    const { fn } = makeMockFetch(() => ({ text: async () => 'err' }));
    const sleep = recordingSleep();
    const sent = await retryPending({ fetchImpl: fn, storage, sleep: sleep.fn });
    expect(sent).toBe(0);
    expect(storage.has(pendingKey(attempt.id))).toBe(true);
  });

  it('الاستدعاءان المتزامنان يعيدان نفس الجولة (لا إرسال مزدوج)', async () => {
    const storage = new MemoryStorage();
    storage.setItem(pendingKey(attempt.id), JSON.stringify(payload));
    const { fn, calls } = makeMockFetch(() => okReply);
    const p1 = retryPending({ fetchImpl: fn, storage, sleep: noSleep });
    const p2 = retryPending({ fetchImpl: fn, storage, sleep: noSleep });
    expect(p1).toBe(p2);
    expect(await p1).toBe(1);
    expect(calls).toHaveLength(1);
  });

  it('بلا تخزين أو بلا معلّقات: يعيد 0 بلا أخطاء', async () => {
    expect(await retryPending({ storage: null, sleep: noSleep })).toBe(0);
    const empty = new MemoryStorage();
    expect(await retryPending({ fetchImpl: makeMockFetch(() => okReply).fn, storage: empty, sleep: noSleep })).toBe(0);
  });
});