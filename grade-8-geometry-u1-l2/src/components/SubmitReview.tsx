import { useMemo } from 'react';
import type { AnswerMap, ExamQuestion } from '../data/types';
import { answeredCount, collectUnanswered } from '../lib/scoring';
import { formatMark } from '../lib/format';

/**
 * شاشة المراجعة قبل التسليم: تعرض عدد الأجزاء المجابة وقائمة الأجزاء غير
 * المجابة (رقم السؤال + رقم الفرع + نص الفرع) — دون كشف أي إجابة صحيحة أو
 * تصحيح. الطالب يستطيع التسليم في أي وقت كما تنص تعليمات المصدر، لذا لا
 * يُمنع التأكيد عند وجود ناقص، بل يُذكَر بعدد الأجزاء المتبقية.
 */
export function SubmitReview({
  questions,
  answers,
  onCancel,
  onConfirm,
}: {
  questions: ExamQuestion[];
  answers: AnswerMap;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  const unanswered = useMemo(() => collectUnanswered(questions, answers), [questions, answers]);
  const { answered, total } = useMemo(() => answeredCount(questions, answers), [questions, answers]);
  const allAnswered = unanswered.length === 0;

  return (
    <div className="modal-overlay" role="dialog" aria-modal="true" aria-labelledby="submit-review-title">
      <div className="card modal-card">
        <h2 className="card__title" id="submit-review-title">
          المراجعة قبل التسليم
        </h2>

        <p className="modal-note">
          أجبت عن <strong>{answered}</strong> من <strong>{total}</strong> فرعاً.
          {allAnswered
            ? 'كل الأجزاء مجابة — يمكنك التسليم النهائي الآن.'
            : `تبقّى ${formatMark(unanswered.length)} ${unanswered.length === 1 ? 'جزء غير مجاب' : 'أجزاء غير مجابة'} ستُحسب صفراً إن لم تُجب عنها.`}
        </p>

        {allAnswered ? null : (
          <div className="modal-missing">
            <h3 className="modal-missing__title">الأجزاء غير المجابة</h3>
            <ul className="missing-list">
              {unanswered.map((ref) => (
                <li key={`${ref.questionNumber}-${ref.partNumber}`} className="missing-list__item">
                  <span className="missing-list__where" dir="rtl">
                    {`السؤال ${ref.questionNumber} — الفرع (${ref.partNumber})`}
                  </span>
                  <span className="missing-list__prompt">{ref.label}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        <p className="hint-line">
          راجعوا أسئلتكم مرة أخيرة: يمكن الرجوع إلى الاختبار وتعديل أي إجابة قبل التأكيد.
        </p>

        <div className="modal-actions">
          <button type="button" className="btn btn--ghost btn--lg" onClick={onCancel} autoFocus>
            متابعة الاختبار
          </button>
          <button type="button" className="btn btn--primary btn--lg" onClick={onConfirm}>
            تأكيد التسليم النهائي
          </button>
        </div>
      </div>
    </div>
  );
}