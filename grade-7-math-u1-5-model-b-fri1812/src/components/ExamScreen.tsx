import { StudentAnswer } from "./ResultsScreen";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Check, Volume2, VolumeX } from "lucide-react";
import { ContactFooter } from "./ContactFooter";
import { GeometryBoard } from "./GeometryBoard";
import { MathAnswerEditor } from "./MathAnswerEditor";
import { MathText } from "./MathText";
import { ProofEditor } from "./ProofEditor";
import { hasAnswer } from "../lib/grading";
import type { ExamAttempt, ExamPart, ExamQuestion, PartAnswer } from "../lib/exam-types";

interface ExamScreenProps {
  questions: ExamQuestion[];
  attempt: ExamAttempt;
  onAnswer: (partId: string, answer: PartAnswer) => void;
  onQuestionChange: (index: number) => void;
  onSubmit: () => void;
  onTeacher: () => void;
  muted: boolean;
  onToggleSound: () => void;
}

function formatNumber(value: number) {
  return String(value + 1).padStart(2, "0");
}

function ChoiceAnswer({
  part,
  value,
  onChange,
}: {
  part: ExamPart;
  value: PartAnswer;
  onChange: (next: PartAnswer) => void;
}) {
  return (
    <div className="choice-list" role="radiogroup" aria-label={`الاختيارات للفرع ${part.label}`}>
      {(part.options ?? []).map((option) => (
        <label className={`choice-option ${value.choice === option.id ? "is-selected" : ""}`} key={option.id}>
          <input
            type="radio"
            name={part.id}
            value={option.id}
            checked={value.choice === option.id}
            onChange={() => onChange({ ...value, choice: option.id })}
          />
          <span className="choice-radio" aria-hidden="true" />
          <span className="choice-content"><MathText>{option.text}</MathText></span>
        </label>
      ))}
    </div>
  );
}

function BranchStatus({ answered }: { answered: boolean }) {
  return (
    <span className={`branch-status ${answered ? "is-answered" : "is-empty"}`}>
      <span className="status-dot" />
      {answered ? "تمت الإجابة" : "لم تجب بعد"}
    </span>
  );
}

export function ExamScreen({
  questions,
  attempt,
  onAnswer,
  onQuestionChange,
  onSubmit,
  onTeacher,
  muted,
  onToggleSound,
}: ExamScreenProps) {
  const dialog=useRef<HTMLDialogElement>(null);
  const [review,setReview]=useState(false);
  const currentIndex = Math.min(Math.max(attempt.currentQuestion, 0), questions.length - 1);
  const question = questions[currentIndex];
  const allParts = questions.flatMap((entry) => entry.parts);
  const answeredCount = allParts.filter((part) => hasAnswer(attempt.answers[part.id])).length;
  const sharedDiagram = question.parts.find((part) => part.diagram)?.diagram;

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [currentIndex]);

  const updateAnswer = (partId: string, answer: PartAnswer) => onAnswer(partId, answer);
  const jumpToPart = (partId: string) => {
    document.getElementById(`part-${partId}`)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className="exam-screen" dir="rtl">
      <header className="exam-header">
        <div className="exam-header-main">
          <div className="exam-signature">
            <span className="mini-mark" aria-hidden="true">
              <svg viewBox="0 0 32 32"><path d="M16 3 29 10.5v11L16 29 3 21.5v-11L16 3Z" fill="none" stroke="currentColor" strokeWidth="1.5" /><path d="M9 22 16 9l7 13H9Z" fill="none" stroke="currentColor" strokeWidth="1.3" /></svg>
            </span>
            <div>
              <strong>اختبار الرياضيات</strong>
              <span>الصف السابع</span>
            </div>
          </div>
          <div className="exam-header-actions">
            <span className="student-name-display">{attempt.studentName}</span>
            <button className="sound-button quiet" type="button" onClick={onToggleSound} aria-label={muted ? "تشغيل الصوت" : "كتم الصوت"}>
              {muted ? <VolumeX size={17} /> : <Volume2 size={17} />}
              <span>{muted ? "الصوت مكتوم" : "الصوت يعمل"}</span>
            </button>
            <button className="teacher-entry-link" type="button" onClick={onTeacher}>منطقة المعلم</button>
          </div>
        </div>
        <div className="exam-progress-row">
          <div className="exam-progress-copy">
            <span>التقدّم</span>
            <strong dir="ltr">{answeredCount} <span>/</span> {allParts.length}</strong>
            <span>فرعاً تمت الإجابة عنه</span>
          </div>
          <div className="exam-progress-track" role="progressbar" aria-valuemin={0} aria-valuemax={allParts.length} aria-valuenow={answeredCount} aria-label="الفروع المجابة">
            <span style={{ width: `${(answeredCount / allParts.length) * 100}%` }} />
          </div>
          <span className="save-status"><Check size={14} /> يُحفظ تلقائياً</span>
        </div>
      </header>

      <div className="exam-layout">
        <aside className="question-rail" aria-label="التنقل بين الأسئلة">
          <div className="rail-heading">
            <span>التنقل</span>
            <span className="rail-count">15</span>
          </div>
          <div className="question-number-grid">
            {questions.map((entry, index) => {
              const answered = entry.parts.filter((part) => hasAnswer(attempt.answers[part.id])).length;
              return (
                <button
                  key={entry.id}
                  type="button"
                  className={`question-number ${currentIndex === index ? "is-current" : ""} ${answered === 3 ? "is-complete" : ""}`}
                  aria-label={`السؤال ${index + 1}، تمت الإجابة عن ${answered} من 3 فروع`}
                  aria-current={currentIndex === index ? "step" : undefined}
                  onClick={() => onQuestionChange(index)}
                >
                  <span>{formatNumber(index)}</span>
                  <span className="question-mini-status" aria-hidden="true">
                    {entry.parts.map((part) => (
                      <i key={part.id} className={hasAnswer(attempt.answers[part.id]) ? "answered" : ""} />
                    ))}
                  </span>
                </button>
              );
            })}
          </div>
          <div className="rail-legend">
            <span><i className="legend-swatch answered" /> مجاب</span>
            <span><i className="legend-swatch" /> غير مجاب</span>
          </div>
        </aside>

        <main className="question-area" key={question.id}>
          <div className="question-topline">
            <div className="question-count-label">
              <span className="question-number-big">{formatNumber(currentIndex)}</span>
              <span>سؤال من 15</span>
            </div>
            <div className="part-jump-list" aria-label="التنقل بين فروع السؤال">
              {question.parts.map((part) => {
                const answered = hasAnswer(attempt.answers[part.id]);
                return (
                  <button
                    key={part.id}
                    className={`part-jump ${answered ? "has-answer" : ""}`}
                    type="button"
                    aria-label={`الفرع ${part.label}: ${answered ? "تمت الإجابة" : "لم تجب بعد"}`}
                    onClick={() => jumpToPart(part.id)}
                  >
                    <span>{part.label}</span>
                    <i className={answered ? "answered" : ""} />
                  </button>
                );
              })}
            </div>
          </div>

          <div className="question-content">
            <div className="question-context">
              <MathText>{question.context}</MathText>
            </div>
            {sharedDiagram && (
              <div className="question-shared-figure">
                <GeometryBoard config={sharedDiagram} readOnly caption="الرسم الأساسي الجاهز." />
              </div>
            )}

            <div className="branch-list">
              {question.parts.map((part) => {
                const answer = attempt.answers[part.id] ?? {};
                const answered = hasAnswer(answer);
                return (
                  <article className="answer-branch" id={`part-${part.id}`} key={part.id}>
                    <div className="branch-head">
                      <span className="branch-letter">{part.label}</span>
                      <div className="branch-prompt">
                        <MathText>{part.prompt}</MathText>
                      </div>
                      <span className="branch-points">{part.maxScore} علامات</span>
                    </div>
                    <div className="branch-state-line">
                      <BranchStatus answered={answered} />
                    </div>
                    {part.mode === "math" && (
                      <MathAnswerEditor
                        label={part.id}
                        value={answer}
                        onChange={(next) => updateAnswer(part.id, next)}
                      />
                    )}
                    {part.mode === "choice" && (
                      <ChoiceAnswer
                        part={part}
                        value={answer}
                        onChange={(next) => updateAnswer(part.id, next)}
                      />
                    )}
                    {part.mode === "proof" && (
                      <ProofEditor
                        part={part}
                        value={answer}
                        onChange={(next) => updateAnswer(part.id, next)}
                      />
                    )}
                    {part.mode === "diagram" && part.diagram && (
                      <GeometryBoard
                        config={part.diagram}
                        value={answer.drawing ?? []}
                        onChange={(drawing) => updateAnswer(part.id, { ...answer, drawing })}
                      />
                    )}
                  </article>
                );
              })}
            </div>
          </div>

          <div className="question-footer-nav">
            <button
              type="button"
              className="secondary-button"
              disabled={currentIndex === 0}
              onClick={() => onQuestionChange(currentIndex - 1)}
            >
              <ArrowRight size={17} /> السابق
            </button>
            {currentIndex < questions.length - 1 && (
              <button
                type="button"
                className="secondary-button next-question-button"
                onClick={() => onQuestionChange(currentIndex + 1)}
              >
                التالي <ArrowLeft size={17} />
              </button>
            )}
          </div>
        </main>
      </div>

      <footer className="exam-submit-bar">
        <div className="submit-bar-copy">
          <span>{answeredCount} من {allParts.length} فرعاً</span>
          <span>يمكنك تسليم إجاباتك في أي وقت.</span>
        </div>
        <button type="button" className="submit-button" onClick={()=>{setReview(true);dialog.current?.showModal()}}>مراجعة وتسليم</button>
        <dialog className="answer-review" ref={dialog} onClose={()=>setReview(false)}>
          <h2>مراجعة الإجابات · المتبقي {allParts.length-answeredCount}</h2>
          {review && questions.map((q,i)=><section key={q.id}>
            <button className="secondary-button" onClick={()=>{dialog.current?.close();onQuestionChange(i)}}>تعديل السؤال {i+1}</button>
            <p><MathText>{q.context}</MathText></p>
            {q.parts.map(p=><div key={p.id}><strong>{p.label} · <MathText>{p.prompt}</MathText></strong>
              <StudentAnswer review part={p} answer={attempt.answers[p.id]}/></div>)}
          </section>)}
          <button className="secondary-button" onClick={()=>dialog.current?.close()}>عودة</button>
          <button className="submit-button" onClick={onSubmit}>تسليم الاختبار</button>
        </dialog>
      </footer>

      <ContactFooter />
    </div>
  );
}