import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowLeft, ArrowRight, Check, Send, UserRound } from "lucide-react";
import { ALL_PARTS, QUESTIONS } from "../data/questions";
import type { AnswerMap, OptionId, QuizPart } from "../types";
import { ContactBar, EXAM_TITLE, StudentHeader } from "./Chrome";
import { RichText, ScientificDiagram, Tex } from "./Scientific";

interface QuizProps {
  studentName: string;
  answers: AnswerMap;
  currentQuestion: number;
  muted: boolean;
  onAnswer: (partId: string, answer: OptionId) => void;
  onNavigate: (index: number) => void;
  onSubmit: () => void;
  onToggleMute: () => void;
  onTeacher: () => void;
}

function ChoiceContent({ part, choiceId }: { part: QuizPart; choiceId: OptionId }) {
  const choice = part.choices.find((item) => item.id === choiceId)!;
  return (
    <span className="option-content">
      {choice.tex && <Tex tex={choice.tex} />}
      {choice.text && <span className="option-text"><RichText text={choice.text} /></span>}
    </span>
  );
}

export default function Quiz({
  studentName,
  answers,
  currentQuestion,
  muted,
  onAnswer,
  onNavigate,
  onSubmit,
  onToggleMute,
  onTeacher,
}: QuizProps) {
  const [direction, setDirection] = useState(1);
  const reducedMotion = useReducedMotion();
  const question = QUESTIONS[currentQuestion];
  const answeredTotal = ALL_PARTS.filter((part) => Boolean(answers[part.id])).length;
  const answeredHere = question.parts.filter((part) => Boolean(answers[part.id])).length;
  const progress = (answeredTotal / ALL_PARTS.length) * 100;

  const goTo = (index: number) => {
    const bounded = Math.max(0, Math.min(QUESTIONS.length - 1, index));
    setDirection(bounded >= currentQuestion ? 1 : -1);
    onNavigate(bounded);
  };

  return (
    <div className="student-app quiz-page">
      <StudentHeader muted={muted} onToggleMute={onToggleMute} onTeacher={onTeacher} />
      <h1 className="sr-only">{EXAM_TITLE}</h1>
      <main className="quiz-main">
        <section className="neutral-progress" aria-label="التقدم العام في الإجابات">
          <div className="neutral-progress__identity">
            <span className="student-avatar"><UserRound size={19} /></span>
            <div><small>الطالب</small><strong>{studentName}</strong></div>
          </div>
          <div className="neutral-progress__track-wrap">
            <div className="neutral-progress__label">
              <span>التقدّم العام</span>
              <strong dir="ltr">{answeredTotal} / 36</strong>
            </div>
            <div className="neutral-progress__track" role="progressbar" aria-valuemin={0} aria-valuemax={36} aria-valuenow={answeredTotal} aria-label={`تمت الإجابة عن ${answeredTotal} من 36 فرعاً`}>
              <motion.span animate={{ width: `${progress}%` }} transition={{ duration: reducedMotion ? 0 : 0.35 }} />
            </div>
          </div>
          <div className="neutral-progress__remaining">
            <strong>{36 - answeredTotal}</strong>
            <span>غير مجاب</span>
          </div>
        </section>

        <div className="quiz-layout">
          <aside className="question-navigator" aria-label="التنقل بين الأسئلة">
            <div className="navigator-heading"><span>الأسئلة</span><small>12 × 3</small></div>
            <div className="navigator-grid">
              {QUESTIONS.map((item, index) => {
                const count = item.parts.filter((part) => Boolean(answers[part.id])).length;
                return (
                  <button
                    type="button"
                    key={item.id}
                    className={`navigator-button ${index === currentQuestion ? "navigator-button--current" : ""}`}
                    onClick={() => goTo(index)}
                    aria-current={index === currentQuestion ? "step" : undefined}
                    aria-label={`السؤال ${index + 1}، تمت الإجابة عن ${count} من 3 فروع`}
                  >
                    <span dir="ltr">{String(index + 1).padStart(2, "0")}</span>
                    <i className="navigator-dots" aria-hidden="true">
                      {item.parts.map((part) => <b key={part.id} className={answers[part.id] ? "is-answered" : ""} />)}
                    </i>
                  </button>
                );
              })}
            </div>
            <div className="navigator-legend"><span><i className="legend-dot legend-dot--answered" /> مجاب</span><span><i className="legend-dot" /> غير مجاب</span></div>
          </aside>

          <section className="question-stage" aria-live="polite">
            <AnimatePresence mode="wait" custom={direction} initial={false}>
              <motion.article
                className="question-card"
                key={question.id}
                custom={direction}
                initial={reducedMotion ? { opacity: 0 } : { opacity: 0, x: direction * 42, clipPath: "inset(0 0 12% 0)" }}
                animate={{ opacity: 1, x: 0, clipPath: "inset(0 0 0% 0)" }}
                exit={reducedMotion ? { opacity: 0 } : { opacity: 0, x: direction * -30 }}
                transition={{ duration: reducedMotion ? 0.01 : 0.32, ease: [0.22, 0.7, 0.2, 1] }}
              >
                <div className="question-card__meta">
                  <span className="question-counter" dir="ltr">{String(currentQuestion + 1).padStart(2, "0")} <i>/</i> 12</span>
                  <span className="question-answer-count">{answeredHere} من 3 فروع مجابة</span>
                </div>

                <div className="parts-list">
                  {question.parts.map((part, partIndex) => (
                    <section className="quiz-part" key={part.id} aria-label={`الفرع ${partIndex + 1}`}>
                      <div className="part-prompt-row">
                        <span className="part-index" aria-hidden="true">{partIndex + 1}</span>
                        <p className="part-prompt"><RichText text={part.prompt} /></p>
                      </div>
                      {part.diagram && <ScientificDiagram spec={part.diagram} />}
                      <div className="options-grid" role="radiogroup" aria-label={`خيارات الفرع ${partIndex + 1}`}>
                        {part.choices.map((choice) => {
                          const selected = answers[part.id] === choice.id;
                          return (
                            <label className={`option-card ${selected ? "option-card--selected" : ""}`} key={choice.id}>
                              <input
                                type="radio"
                                name={part.id}
                                value={choice.id}
                                checked={selected}
                                onChange={() => onAnswer(part.id, choice.id)}
                              />
                              <span className="option-letter" dir="ltr">{choice.id}</span>
                              <ChoiceContent part={part} choiceId={choice.id} />
                              <span className="option-selected-mark" aria-hidden="true">{selected && <Check size={16} />}</span>
                            </label>
                          );
                        })}
                      </div>
                    </section>
                  ))}
                </div>
              </motion.article>
            </AnimatePresence>

            <div className="quiz-action-dock">
              <button type="button" className="nav-action" onClick={() => goTo(currentQuestion - 1)} disabled={currentQuestion === 0}>
                <ArrowRight size={19} /><span>السابق</span>
              </button>
              <button type="button" className="submit-action" onClick={onSubmit}>
                <Send size={19} /><span>تسليم الاختبار</span>
              </button>
              <button type="button" className="nav-action" onClick={() => goTo(currentQuestion + 1)} disabled={currentQuestion === QUESTIONS.length - 1}>
                <span>التالي</span><ArrowLeft size={19} />
              </button>
            </div>
          </section>
        </div>
      </main>
      <ContactBar />
    </div>
  );
}
