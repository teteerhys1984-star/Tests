import { useState } from 'react';
import type { Attempt, ExamQuestion } from '../data/types';
import { ContactBar } from '../components/ContactBar';
import { QuestionReview } from '../components/QuestionReview';
import { formatDateTime, formatDuration, formatMark, formatPercent } from '../lib/format';
import { downloadReport } from '../lib/report';
import { printPage } from '../lib/print';
import { gradeLabel, lessonTotals, normalizeToHundred } from '../lib/scoring';
import type { SendStatus } from '../lib/submit';

const SEND_TEXT: Record<SendStatus, string> = {
  idle: 'لم تُرسل النتيجة إلى المعلّم بعد',
  sending: 'جارٍ إرسال النتيجة إلى المعلّم…',
  success: 'أُرسلت النتيجة إلى المعلّم بنجاح',
  failed: 'تعذّر إرسال النتيجة — يمكن إعادة المحاولة',
};

const SEND_CLASS: Record<SendStatus, string> = {
  idle: 'send-pill send-pill--idle',
  sending: 'send-pill send-pill--sending',
  success: 'send-pill send-pill--success',
  failed: 'send-pill send-pill--failed',
};

export function ResultPage({
  attempt,
  questions,
  onRestart,
  onTeacher,
  sendStatus,
  onResend,
}: {
  attempt: Attempt;
  questions: ExamQuestion[];
  onRestart: () => void;
  onTeacher: () => void;
  sendStatus: SendStatus;
  onResend: () => void;
}) {
  const [expandAll, setExpandAll] = useState(false);
  const percent = Math.round((attempt.score / attempt.total) * 1000) / 10;
  const score100 = normalizeToHundred(attempt.score, attempt.total);
  const lessons = lessonTotals(questions, attempt.questions);

  return (
    <div className="page result-page">
      <header className="result-hero">
        <span className="result-hero__eyebrow">نتيجة الاختبار</span>
        <h1 className="result-hero__name">{attempt.studentName}</h1>
        {attempt.section ? <p className="result-hero__section">الشعبة: {attempt.section}</p> : null}
        <div className="result-hero__score">
          <span className="result-hero__value">{formatMark(attempt.score)}</span>
          <span className="result-hero__out">من {attempt.total}</span>
        </div>
        <div className="result-hero__percent">{formatPercent(percent)}</div>
        <div className="result-hero__std">
          <span>
            الدرجة من 100: <strong dir="ltr">{formatMark(score100)}</strong>
          </span>
          <span>
            التقدير: <strong>{gradeLabel(percent)}</strong>
          </span>
        </div>
        <p className="result-hero__date">{formatDateTime(attempt.submittedAt)}</p>
      </header>

      <section className="stats-grid" aria-label="ملخص النتيجة">
        <div className="stat">
          <span className="stat__value" dir="ltr">{formatDuration(attempt.elapsedSeconds)}</span>
          <span className="stat__label">الوقت المستغرق</span>
        </div>
        <div className="stat">
          <span className="stat__value">{attempt.correctParts}</span>
          <span className="stat__label">فروع صحيحة</span>
        </div>
        <div className="stat">
          <span className="stat__value">{attempt.wrongParts}</span>
          <span className="stat__label">فروع خاطئة</span>
        </div>
        <div className="stat">
          <span className="stat__value">{attempt.unansweredParts}</span>
          <span className="stat__label">فروع غير مجابة</span>
        </div>
      </section>

      <section className="card norm-card no-print" aria-label="النتيجة المعيارية وتوزيع العلامات">
        <h2 className="card__title">النتيجة المعيارية وتوزيع العلامات حسب الدروس</h2>
        <div className="norm-grid">
          <div className="norm-item">
            <span className="norm-item__value" dir="ltr">{formatMark(score100)}</span>
            <span className="norm-item__label">الدرجة من 100</span>
          </div>
          <div className="norm-item">
            <span className="norm-item__value" dir="ltr">{formatPercent(percent)}</span>
            <span className="norm-item__label">النسبة المئوية</span>
          </div>
          <div className="norm-item">
            <span className="norm-item__value">{gradeLabel(percent)}</span>
            <span className="norm-item__label">التقدير</span>
          </div>
          <div className="norm-item">
            <span className="norm-item__value" dir="ltr">
              {formatMark(attempt.score)} / {formatMark(attempt.total)}
            </span>
            <span className="norm-item__label">العلامة الخام (كما في المصدر)</span>
          </div>
        </div>
        <ul className="lesson-list">
          {lessons.map((lesson) => (
            <li key={`${lesson.unit}§${lesson.title}`} className="lesson-row">
              <span className="lesson-row__title" title={lesson.unit}>
                {lesson.title}
              </span>
              <span className="lesson-row__bar" aria-hidden="true">
                <span
                  className="lesson-row__fill"
                  style={{ width: `${lesson.max > 0 ? Math.round((lesson.awarded / lesson.max) * 100) : 0}%` }}
                />
              </span>
              <span className="lesson-row__marks" dir="ltr">
                {formatMark(lesson.awarded)} / {formatMark(lesson.max)}
              </span>
            </li>
          ))}
        </ul>
      </section>

      <div className="result-actions no-print">
        <span className={SEND_CLASS[sendStatus]} role="status">
          {SEND_TEXT[sendStatus]}
        </span>
        <button
          type="button"
          className="btn btn--ghost"
          onClick={onResend}
          disabled={sendStatus === 'sending'}
        >
          إعادة إرسال النتيجة
        </button>
        <button type="button" className="btn btn--primary" onClick={() => downloadReport(attempt, questions)}>
          تحميل التقرير (TXT)
        </button>
        <button type="button" className="btn btn--ghost" onClick={printPage}>
          طباعة النتيجة
        </button>
        <button type="button" className="btn btn--ghost" onClick={() => setExpandAll((v) => !v)}>
          {expandAll ? 'إغلاق كل التفاصيل' : 'توسيع كل التفاصيل'}
        </button>
        <button type="button" className="btn btn--ghost" onClick={onRestart}>
          اختبار جديد
        </button>
      </div>

      <section className="result-details">
        <h2 className="section-title">المراجعة التفصيلية</h2>
        <p className="section-sub">
          لكل سؤال: الرسم، إجابتك، الإجابة الصحيحة، خطوات الحل، الخاصية المستخدمة، العلامة، ومرجع
          المنهاج.
        </p>
        <div className="review-list" key={expandAll ? 'open' : 'closed'}>
          {questions.map((question, index) => (
            <QuestionReview
              key={question.id}
              question={question}
              index={index}
              score={attempt.questions.find((q) => q.questionId === question.id)}
              answers={attempt.answers}
              defaultOpen={expandAll}
            />
          ))}
        </div>
      </section>

      <ContactBar />
      <div className="teacher-entry no-print">
        <button type="button" className="link-btn" onClick={onTeacher}>
          دخول المعلم
        </button>
      </div>
    </div>
  );
}
