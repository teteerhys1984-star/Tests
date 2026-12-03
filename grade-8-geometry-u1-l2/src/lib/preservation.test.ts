/**
 * حفظ هوية المصدر: بنية الأسئلة والخيارات والإجابات الصحيحة والشروحات
 * والترتيب والعلامات والرسومات — كما هي في 8th-Geo-U1-U2 دون المساس بها.
 * (المقارنة النصية العميقة مع شجرة المصدر تُنفَّذ عند التحقق وتُوثَّق في VERIFICATION.md)
 * إضافة إلى: لا حقول hint ولا أي تلميح أثناء الحل في البيانات أو نصوصها.
 */
import { describe, expect, it } from 'vitest';
import { EXAM_TITLE, examQuestions, TEACHER_PASSWORD, TOTAL_MARKS } from '../data/exam';
import { FIGURE_IDS } from '../geometry/figures';

const KIND_COUNTS: Record<string, number> = {
  mcq: 16,
  numeric: 14,
  boolean: 6,
  proof: 5,
  matching: 2,
  text: 1,
};

describe('حفظ بنية الاختبار كما في المصدر', () => {
  it('12 سؤالاً، كل سؤال 10 علامات، والمجموع 120، والترتيب 1..12', () => {
    expect(examQuestions).toHaveLength(12);
    expect(TOTAL_MARKS).toBe(120);
    expect(examQuestions.map((q) => q.order)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
    examQuestions.forEach((q) => {
      expect(q.marks).toBe(10);
      expect(q.parts.reduce((s, p) => s + p.marks, 0)).toBeCloseTo(10, 9);
    });
  });

  it('44 فرعاً بتوزيع الأنواع نفسه في المصدر', () => {
    const counts: Record<string, number> = {};
    examQuestions.forEach((q) =>
      q.parts.forEach((p) => {
        counts[p.kind] = (counts[p.kind] ?? 0) + 1;
      }),
    );
    expect(counts).toEqual(KIND_COUNTS);
    const total = Object.values(counts).reduce((s, n) => s + n, 0);
    expect(total).toBe(44);
  });

  it('كل فرع له معرف فريد ونص واضح', () => {
    const ids = new Set<string>();
    examQuestions.forEach((q) =>
      q.parts.forEach((p) => {
        expect(ids.has(p.id)).toBe(false);
        ids.add(p.id);
        expect(p.prompt.length).toBeGreaterThan(3);
        expect(p.marks).toBeGreaterThan(0);
      }),
    );
    expect(ids.size).toBe(44);
  });

  it('كل فرع يحمل إجابته الصحيحة داخل بياناته', () => {
    examQuestions.forEach((q) =>
      q.parts.forEach((p) => {
        switch (p.kind) {
          case 'mcq': {
            expect(p.options.length).toBeGreaterThanOrEqual(2);
            expect(p.options.some((o) => o.id === p.correct)).toBe(true);
            break;
          }
          case 'multi': {
            expect(p.correct.length).toBeGreaterThanOrEqual(1);
            p.correct.forEach((id) => expect(p.options.some((o) => o.id === id)).toBe(true));
            break;
          }
          case 'numeric': {
            expect(p.fields.length).toBeGreaterThanOrEqual(1);
            p.fields.forEach((f) => {
              expect(Number.isFinite(f.answer)).toBe(true);
              expect(f.marks).toBeGreaterThan(0);
              expect(f.label.length).toBeGreaterThan(0);
            });
            break;
          }
          case 'boolean': {
            expect(typeof p.correct).toBe('boolean');
            expect(p.choiceMarks + p.justificationMarks).toBe(p.marks);
            expect(p.model.length).toBeGreaterThan(5);
            break;
          }
          case 'matching': {
            p.left.forEach((l) => {
              expect(p.right.some((r) => r.id === p.correct[l.id])).toBe(true);
            });
            expect(Object.keys(p.correct).length).toBe(p.left.length);
            break;
          }
          case 'proof': {
            expect(p.rows.length).toBeGreaterThanOrEqual(1);
            p.rows.forEach((r) => {
              expect(r.options.some((o) => o.id === r.correct)).toBe(true);
              expect(r.prefix.length).toBeGreaterThan(3);
            });
            break;
          }
          case 'text': {
            expect(p.keywords.length).toBeGreaterThanOrEqual(1);
            expect(p.model.length).toBeGreaterThan(5);
            break;
          }
        }
      }),
    );
  });

  it('كل سؤال يحمل حلاً كاملاً وشروحات (steps/theory/keyPoints/marking/errors)', () => {
    examQuestions.forEach((q) => {
      expect(q.solution.steps.length).toBeGreaterThanOrEqual(1);
      expect(q.solution.theory.length).toBeGreaterThan(5);
      expect(q.solution.marking.length).toBeGreaterThanOrEqual(1);
      q.solution.steps.forEach((s) => expect(s.length).toBeGreaterThan(3));
    });
  });

  it('معرفات الرسومات الموجودة في الأسئلة كلها معرّفة في معرض الرسومات', () => {
    examQuestions.forEach((q) => {
      (q.figures ?? []).forEach((id) => {
        expect([...FIGURE_IDS]).toContain(id);
      });
    });
  });

  it('مرجع المنهاج كامل لكل سؤال (وحدة/درس/صفحات/مهارة)', () => {
    examQuestions.forEach((q) => {
      expect(q.syllabus.unit.length).toBeGreaterThan(5);
      expect(q.syllabus.lesson.length).toBeGreaterThan(5);
      expect(q.syllabus.pages.length).toBeGreaterThan(1);
      expect(q.syllabus.skill.length).toBeGreaterThan(5);
    });
  });

  it('هوية المصدر: العنوان وكلمة مرور المعلم كما هي', () => {
    expect(EXAM_TITLE).toBe('اختبار الهندسة – الصف الثامن');
    expect(TEACHER_PASSWORD).toBe('somer173');
  });
});

describe('لا تلميحات (Hints) أثناء الحل', () => {
  it('لا أي حقل hint أو كلمة تلميح في بيانات الأسئلة وبنكها', () => {
    const blob = JSON.stringify(examQuestions).toLowerCase();
    expect(blob).not.toContain('hint');
    expect(JSON.stringify(examQuestions)).not.toContain('تلميح');
    expect(JSON.stringify(examQuestions)).not.toContain('إيماءة');
  });

  it('لا مفاتيح hint في أي كائن داخل بنك الأسئلة (فحص معمّق)', () => {
    const seen = new Set<string>();
    const walk = (value: unknown): void => {
      if (Array.isArray(value)) {
        value.forEach(walk);
        return;
      }
      if (value && typeof value === 'object') {
        Object.entries(value as Record<string, unknown>).forEach(([k, v]) => {
          seen.add(k.toLowerCase());
          walk(v);
        });
      }
    };
    walk(examQuestions);
    [...seen].forEach((key) => {
      expect(key).not.toContain('hint');
    });
  });
});