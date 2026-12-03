import { describe, expect, it } from 'vitest';
import { examQuestions, TEACHER_PASSWORD, TOTAL_MARKS } from './exam';
import { FIGURE_IDS } from '../geometry/figures';

const allText = (): string =>
  examQuestions
    .map((q) => [
      q.title,
      q.prompt,
      ...q.parts.flatMap((p) => [
        p.prompt,
        ...(p.kind === 'mcq' || p.kind === 'multi' ? p.options.map((o) => o.text) : []),
        ...(p.kind === 'proof' ? p.rows.flatMap((r) => [r.prefix, ...r.options.map((o) => o.text)]) : []),
        ...(p.kind === 'text' || p.kind === 'boolean' ? [p.model] : []),
      ]),
      ...q.solution.steps,
      q.solution.theory,
      ...q.solution.errors,
    ])
    .join(' ');

describe('بنية الاختبار', () => {
  it('اثنا عشر سؤالاً رئيسياً بالضبط', () => {
    expect(examQuestions).toHaveLength(12);
  });

  it('علامة كل سؤال عشر علامات والمجموع 120', () => {
    examQuestions.forEach((q) => {
      expect(q.marks).toBe(10);
      const sum = q.parts.reduce((s, p) => s + p.marks, 0);
      expect(sum).toBeCloseTo(10, 9);
    });
    expect(TOTAL_MARKS).toBe(120);
  });

  it('كل سؤال له 2 إلى 4 فروع بعلامات موجبة ومعرفات فريدة', () => {
    const ids = new Set<string>();
    examQuestions.forEach((q) => {
      expect(q.parts.length).toBeGreaterThanOrEqual(2);
      expect(q.parts.length).toBeLessThanOrEqual(4);
      q.parts.forEach((p) => {
        expect(p.marks).toBeGreaterThan(0);
        expect(ids.has(p.id)).toBe(false);
        ids.add(p.id);
      });
    });
  });

  it('ترتيب العرض متسلسل ومخالف لترتيب دروس الكتاب', () => {
    expect(examQuestions.map((q) => q.order)).toEqual([
      1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12,
    ]);
    expect(examQuestions[0].syllabus.unit).toContain('الوحدة الثانية');
    expect(examQuestions[2].syllabus.lesson).toContain('مستقيمات متوازية وقاطعان');
  });

  it('كل سؤال يحمل مرجع منهاج كاملاً', () => {
    examQuestions.forEach((q) => {
      expect(q.syllabus.unit.length).toBeGreaterThan(5);
      expect(q.syllabus.lesson.length).toBeGreaterThan(5);
      expect(q.syllabus.pages).toMatch(/[0-9٠-٩]/);
      expect(q.syllabus.skill.length).toBeGreaterThan(10);
    });
  });
});

describe('تغطية المنهاج', () => {
  const lessons = examQuestions.map((q) => q.syllabus.lesson).join(' | ');

  it('يغطي دروس الوحدة الأولى الأربعة', () => {
    expect(lessons).toContain('الانسحاب وخصائصه');
    expect(lessons).toContain('صورة نقطة ومتوازي الأضلاع');
    expect(lessons).toContain('صورة شكل بالانسحاب');
    expect(lessons).toContain('تطابق المثلثات');
  });

  it('يغطي الدروس الثلاثة الأولى من الوحدة الثانية فقط', () => {
    expect(lessons).toContain('منتصفا ضلعين');
    expect(lessons).toContain('موازٍ لضلع');
    expect(lessons).toContain('مستقيمات متوازية وقاطعان');
  });

  it('لا يتضمن أسئلة من الدرس الرابع في الوحدة الثانية', () => {
    examQuestions.forEach((q) => {
      const text = `${q.syllabus.lesson} ${q.prompt}`;
      expect(text).not.toContain('تساوي ثلاث نسب');
      expect(text).not.toContain('الدرس الرابع: منصفات');
    });
  });

  it('كل درس من الدروس السبعة يظهر في سؤال واحد على الأقل', () => {
    const targets = [
      'الانسحاب وخصائصه',
      'صورة نقطة ومتوازي الأضلاع',
      'صورة شكل بالانسحاب',
      'تطابق المثلثات',
      'منتصفا ضلعين',
      'موازٍ لضلع',
      'مستقيمات متوازية وقاطعان',
    ];
    targets.forEach((target) => {
      expect(lessons).toContain(target);
    });
  });
});

describe('المستوى الرياضي والرموز', () => {
  it('لا توجد أسئلة متجهات أو عمليات عليها', () => {
    const text = allText();
    expect(text).not.toContain('متجه');
    expect(text).not.toContain('المتجهات');
    expect(text).not.toContain('مركبات');
    expect(text).not.toContain('\\vec');
    expect(text).not.toContain('\\overrightarrow');
  });

  it('لا تُقدَّم العلاقة الخاطئة (MN) ∥ (AB) على أنها صحيحة', () => {
    expect(TEACHER_PASSWORD).toBe('somer173');
    examQuestions.forEach((q) => {
      q.parts.forEach((p) => {
        if (p.kind === 'mcq') {
          const correct = p.options.find((o) => o.id === p.correct)?.text ?? '';
          expect(correct).not.toMatch(/parallel\s*\(AB\)/);
          expect(correct).not.toMatch(/∥\s*\(AB\)/);
        }
        if (p.kind === 'proof') {
          p.rows.forEach((row) => {
            const correct = row.options.find((o) => o.id === row.correct)?.text ?? '';
            expect(correct).not.toMatch(/parallel\s*\(AB\)/);
          });
        }
      });
    });
  });

  it('لا توجد علامات دولار منفردة أو أوامر LaTeX ناقصة', () => {
    examQuestions.forEach((q) => {
      const strings = [q.prompt, ...q.parts.map((p) => p.prompt), ...q.solution.steps];
      strings.forEach((s) => {
        const dollars = (s.match(/\$/g) ?? []).length;
        expect(dollars % 2).toBe(0);
      });
    });
  });

  it('كل رسم مطلوب موجود في سجل الرسومات', () => {
    const known = new Set<string>(FIGURE_IDS);
    examQuestions.forEach((q) => {
      (q.figures ?? []).forEach((id) => expect(known.has(id)).toBe(true));
    });
  });

  it('كل سؤال له حل مفصّل ومعايير علامات وأخطاء شائعة', () => {
    examQuestions.forEach((q) => {
      expect(q.solution.steps.length).toBeGreaterThanOrEqual(3);
      expect(q.solution.marking.length).toBeGreaterThanOrEqual(2);
      expect(q.solution.errors.length).toBeGreaterThanOrEqual(2);
      expect(q.solution.theory.length).toBeGreaterThan(20);
    });
  });

  it('كل فرع له إجابة صحيحة محددة بالضبط', () => {
    examQuestions.forEach((q) => {
      q.parts.forEach((p) => {
        if (p.kind === 'mcq') {
          expect(p.options.some((o) => o.id === p.correct)).toBe(true);
        }
        if (p.kind === 'matching') {
          const targets = Object.values(p.correct);
          expect(new Set(targets).size).toBe(p.left.length);
          targets.forEach((t) => expect(p.right.some((r) => r.id === t)).toBe(true));
        }
        if (p.kind === 'proof') {
          p.rows.forEach((row) => {
            expect(row.options.some((o) => o.id === row.correct)).toBe(true);
          });
        }
        if (p.kind === 'boolean' && p.justificationMarks > 0) {
          expect(p.keywords.length).toBeGreaterThan(0);
        }
      });
    });
  });
});
