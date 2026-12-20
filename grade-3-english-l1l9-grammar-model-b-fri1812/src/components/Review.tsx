import type { AnswerMap, AnswerValue } from "../exam/types";
import { answerText } from "../exam/scoring";
import { ALL_ITEMS, EXAM_QUESTIONS } from "../exam/data";
import { Icon, LogoMark } from "./Decor";

export function Review({ answers, onEdit, onConfirm }: { answers: AnswerMap; onEdit: () => void; onConfirm: () => void }) {
  const answered = ALL_ITEMS.filter((item) => {
    const answer: AnswerValue | undefined = answers[item.id];
    return Array.isArray(answer) ? answer.length > 0 : Boolean(answer?.trim());
  }).length;
  return <main className="results-page print-sheet">
    <section className="results-hero">
      <LogoMark className="results-logo" />
      <p className="eyebrow">Before you submit</p><h1>Review your answers</h1>
      <p className="results-lead">You have answered {answered} of {ALL_ITEMS.length} parts. This page shows only your responses—not the answer key. You can return to the exam and make changes.</p>
      <div className="results-actions">
        <button type="button" className="button button-secondary" onClick={onEdit}><Icon name="arrow-left" />Return to Exam</button>
        <button type="button" className="button button-primary" onClick={onConfirm}>Confirm and Submit<Icon name="check" /></button>
      </div>
    </section>
    <section className="detailed-results">
      {EXAM_QUESTIONS.map((question, index) => <article className="result-question" key={question.id}>
        <div className="print-question-heading"><strong>Question {index + 1}</strong></div>
        <div className="result-question-body"><p className="result-instruction">{question.instruction}</p>{question.passage && <div className="result-passage">{question.passage}</div>}
          {question.items.map((item, part) => <section className="result-item" key={item.id}><div className="result-item-top"><span className="sub-label">({["a", "b", "c"][part]})</span><h3>{item.prompt}</h3></div>{item.arabic && <p className="result-arabic" lang="ar" dir="rtl">{item.arabic}</p>}<div className="answer-comparison"><div><span>Your answer</span><strong>{answerText(answers[item.id])}</strong></div><div><span>Marks available</span><strong>{item.marks}</strong></div></div></section>)}
        </div>
      </article>)}
    </section>
  </main>;
}
