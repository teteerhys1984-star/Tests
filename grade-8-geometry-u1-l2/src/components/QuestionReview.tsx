import type { AnswerMap, ExamQuestion, Part, QuestionScore } from '../data/types';
import { describeAnswer, modelAnswer } from '../lib/grading';
import { formatMark } from '../lib/format';
import { MathText } from './MathText';
import { Figure } from './figures';

const ARABIC_ORDINALS = ['الأول', 'الثاني', 'الثالث', 'الرابع', 'الخامس', 'السادس', 'السابع', 'الثامن', 'التاسع', 'العاشر'];

function partCorrectText(part: Part): string {
  return modelAnswer(part);
}

export function QuestionReview({
  question,
  index,
  score,
  answers,
  defaultOpen = false,
}: {
  question: ExamQuestion;
  index: number;
  score?: QuestionScore;
  answers: AnswerMap;
  defaultOpen?: boolean;
}) {
  const earned = score?.earned ?? 0;
  return (
    <details className="review" open={defaultOpen}>
      <summary className="review__summary">
        <span className="review__index">السؤال {ARABIC_ORDINALS[index] ?? index + 1}</span>
        <span className="review__title">{question.title}</span>
        <span
          className={`review__score${earned >= question.marks ? ' review__score--full' : ''}`}
          dir="ltr"
        >
          {formatMark(earned)} / {question.marks}
        </span>
      </summary>

      <div className="review__body">
        <div className="review__prompt">
          <MathText text={question.prompt} />
        </div>

        {question.figures?.length ? (
          <div className="review__figures">
            {question.figures.map((id) => (
              <Figure key={id} id={id} />
            ))}
            {question.figureNote ? (
              <p className="figure__note">{question.figureNote}</p>
            ) : null}
          </div>
        ) : null}

        <div className="review__parts">
          {question.parts.map((part, pi) => {
            const ps = score?.parts.find((p) => p.partId === part.id);
            const isFull = ps ? ps.earned >= ps.possible - 1e-9 : false;
            const unanswered = ps ? !ps.answered : true;
            return (
              <div className="review-part" key={part.id}>
                <div className="review-part__head">
                  <span className="review-part__index">الفرع {pi + 1}</span>
                  <span className="review-part__marks" dir="ltr">
                    {formatMark(ps?.earned ?? 0)} / {part.marks}
                  </span>
                </div>
                <p className="review-part__prompt">
                  <MathText text={part.prompt} />
                </p>
                <div className="review-part__grid">
                  <div className="answer-box">
                    <span className="answer-box__label">إجابتك</span>
                    <span className="answer-box__value">
                      <MathText text={describeAnswer(part, answers[part.id])} />
                    </span>
                  </div>
                  <div className="answer-box answer-box--correct">
                    <span className="answer-box__label">الإجابة الصحيحة</span>
                    <span className="answer-box__value">
                      <MathText text={partCorrectText(part)} />
                    </span>
                  </div>
                </div>
                {!isFull && (
                  <p className="review-part__loss">
                    {unanswered
                      ? 'لم تُجب على هذا الفرع، فلم تُمنح علامته.'
                      : `فقدت ${formatMark(part.marks - (ps?.earned ?? 0))} علامة في هذا الفرع. راجع معايير العلامات أدناه.`}
                  </p>
                )}
              </div>
            );
          })}
        </div>

        <div className="solution">
          <h4 className="solution__title">خطوات الحل</h4>
          <ol className="solution__steps">
            {question.solution.steps.map((step, si) => (
              <li key={si}>
                <MathText text={step} />
              </li>
            ))}
          </ol>
          <p className="solution__theory">
            <strong>النظرية أو الخاصية:</strong> <MathText text={question.solution.theory} />
          </p>
          <div className="solution__block">
            <h5>معايير توزيع العلامات</h5>
            <ul>
              {question.solution.marking.map((m, mi) => (
                <li key={mi}>
                  <MathText text={m.label} /> — {m.marks} علامة
                </li>
              ))}
            </ul>
          </div>
          <div className="solution__block">
            <h5>الأخطاء الشائعة</h5>
            <ul>
              {question.solution.errors.map((e, ei) => (
                <li key={ei}>
                  <MathText text={e} />
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="syllabus-ref">
          <span className="syllabus-ref__label">مرجع المنهاج</span>
          <span>{question.syllabus.unit}</span>
          <span>{question.syllabus.lesson}</span>
          <span>الصفحات {question.syllabus.pages}</span>
          <span className="syllabus-ref__skill">{question.syllabus.skill}</span>
        </div>
      </div>
    </details>
  );
}
