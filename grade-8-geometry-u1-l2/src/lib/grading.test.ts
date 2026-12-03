import { describe, expect, it } from 'vitest';
import { examQuestions, TOTAL_MARKS } from '../data/exam';
import type { AnswerMap, AnswerValue, Part } from '../data/types';
import {
  describeAnswer,
  gradeExam,
  gradePart,
  modelAnswer,
  normalizeArabic,
  parseNumeric,
  summarize,
} from './grading';

function correctAnswer(part: Part): AnswerValue {
  switch (part.kind) {
    case 'mcq':
      return { kind: 'choice', value: part.correct };
    case 'multi':
      return { kind: 'multi', values: part.correct };
    case 'numeric':
      return {
        kind: 'numeric',
        values: Object.fromEntries(part.fields.map((f) => [f.id, String(f.answer)])),
      };
    case 'boolean':
      return {
        kind: 'boolean',
        value: part.correct ? 'true' : 'false',
        justification: part.model,
      };
    case 'matching':
      return { kind: 'matching', values: part.correct };
    case 'proof':
      return {
        kind: 'proof',
        values: Object.fromEntries(part.rows.map((r) => [r.id, r.correct])),
      };
    case 'text':
      return { kind: 'text', value: part.model };
    default:
      return { kind: 'text', value: '' };
  }
}

function perfectAnswers(): AnswerMap {
  const answers: AnswerMap = {};
  examQuestions.forEach((q) => {
    q.parts.forEach((p) => {
      answers[p.id] = correctAnswer(p);
    });
  });
  return answers;
}

describe('قراءة الأعداد من إدخال الطالب', () => {
  it('يقبل الفاصلة العشرية والأرقام العربية والكسور والوحدات', () => {
    expect(parseNumeric('7')).toBe(7);
    expect(parseNumeric('٧')).toBe(7);
    expect(parseNumeric('6.5')).toBe(6.5);
    expect(parseNumeric('6,5')).toBe(6.5);
    expect(parseNumeric('13/2')).toBe(6.5);
    expect(parseNumeric('١٣/٢')).toBe(6.5);
    expect(parseNumeric('7 سم')).toBe(7);
    expect(parseNumeric('40°')).toBe(40);
    expect(parseNumeric('')).toBeNull();
    expect(parseNumeric('abc')).toBeNull();
  });

  it('تطبيع العربية يوحّد الألف والتاء المربوطة والتشكيل', () => {
    expect(normalizeArabic('إثْبَاتٌ')).toBe('اثبات');
    expect(normalizeArabic('زاوية')).toBe('زاويه');
  });
});

describe('تصحيح الاختبار كاملاً', () => {
  it('الإجابات النموذجية تحقق العلامة الكاملة', () => {
    const scores = gradeExam(examQuestions, perfectAnswers());
    const summary = summarize(examQuestions, scores);
    expect(summary.total).toBe(TOTAL_MARKS);
    expect(summary.total).toBe(120);
    expect(summary.score).toBe(120);
    expect(summary.percent).toBe(100);
    expect(summary.wrongParts).toBe(0);
    expect(summary.unansweredParts).toBe(0);
    scores.forEach((q, qi) => {
      expect(q.earned).toBe(examQuestions[qi].marks);
    });
  });

  it('ورقة فارغة تحصل على صفر وكل الفروع غير مجابة', () => {
    const scores = gradeExam(examQuestions, {});
    const summary = summarize(examQuestions, scores);
    expect(summary.score).toBe(0);
    const totalParts = examQuestions.reduce((s, q) => s + q.parts.length, 0);
    expect(summary.unansweredParts).toBe(totalParts);
    expect(summary.correctParts).toBe(0);
  });

  it('كل سؤال يُحسب مستقلاً وجميع الفروع لها مضاعف صحيح', () => {
    const scores = gradeExam(examQuestions, perfectAnswers());
    scores.forEach((q, qi) => {
      expect(q.parts).toHaveLength(examQuestions[qi].parts.length);
      expect(q.earned).toBeGreaterThan(0);
    });
  });
});

describe('العلامات الجزئية', () => {
  it('الاختيار من متعدد لا يمنح علامة عند الخطأ', () => {
    const part = examQuestions[0].parts[0];
    if (part.kind !== 'mcq') throw new Error('expected mcq');
    const wrong = part.options.find((o) => o.id !== part.correct)?.id ?? '';
    const result = gradePart(part, { kind: 'choice', value: wrong });
    expect(result.earned).toBe(0);
    expect(result.answered).toBe(true);
  });

  it('الفرع العددي يمنح علامة كل حقل على حدة', () => {
    const part = examQuestions[0].parts[1];
    if (part.kind !== 'numeric') throw new Error('expected numeric');
    const result = gradePart(part, {
      kind: 'numeric',
      values: { mn: '7', mb: '6' },
    });
    expect(result.earned).toBe(2);
    expect(result.fields.filter((f) => f.earned > 0)).toHaveLength(1);
  });

  it('الفرع العددي يقبل القيم المكافئة والفاصلة العربية', () => {
    const part = examQuestions[0].parts[1];
    const result = gradePart(part, { kind: 'numeric', values: { mn: '٧', mb: '5.0' } });
    expect(result.earned).toBe(4);
  });

  it('الحكم الصحيح مع تعليل ناقص يمنح علامة الحكم فقط', () => {
    const part = examQuestions[0].parts[2];
    if (part.kind !== 'boolean') throw new Error('expected boolean');
    const result = gradePart(part, { kind: 'boolean', value: 'false', justification: '' });
    expect(result.earned).toBe(2);
  });

  it('التعليل العربي الصحيح يمنح علامة التعليل', () => {
    const part = examQuestions[0].parts[2];
    if (part.kind !== 'boolean') throw new Error('expected boolean');
    const result = gradePart(part, {
      kind: 'boolean',
      value: 'false',
      justification: 'لأن طول قطعة المنتصف يساوي نصف الضلع الثالث',
    });
    expect(result.earned).toBe(3);
  });

  it('المطابقة تمنح علامة لكل زوج صحيح', () => {
    const part = examQuestions[4].parts[0];
    if (part.kind !== 'matching') throw new Error('expected matching');
    const result = gradePart(part, {
      kind: 'matching',
      values: { 'l-a': 'r-a', 'l-b': 'r-c' },
    });
    expect(result.earned).toBe(1);
  });

  it('إكمال البرهان يمنح علامة لكل خطوة صحيحة', () => {
    const part = examQuestions[5].parts[2];
    if (part.kind !== 'proof') throw new Error('expected proof');
    const result = gradePart(part, { kind: 'proof', values: { r1: 'a', r2: 'b' } });
    expect(result.earned).toBe(1);
  });

  it('النص يقبل الإجابة المكافئة بلا حساسية للتشكيل', () => {
    const part = examQuestions[4].parts[2];
    if (part.kind !== 'text') throw new Error('expected text');
    const result = gradePart(part, {
      kind: 'text',
      value: 'الضلع [AC] مشترك بين المثلثين',
    });
    expect(result.earned).toBe(2);
  });
});

describe('العرض في صفحات النتائج', () => {
  it('يصف إجابة الطالب ويظهر الإجابة النموذجية لكل نوع فرع', () => {
    const answers = perfectAnswers();
    examQuestions.forEach((q) => {
      q.parts.forEach((p) => {
        expect(describeAnswer(p, answers[p.id])).not.toContain('undefined');
        expect(modelAnswer(p)).not.toContain('undefined');
        expect(modelAnswer(p).length).toBeGreaterThan(0);
      });
    });
  });
});
