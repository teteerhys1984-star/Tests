/**
 * اختبارات عرض (SSR) لإضافات المنصة: شاشة المراجعة قبل التسليم (لا تكشف
 * إجابات)، وبطاقة النتيجة المعيارية (من 100 + التقدير + توزيع الدروس)،
 * وشارة حالة الإرسال وزر إعادة الإرسال.
 */
import { describe, expect, it } from 'vitest';
import { renderToString } from 'react-dom/server';
import { examQuestions } from '../data/exam';
import { modelAnswer } from '../lib/grading';
import { SubmitReview } from './SubmitReview';
import { ResultPage } from '../pages/ResultPage';
import { ExamPage } from '../pages/ExamPage';
import { makeAttempt, perfectAnswers } from '../lib/test-helpers';

function visible(html: string): string {
  return html
    .replace(/<!--[^>]*-->/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ');
}

const noOp = () => {};

describe('شاشة المراجعة قبل التسليم', () => {
  it('تعرض الناقص بأرقام الأسئلة والأفرع دون أي إجابات', () => {
    const html = renderToString(
      <SubmitReview questions={examQuestions} answers={{}} onCancel={noOp} onConfirm={noOp} />,
    );
    const text = visible(html);
    expect(text).toContain('المراجعة قبل التسليم');
    expect(text).toContain('أجبت عن 0 من 44 فرعاً');
    expect(text).toContain('الأجزاء غير المجابة');
    expect(text).toContain('السؤال 1 — الفرع (1)');
    expect(text).toContain('السؤال 12 — الفرع');
    expect(text).toContain('متابعة الاختبار');
    expect(text).toContain('تأكيد التسليم النهائي');
    // لا كشف إطلاقًا: لا رموز LaTeX ولا نص الإجابة النموذجية لأي فرع
    expect(text).not.toContain('$');
    expect(text).not.toContain('الإجابة الصحيحة');
    examQuestions.forEach((q) =>
      q.parts.forEach((part) => {
        const model = modelAnswer(part);
        if (model.length > 12) expect(text).not.toContain(model);
      }),
    );
  });

  it('تظهر قائمة الناقص فقط عند وجود أجزاء غير مجابة', () => {
    const html = renderToString(
      <SubmitReview
        questions={examQuestions}
        answers={perfectAnswers()}
        onCancel={noOp}
        onConfirm={noOp}
      />,
    );
    const text = visible(html);
    expect(text).toContain('أجبت عن 44 من 44 فرعاً');
    expect(text).toContain('كل الأجزاء مجابة');
    expect(text).not.toContain('الأجزاء غير المجابة');
    expect(text).toContain('تأكيد التسليم النهائي');
  });

  it('شاشة الاختبار نفسها لا تعرض نافذة المراجعة قبل الضغط على التسليم', () => {
    const html = renderToString(
      <ExamPage
        session={{
          studentName: 'طالب',
          section: '',
          startedAt: Date.now() - 60_000,
          answers: {},
          currentIndex: 0,
          savedAt: Date.now(),
        }}
        questions={examQuestions}
        onAnswer={noOp}
        onNavigate={noOp}
        onSubmit={noOp}
        muted
        onToggleMute={noOp}
      />,
    );
    const text = visible(html);
    expect(text).toContain('تسليم الاختبار');
    expect(text).not.toContain('المراجعة قبل التسليم');
  });
});

describe('صفحة النتيجة — الدرجة من 100 والتقدير والتوزيع والإرسال', () => {
  const perfect = makeAttempt(perfectAnswers(), 'سومر شاهين');

  it('تعرض العلامة الخام ومن 100 والنسبة والتقدير وتوزيع الدروس', () => {
    const html = renderToString(
      <ResultPage
        attempt={perfect}
        questions={examQuestions}
        onRestart={noOp}
        onTeacher={noOp}
        sendStatus="success"
        onResend={noOp}
      />,
    );
    const text = visible(html);
    expect(text).toContain('سومر شاهين');
    expect(text).toContain('120'); // العلامة الخام كما في المصدر
    expect(text).toContain('الدرجة من 100');
    expect(text).toContain('100%');
    expect(text).toContain('ممتاز');
    expect(text).toContain('النتيجة المعيارية وتوزيع العلامات حسب الدروس');
    expect(text).toContain('توزيع العلامات');
    // عناوين دروس من المصدر ظاهرة في التوزيع
    expect(text).toContain('منتصفا ضلعين في المثلث');
    expect(text).toContain('تمارين الوحدة الثانية');
  });

  it('شارة الإرسال الناجحة وزر إعادة الإرسال يظهران', () => {
    const html = renderToString(
      <ResultPage
        attempt={perfect}
        questions={examQuestions}
        onRestart={noOp}
        onTeacher={noOp}
        sendStatus="success"
        onResend={noOp}
      />,
    );
    const text = visible(html);
    expect(text).toContain('أُرسلت النتيجة إلى المعلّم بنجاح');
    expect(text).toContain('إعادة إرسال النتيجة');
  });

  it('حالة الفشل تعرض رسالة إعادة المحاولة', () => {
    const html = renderToString(
      <ResultPage
        attempt={perfect}
        questions={examQuestions}
        onRestart={noOp}
        onTeacher={noOp}
        sendStatus="failed"
        onResend={noOp}
      />,
    );
    expect(visible(html)).toContain('تعذّر إرسال النتيجة');
  });

  it('محاولة صفر: التقدير الأدنى والفرع غير المجاب بصدق', () => {
    const html = renderToString(
      <ResultPage
        attempt={makeAttempt({}, 'طالب')}
        questions={examQuestions}
        onRestart={noOp}
        onTeacher={noOp}
        sendStatus="idle"
        onResend={noOp}
      />,
    );
    const text = visible(html);
    expect(text).toContain('يحتاج إلى دعم');
    expect(text).toContain('لم تُرسل النتيجة إلى المعلّم بعد');
  });
});