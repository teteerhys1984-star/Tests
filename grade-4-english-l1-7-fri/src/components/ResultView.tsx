import type { ExamResult, SubStatus } from "@/exam/types";
import { buildTxtReport, gradeLabel, reportFileName, triggerDownload } from "@/exam/report";
import type { SendStatus } from "@/exam/submit";
import { CheckIcon, DownloadIcon, PrintIcon, RefreshIcon } from "./Icons";

const STATUS_LABELS: Record<SubStatus, string> = {
  correct: "Correct",
  partial: "Partially correct",
  incorrect: "Needs review",
  unanswered: "Unanswered",
};

function encouragement(percentage: number): { title: string; text: string } {
  if (percentage >= 90) return { title: "Excellent work!", text: "You showed a strong understanding across the exam." };
  if (percentage >= 75) return { title: "Great effort!", text: "You did well. Review the parts below to make your English even stronger." };
  if (percentage >= 50) return { title: "Good progress!", text: "You have learned a lot. Use the corrections below to guide your next practice." };
  return { title: "Keep learning!", text: "Every answer helps you learn. Read the explanations carefully and try again when you are ready." };
}

function downloadReport(result: ExamResult) {
  const report = buildTxtReport(result);
  triggerDownload(report, reportFileName(result.studentName));
}

interface Props {
  result: ExamResult;
  onRestart?: () => void;
  compact?: boolean;
  sendStatus?: SendStatus;
  onResend?: () => void;
}

export default function ResultView({ result, onRestart, compact = false, sendStatus, onResend }: Props) {
  const message = encouragement(result.percentage);
  const grade = gradeLabel(result.percentage);

  const sendText =
    sendStatus === "sending" ? "Sending result to teacher..."
    : sendStatus === "success" ? "Result sent to teacher."
    : sendStatus === "failed" ? "Could not send result now. It was saved on this device and will retry automatically."
    : "";

  return (
    <div className={`results-view${compact ? " compact-results" : ""}`} id="student-results">
      <section className="result-hero" aria-labelledby="result-heading">
        <div className="result-hero-copy">
          <span className="eyebrow">Exam complete</span>
          <h1 id="result-heading">{message.title}</h1>
          <p>{message.text}</p>
          <p className="result-student">Student Name: <strong>{result.studentName}</strong></p>
          <p className="result-student" style={{ marginTop: 6 }}>Grade: <strong>{grade}</strong></p>
        </div>
        <div className="score-seal" aria-label={`Final score ${result.score} out of ${result.maxScore}`}>
          <span className="score-number">{result.score}</span>
          <span className="score-total">out of {result.maxScore}</span>
          <span className="score-percent">{result.percentage}%</span>
        </div>
      </section>

      <div className="result-actions no-print">
        <button type="button" className="button button-primary" onClick={() => downloadReport(result)}>
          <DownloadIcon /> Download TXT Report
        </button>
        <button type="button" className="button button-secondary" onClick={() => window.print()}>
          <PrintIcon /> Print Results
        </button>
        {onResend ? (
          <button type="button" className="button button-secondary" onClick={onResend} disabled={sendStatus === "sending"}>
            <RefreshIcon /> {sendStatus === "sending" ? "Sending..." : "Resend Result"}
          </button>
        ) : null}
        {onRestart ? (
          <button type="button" className="button button-quiet" onClick={onRestart}>
            <RefreshIcon /> Take Exam Again
          </button>
        ) : null}
      </div>
      {sendText ? (
        <p className={`teacher-message no-print ${sendStatus === "failed" ? "form-error" : ""}`} role="status" style={{ marginTop: 0, marginBottom: 14 }}>
          {sendText}
        </p>
      ) : null}

      <section className="summary-grid" aria-label="Result summary">
        <div className="summary-stat correct-stat"><span>Correct answers</span><strong>{result.correctCount}</strong><small>fully correct parts</small></div>
        <div className="summary-stat review-stat"><span>Incorrect answers</span><strong>{result.incorrectCount}</strong><small>answered parts to review</small></div>
        <div className="summary-stat partial-stat"><span>Partial marks</span><strong>{result.partialCount}</strong><small>partially correct parts</small></div>
        <div className="summary-stat blank-stat"><span>Unanswered</span><strong>{result.unansweredCount}</strong><small>parts with no answer</small></div>
      </section>

      <section className="detailed-results" aria-labelledby="details-heading">
        <div className="section-heading">
          <span className="eyebrow">Answers and explanations</span>
          <h2 id="details-heading">Your detailed results</h2>
          <p>Compare each answer with the correct answer and read the explanation.</p>
        </div>
        <div className="question-score-strip" aria-label="Score for every main question">
          {result.questionResults.map((question, index) => (
            <a href={`#result-${question.questionId}`} key={question.questionId} className="question-score-link">
              <span>Q{index + 1}</span><strong>{question.score}/{question.maxScore}</strong>
            </a>
          ))}
        </div>

        <div className="result-question-list">
          {result.questionResults.map((question, questionIndex) => (
            <article className="result-question" id={`result-${question.questionId}`} key={question.questionId}>
              <header className="result-question-header">
                <div><span className="question-kicker">Question {questionIndex + 1}</span><h3>{question.title}</h3></div>
                <strong className="main-question-score">{question.score} / {question.maxScore} marks</strong>
              </header>
              <div className="sub-result-list">
                {question.subResults.map((item, itemIndex) => (
                  <div className={`sub-result status-${item.status}`} key={item.id}>
                    <div className="sub-result-top">
                      <span className="part-number">Part {itemIndex + 1}</span>
                      <span className={`status-badge badge-${item.status}`}>
                        {item.status === "correct" ? <CheckIcon /> : null}{STATUS_LABELS[item.status]}
                      </span>
                      <strong>{item.score} / {item.maxScore}</strong>
                    </div>
                    <p className="sub-result-prompt">{item.prompt}</p>
                    <dl className="answer-comparison">
                      <div><dt>Your answer</dt><dd>{item.studentAnswer}</dd></div>
                      <div><dt>Correct answer</dt><dd>{item.correctAnswer}</dd></div>
                    </dl>
                    <p className="explanation"><strong>Explanation:</strong> {item.explanation}</p>
                  </div>
                ))}
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
