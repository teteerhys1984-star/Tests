import { AlertCircle, ArrowRight, CheckCircle2, Edit3, Send, UserRound } from "lucide-react";
import { ALL_PARTS, QUESTIONS } from "../data/questions";
import { choiceToPlain, getChoice } from "../lib/quiz";
import type { AnswerMap } from "../types";
import { ContactBar, EXAM_TITLE, StudentHeader } from "./Chrome";

interface ReviewProps {
  studentName: string;
  answers: AnswerMap;
  muted: boolean;
  onToggleMute: () => void;
  onTeacher: () => void;
  onBackToQuiz: () => void;
  onEditQuestion: (index: number) => void;
  onConfirmSubmit: () => void;
}

export default function Review({
  studentName,
  answers,
  muted,
  onToggleMute,
  onTeacher,
  onBackToQuiz,
  onEditQuestion,
  onConfirmSubmit,
}: ReviewProps) {
  const totalParts = ALL_PARTS.length;
  const answeredTotal = ALL_PARTS.filter((part) => Boolean(answers[part.id])).length;
  const unansweredTotal = totalParts - answeredTotal;
  const progress = (answeredTotal / totalParts) * 100;

  return (
    <div className="student-app review-page">
      <StudentHeader muted={muted} onToggleMute={onToggleMute} onTeacher={onTeacher} />
      <h1 className="sr-only">{EXAM_TITLE} — مراجعة الإجابات قبل التسليم</h1>
      <main className="quiz-main">
        <section className="neutral-progress" aria-label="ملخص التقدم قبل التسليم">
          <div className="neutral-progress__identity">
            <span className="student-avatar"><UserRound size={19} /></span>
            <div><small>الطالب</small><strong>{studentName}</strong></div>
          </div>
          <div className="neutral-progress__track-wrap">
            <div className="neutral-progress__label">
              <span>ملخص قبل التسليم</span>
              <strong dir="ltr">{answeredTotal} / {totalParts}</strong>
            </div>
            <div className="neutral-progress__track" role="progressbar" aria-valuemin={0} aria-valuemax={totalParts} aria-valuenow={answeredTotal}>
              <span style={{ width: `${progress}%` }} />
            </div>
          </div>
          <div className="neutral-progress__remaining">
            <strong>{unansweredTotal}</strong>
            <span>غير مجاب</span>
          </div>
        </section>

        <section className="question-card review-card" aria-labelledby="pre-submit-heading">
          <div className="review-header">
            <div>
              <span className="section-eyebrow">مراجعة محايدة قبل التسليم</span>
              <h2 id="pre-submit-heading">تحقق من اختياراتك قبل التأكيد النهائي</h2>
              <p className="review-note">
                لا تظهر الصحة أو العلامة أو التفسيرات هنا. يمكنك تعديل أي سؤال بالعودة إليه، أو تأكيد التسليم النهائي لإصدار النتيجة والتقرير.
              </p>
            </div>
            <div className={`review-alert ${unansweredTotal === 0 ? "review-alert--done" : ""}`} role="status">
              {unansweredTotal === 0 ? (
                <><CheckCircle2 size={19} /><span>تمت الإجابة عن جميع الفروع ({totalParts} / {totalParts}).</span></>
              ) : (
                <><AlertCircle size={19} /><span>تبقّى {unansweredTotal} {unansweredTotal === 1 ? "فرع" : "فروع"} دون إجابة. يمكنك المتابعة أو العودة للإجابة.</span></>
              )}
            </div>
          </div>

          <div className="review-list">
            {QUESTIONS.map((question, qIndex) => {
              const answeredInQ = question.parts.filter((part) => Boolean(answers[part.id])).length;
              return (
                <article className="review-item" key={question.id}>
                  <div className="review-item__head">
                    <span className="result-question__number" dir="ltr">{String(question.order).padStart(2, "0")}</span>
                    <strong>السؤال {question.order}</strong>
                    <span className="review-item__count">{answeredInQ} / {question.parts.length} مجابة</span>
                    <button type="button" className="review-edit-btn" onClick={() => onEditQuestion(qIndex)}>
                      <Edit3 size={15} /><span>تعديل</span>
                    </button>
                  </div>
                  <div className="review-item__parts">
                    {question.parts.map((part, pIndex) => {
                      const selectedId = answers[part.id];
                      const selected = getChoice(part, selectedId);
                      return (
                        <div className={`review-part-chip ${selectedId ? "is-answered" : "is-empty"}`} key={part.id}>
                          <span className="review-part-chip__idx">فرع {pIndex + 1}</span>
                          {selectedId && selected ? (
                            <span className="review-part-chip__val">
                              <b dir="ltr">{selectedId}</b>
                              <span>{choiceToPlain(selected)}</span>
                            </span>
                          ) : (
                            <span className="review-part-chip__val">لم يُجب</span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        <div className="quiz-action-dock review-dock">
          <button type="button" className="nav-action" onClick={onBackToQuiz}>
            <ArrowRight size={19} /><span>العودة إلى الأسئلة</span>
          </button>
          <button type="button" className="submit-action" onClick={onConfirmSubmit}>
            <Send size={19} /><span>تأكيد التسليم النهائي</span>
          </button>
          <span className="review-dock__spacer" aria-hidden="true" />
        </div>
      </main>
      <ContactBar />
    </div>
  );
}
