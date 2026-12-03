/**
 * اختبارات الملخص المعياري: الدرجة من 100، النسبة، التقدير (عتبات
 * grade5-math-unit1 نفسها)، توزيع العلامات حسب الدروس، وكشف الأجزاء غير
 * المجابة لشاشة المراجعة (دون كشف أي إجابات).
 */
import { describe, expect, it } from 'vitest';
import { TOTAL_MARKS, examQuestions } from '../data/exam';
import { modelAnswer } from './grading';
import {
  answeredCount,
  buildScoreSummary,
  collectUnanswered,
  gradeLabel,
  lessonTotals,
  normalizeToHundred,
  partStatus,
  STATUS_AR,
} from './scoring';
import { gradeExam } from './grading';
import { perfectAnswers } from './test-helpers';

describe('عتبات التقدير (مطابقة لـ grade5-math-unit1)', () => {
  it('الحدود 95/85/75/65/50 بالضبط', () => {
    expect(gradeLabel(100)).toBe('ممتاز');
    expect(gradeLabel(95)).toBe('ممتاز');
    expect(gradeLabel(94.9)).toBe('جيد جداً');
    expect(gradeLabel(85)).toBe('جيد جداً');
    expect(gradeLabel(84.9)).toBe('جيد');
    expect(gradeLabel(75)).toBe('جيد');
    expect(gradeLabel(74.9)).toBe('مقبول');
    expect(gradeLabel(65)).toBe('مقبول');
    expect(gradeLabel(64.9)).toBe('ضعيف');
    expect(gradeLabel(50)).toBe('ضعيف');
    expect(gradeLabel(49.9)).toBe('يحتاج إلى دعم');
    expect(gradeLabel(0)).toBe('يحتاج إلى دعم');
  });
});

describe('التحويل إلى 100', () => {
  it('يحوّل العلامة الخام (من 120) إلى 100 بنقطة عشرية واحدة', () => {
    expect(normalizeToHundred(120, 120)).toBe(100);
    expect(normalizeToHundred(90, 120)).toBe(75);
    expect(normalizeToHundred(0, 120)).toBe(0);
    expect(normalizeToHundred(5, 120)).toBe(4.2); // 4.1666…
    expect(normalizeToHundred(0, 0)).toBe(0); // بلا قسمة على صفر
  });
});

describe('buildScoreSummary', () => {
  it('إجابات كاملة: 120/120 و100% وممتاز وكل الفروع صحيحة', () => {
    const sum = buildScoreSummary(examQuestions, perfectAnswers());
    expect(sum.score).toBe(120);
    expect(sum.total).toBe(TOTAL_MARKS);
    expect(sum.score100).toBe(100);
    expect(sum.percent).toBe(100);
    expect(sum.grade).toBe('ممتاز');
    expect(sum.fullQuestions).toBe(12);
    expect(sum.partialQuestions).toBe(0);
    expect(sum.wrongQuestions).toBe(0);
    expect(sum.correctParts).toBe(44);
    expect(sum.partialParts).toBe(0);
    expect(sum.wrongParts).toBe(0);
    expect(sum.unansweredParts).toBe(0);
  });

  it('إجابات فارغة: صفر بصدق — 44 فرعاً غير مجاب و12 سؤالاً خاطئاً', () => {
    const sum = buildScoreSummary(examQuestions, {});
    expect(sum.score).toBe(0);
    expect(sum.score100).toBe(0);
    expect(sum.percent).toBe(0);
    expect(sum.grade).toBe('يحتاج إلى دعم');
    expect(sum.wrongQuestions).toBe(12);
    expect(sum.correctParts).toBe(0);
    expect(sum.unansweredParts).toBe(44);
    expect(sum.partialParts).toBe(0);
    expect(sum.wrongParts).toBe(0);
  });

  it('إجابة واحدة خاطئة: تُحسب في wrongParts لا في correctParts', () => {
    const answers = perfectAnswers();
    answers['q1-a'] = { kind: 'choice', value: 'd' };
    const sum = buildScoreSummary(examQuestions, answers);
    expect(sum.score).toBe(117);
    expect(sum.correctParts).toBe(43);
    expect(sum.wrongParts).toBe(1);
    expect(sum.partialParts).toBe(0);
    expect(sum.score100).toBe(97.5);
  });
});

describe('توزيع العلامات حسب الدروس', () => {
  it('مجموع awarded = العلامة ومجموع max = 120 مع إجابات كاملة', () => {
    const scores = gradeExam(examQuestions, perfectAnswers());
    const totals = lessonTotals(examQuestions, scores);
    expect(totals.reduce((s, l) => s + l.awarded, 0)).toBe(120);
    expect(totals.reduce((s, l) => s + l.max, 0)).toBe(TOTAL_MARKS);
    expect(totals).toHaveLength(11);
  });

  it('السؤالان 6 و 8 (نفس الدرس) يُجمّعان في مدخل واحد بـ 20 علامة', () => {
    const scores = gradeExam(examQuestions, {});
    const shared = lessonTotals(examQuestions, scores).find((l) =>
      l.title.includes('موازٍ لضلع من منتصف ضلع آخر'),
    );
    expect(shared).toBeDefined();
    expect(shared?.max).toBe(20);
    expect(shared?.awarded).toBe(0);
  });

  it('العناوين فريدة وكل وحدة معروفة', () => {
    const totals = lessonTotals(examQuestions, gradeExam(examQuestions, {}));
    const titles = totals.map((l) => l.title);
    expect(new Set(titles).size).toBe(titles.length);
    totals.forEach((l) => {
      expect(l.unit.length).toBeGreaterThan(3);
      expect(l.max).toBeGreaterThan(0);
    });
  });
});

describe('partStatus', () => {
  it('الحالات الأربع بالعربية', () => {
    expect(partStatus({ earned: 3, possible: 3, answered: true })).toBe('correct');
    expect(partStatus({ earned: 1.5, possible: 3, answered: true })).toBe('partial');
    expect(partStatus({ earned: 0, possible: 3, answered: true })).toBe('wrong');
    expect(partStatus({ earned: 0, possible: 3, answered: false })).toBe('unanswered');
    expect(STATUS_AR.correct).toBe('صحيح');
    expect(STATUS_AR.partial).toBe('جزئي');
    expect(STATUS_AR.wrong).toBe('خطأ');
    expect(STATUS_AR.unanswered).toBe('لم تُجب');
  });
});

describe('collectUnanswered — بيانات شاشة المراجعة قبل التسليم', () => {
  it('إجابات فارغة: كل الـ44 فرعاً تظهر بأرقامها دون أي إجابات', () => {
    const refs = collectUnanswered(examQuestions, {});
    expect(refs).toHaveLength(44);
    expect(refs[0]).toEqual({
      questionNumber: 1,
      partNumber: 1,
      label: 'ما العلاقة الصحيحة بين القطعة MN والضلع BC؟',
    });
    refs.forEach((ref) => {
      expect(ref.questionNumber).toBeGreaterThanOrEqual(1);
      expect(ref.questionNumber).toBeLessThanOrEqual(12);
      expect(ref.partNumber).toBeGreaterThanOrEqual(1);
      expect(ref.label.length).toBeGreaterThan(0);
      expect(ref.label).not.toContain('$');
    });
    // لا كشف: لا نص أي إجابة نموذجية يظهر في قائمة الناقص
    const joined = refs.map((r) => r.label).join(' ');
    examQuestions.forEach((q) =>
      q.parts.forEach((part) => {
        const model = modelAnswer(part);
        if (model.length > 12) expect(joined).not.toContain(model);
      }),
    );
  });

  it('الإجابة عن فرع واحد تنقص القائمة واحداً', () => {
    const answers = { 'q1-a': { kind: 'choice' as const, value: 'a' } };
    const refs = collectUnanswered(examQuestions, answers);
    expect(refs).toHaveLength(43);
    expect(refs.some((r) => r.questionNumber === 1 && r.partNumber === 1)).toBe(false);
  });

  it('الإجابات الكاملة: قائمة فارغة', () => {
    expect(collectUnanswered(examQuestions, perfectAnswers())).toHaveLength(0);
  });
});

describe('answeredCount', () => {
  it('عدّ المجاب من الكلي', () => {
    expect(answeredCount(examQuestions, {})).toEqual({ answered: 0, total: 44 });
    expect(answeredCount(examQuestions, perfectAnswers())).toEqual({ answered: 44, total: 44 });
  });
});