import { useState } from "react";
import { answerText } from "../exam/scoring";
import type { Evaluation } from "../exam/types";
import { Icon, LogoMark } from "./Decor";
import { lessonTotals } from "../exam/lessons";

type Props = {
  studentName: string;
  evaluation: Evaluation;
  onDownload?: () => void;
  onRestart?: () => void;
  compactActions?: boolean;
};

export function Results({ studentName, evaluation, onDownload, onRestart, compactActions = false }: Props) {
  const [expanded, setExpanded] = useState<Set<number>>(() => new Set(evaluation.questions.map((question) => question.questionNumber)));
  const allExpanded = expanded.size === evaluation.questions.length;

  const toggleQuestion = (number: number) => {
    setExpanded((current) => {
      const next = new Set(current);
      if (next.has(number)) next.delete(number);
      else next.add(number);
      return next;
    });
  };

  return (
    <main className="results-page print-sheet" id="student-results">
      <section className="results-hero">
        <div className="results-confetti" aria-hidden="true"><i /><i /><i /><i /><i /><i /></div>
        <LogoMark className="results-logo" />
        <p className="eyebrow">Exam complete</p>
        <h1>Wonderful effort, {studentName}!</h1>
        <p className="results-lead">Your answers have been marked. Review each part and read the explanations to keep learning.</p>
        <div className="score-layout">
          <div className="score-ring" style={{ "--score": `${evaluation.percentage * 3.6}deg` } as React.CSSProperties}>
            <div><strong>{evaluation.percentage}%</strong><span>Percentage</span></div>
          </div>
          <div className="final-score"><span>Final score</span><strong>{evaluation.score}<small> / {evaluation.maximum}</small></strong><p>{evaluation.correct} fully correct out of 60 items</p></div>
        </div>
        <div className="result-stats">
          <div className="stat-correct"><span>Correct answers</span><strong>{evaluation.correct}</strong></div>
          <div className="stat-incorrect"><span>Incorrect answers</span><strong>{evaluation.incorrect}</strong></div>
          <div className="stat-unanswered"><span>Unanswered items</span><strong>{evaluation.unanswered}</strong></div>
          <div className="stat-partial"><span>Partial credit</span><strong>{evaluation.partial}</strong></div>
        </div>
        <section className="results-lessons" aria-label="Marks by lesson"><h2>Marks by lesson</h2><div>{lessonTotals(evaluation).map((lesson) => <p key={lesson.title}><span>{lesson.title}</span><strong>{lesson.awarded} / {lesson.max}</strong></p>)}</div></section>
        {(onDownload || onRestart) && (
          <div className={`results-actions no-print ${compactActions ? "compact" : ""}`}>
            {onDownload && <button type="button" className="button button-primary" onClick={onDownload}><Icon name="download" />Download Student Report</button>}
            <button type="button" className="button button-secondary" onClick={() => window.print()}><Icon name="print" />Print Results</button>
            {onRestart && <button type="button" className="button button-quiet" onClick={onRestart}>Start a New Attempt</button>}
          </div>
        )}
      </section>

      <section className="detailed-results">
        <div className="results-section-heading no-print">
          <div><p className="eyebrow">Answer review</p><h2>All 20 questions and 60 parts</h2></div>
          <button
            type="button"
            className="button button-small button-secondary"
            onClick={() => setExpanded(allExpanded ? new Set() : new Set(evaluation.questions.map((question) => question.questionNumber)))}
          >
            {allExpanded ? "Collapse all" : "Expand all"}<Icon name="chevron" />
          </button>
        </div>
        <div className="print-review-heading"><h2>Question-by-question results</h2></div>

        {evaluation.questions.map((questionResult) => {
          const isOpen = expanded.has(questionResult.questionNumber);
          return (
            <article className="result-question" key={questionResult.question.id}>
              <button type="button" className="result-question-heading no-print" onClick={() => toggleQuestion(questionResult.questionNumber)} aria-expanded={isOpen}>
                <span className="result-question-number">{questionResult.questionNumber}</span>
                <span className="result-question-title"><strong>Question {questionResult.questionNumber}</strong><small>{questionResult.question.instruction}</small></span>
                <span className="question-mark-total">{questionResult.awarded} / {questionResult.maximum} marks</span>
                <Icon name="chevron" className={isOpen ? "rotated" : ""} />
              </button>
              <div className="print-question-heading">
                <strong>Question {questionResult.questionNumber}</strong><span>{questionResult.awarded} / {questionResult.maximum} marks</span>
              </div>
              <div className="print-result-context">
                <p>{questionResult.question.instruction}</p>
                {questionResult.question.passage && <p>{questionResult.question.passage}</p>}
              </div>
              {isOpen && (
                <div className="result-question-body">
                  <p className="result-instruction">{questionResult.question.instruction}</p>
                  {questionResult.question.passage && <div className="result-passage">{questionResult.question.passage}</div>}
                  {questionResult.items.map((result) => (
                    <section className={`result-item result-${result.status}`} key={result.item.id}>
                      <div className="result-item-top">
                        <span className="sub-label">({result.subLabel})</span>
                        <h3>{result.item.prompt.replace(/^\([abc]\)\s*/, "")}</h3>
                        <span className={`status-badge status-${result.status}`}>
                          {result.status === "correct" && <Icon name="check" />}
                          {result.status === "correct" ? "Correct" : result.status === "partial" ? "Partial credit" : result.status === "unanswered" ? "Unanswered" : "Incorrect"}
                        </span>
                      </div>
                      {result.item.arabic && <div className="result-arabic" lang="ar" dir="rtl">{result.item.arabic}</div>}
                      <div className="answer-comparison">
                        <div><span>Your answer</span><strong className={!result.answered ? "muted" : ""}>{answerText(result.value)}</strong></div>
                        <div><span>Correct answer</span><strong>{result.item.answer}</strong></div>
                      </div>
                      {!!result.item.accepted?.length && <p className="accepted-line"><strong>Also accepted:</strong> {result.item.accepted.filter((answer) => answer.toLowerCase() !== result.item.answer.toLowerCase()).join(" · ")}</p>}
                      <div className="explanation-box"><span>Why?</span><p>{result.item.explanation}</p></div>
                      <div className="marks-line"><strong>Marks awarded: {result.awarded} / {result.item.marks}</strong>{result.item.partialCredit && <span>Partial-credit rule: 1 mark is possible when all words are used and at least half of the correct adjacent word pairs are kept.</span>}</div>
                    </section>
                  ))}
                </div>
              )}
              <div className="print-result-items">
                {questionResult.items.map((result) => (
                  <section key={result.item.id}>
                    <h3>({result.subLabel}) {result.item.prompt.replace(/^\([abc]\)\s*/, "")}</h3>
                    {result.item.arabic && <p lang="ar" dir="rtl">{result.item.arabic}</p>}
                    <p><strong>Your answer:</strong> {answerText(result.value)}</p>
                    <p><strong>Correct answer:</strong> {result.item.answer}</p>
                    {!!result.item.accepted?.length && <p><strong>Also accepted:</strong> {result.item.accepted.filter((answer) => answer.toLowerCase() !== result.item.answer.toLowerCase()).join(" · ")}</p>}
                    <p><strong>Explanation:</strong> {result.item.explanation}</p>
                    <p><strong>Marks:</strong> {result.awarded} / {result.item.marks} — {result.status}</p>
                    {result.item.partialCredit && <p><strong>Partial-credit rule:</strong> 1 mark is possible when all words are used and at least half of the correct adjacent word pairs are kept.</p>}
                  </section>
                ))}
              </div>
            </article>
          );
        })}
      </section>
    </main>
  );
}
