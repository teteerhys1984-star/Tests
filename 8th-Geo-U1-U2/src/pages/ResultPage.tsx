import { useState } from 'react';
import type { Attempt, ExamQuestion } from '../data/types';
import { ContactBar } from '../components/ContactBar';
import { QuestionReview } from '../components/QuestionReview';
import { formatDateTime, formatDuration, formatMark, formatPercent } from '../lib/format';
import { downloadReport } from '../lib/report';
import { printPage } from '../lib/print';

export function ResultPage({
  attempt,
  questions,
  onRestart,
  onTeacher,
}: {
  attempt: Attempt;
  questions: ExamQuestion[];
  onRestart: () => void;
  onTeacher: () => void;
}) {
  const [expandAll, setExpandAll] = useState(false);
  const percent = Math.round((attempt.score / attempt.total) * 1000) / 10;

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

      <div className="result-actions no-print">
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
