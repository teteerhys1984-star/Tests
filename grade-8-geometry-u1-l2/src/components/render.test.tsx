import { describe, expect, it } from 'vitest';
import { renderToString } from 'react-dom/server';
import { Figure } from './figures';
import { FIGURE_IDS } from '../geometry/figures';
import { examQuestions } from '../data/exam';
import { QuestionReview } from './QuestionReview';
import { ExamPage } from '../pages/ExamPage';
import { sanitizeMath } from './MathText';
import { canonicalDirection } from './figures/primitives';
import type { FigureId } from '../geometry/figures';
import type { Vec } from '../geometry/core';

function textOnly(html: string): string {
  return html
    .replace(/<annotation[^>]*>[\s\S]*?<\/annotation>/g, '')
    .replace(/<style[^>]*>[\s\S]*?<\/style>/g, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ');
}

describe('عرض الرسومات', () => {
  FIGURE_IDS.forEach((id) => {
    it(`الرسم ${id} يُرسم دون رموز LaTeX خام`, () => {
      const html = renderToString(<Figure id={id} />);
      const text = textOnly(html);
      expect(text).not.toContain('$');
      expect(text).not.toContain('\\');
      expect(text).not.toContain('\\parallel');
      expect(html).toContain('<svg');
      expect(html).toContain('aria-label');
    });
  });
});

describe('علامة التوازي (السهم الاتجاهي)', () => {
  const parallelFigures: FigureId[] = [
    'midline-first',
    'midline-second',
    'proportionality',
    'challenge',
    'parallelogram-reflection',
  ];

  parallelFigures.forEach((id) => {
    it(`الرسم ${id} يحمل سهمَي توازٍ`, () => {
      const html = renderToString(<Figure id={id} />);
      expect((html.match(/mark--parallel/g) ?? []).length).toBe(2);
    });
  });

  it('يشير السهمان إلى الجهة نفسها مهما اختلف ترتيب طرفَي القطعة', () => {
    const a: Vec = [0, 0];
    const b: Vec = [4, 2];
    expect(canonicalDirection(a, b)).toEqual(canonicalDirection(b, a));
    const c: Vec = [1, 1];
    const d: Vec = [1, 7];
    expect(canonicalDirection(c, d)).toEqual(canonicalDirection(d, c));
  });
});

describe('المراجعة التفصيلية', () => {
  it('لا تعرض رموزاً خاماً وتحتوي مرجع المنهاج وخطوات الحل', () => {
    examQuestions.forEach((q, index) => {
      const html = renderToString(
        <QuestionReview question={q} index={index} answers={{}} />,
      );
      const text = textOnly(html);
      expect(text).not.toContain('$');
      expect(text).not.toContain('\\frac');
      expect(text).not.toContain('\\parallel');
      expect(text).toContain('خطوات الحل');
      expect(text).toContain('مرجع المنهاج');
      expect(text).toContain('الإجابة الصحيحة');
      expect(text).not.toContain('undefined');
      expect(text).not.toContain('NaN');
    });
  });

  it('يعرض درجة كل فرع وسبب خسارة العلامات', () => {
    const html = renderToString(<QuestionReview question={examQuestions[0]} index={0} answers={{}} />);
    const text = textOnly(html);
    expect(text).toContain('لم تُجب');
    expect(text).toContain('لم تُجب على هذا الفرع');
  });
});

describe('شاشة الاختبار لا تكشف الإجابات', () => {
  it('لا تعرض أي إجابة صحيحة أو حلاً أو تلميحاً', () => {
    const html = renderToString(
      <ExamPage
        session={{
          studentName: 'طالب تجريبي',
          section: '',
          startedAt: Date.now(),
          answers: {},
          currentIndex: 0,
          savedAt: Date.now(),
        }}
        questions={examQuestions}
        onAnswer={() => {}}
        onNavigate={() => {}}
        onSubmit={() => {}}
        muted
        onToggleMute={() => {}}
      />,
    );
    const text = textOnly(html);
    expect(text).not.toContain('الإجابة الصحيحة');
    expect(text).not.toContain('خطوات الحل');
    expect(text).not.toContain('تلميح');
    expect(text).not.toContain('$');
    expect(text).toContain('تسليم الاختبار');
    expect(text).toContain('طالب تجريبي');
  });
});

describe('التحويل الاحتياطي للرياضيات', () => {
  it('يحوّل أوامر LaTeX إلى رموز مقروءة عند الحاجة', () => {
    expect(sanitizeMath('MN \\parallel BC')).toBe('MN ∥ BC');
    expect(sanitizeMath('\\angle ABC = 90^\\circ')).toBe('∠ ABC = 90°');
    expect(sanitizeMath('\\frac{1}{2}BC')).toBe('1/2BC');
  });
});
