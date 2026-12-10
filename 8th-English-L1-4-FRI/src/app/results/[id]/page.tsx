import Link from "next/link";
import { Fragment } from "react";
import { notFound } from "next/navigation";
import { ContactStrip } from "@/components/contact-strip";
import { CheckIcon, CompassIcon, DownloadIcon } from "@/components/icons";
import { PrintButton } from "@/components/print-button";
import { examQuestions, formatSubmittedAnswer, getCorrectAnswer, totalExamMarks } from "@/exam";
import { scoreDescription } from "@/exam/grading";
import { getAttempt } from "@/server/attempts";

export const dynamic = "force-dynamic";

function marks(value: number) {
  return Number.isInteger(value) ? String(value) : value.toFixed(2).replace(/0$/, "");
}

export default async function ResultsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const attempt = await getAttempt(id);
  if (!attempt) notFound();
  const { result } = attempt;
  const partialCount = result.questionResults.flatMap((question) => question.parts)
    .filter((part) => part.answered && part.score > 0 && !part.fullCredit).length;

  return (
    <main className="results-page">
      <ContactStrip placement="top" />
      <header className="results-nav">
        <Link href="/" className="brand-mark"><CompassIcon width={26} height={26} /><span>Grade 8 <i>English</i></span></Link>
        <div className="results-actions">
          <PrintButton label="Print results" />
          <a className="button button-primary" href={`/api/attempts/${attempt.id}/report`} download>
            <DownloadIcon width={18} height={18} /> Download TXT report
          </a>
        </div>
      </header>

      <section className="results-hero">
        <div className="results-heading">
          <p className="eyebrow">Submission complete</p>
          <h1>Your results,<br /><em>{attempt.studentName}.</em></h1>
          <p>{scoreDescription(result.percentage)} Review each explanation below to understand the marking.</p>
        </div>
        <div className="score-dial" style={{ "--score": `${result.percentage * 3.6}deg` } as React.CSSProperties}>
          <div><strong>{marks(result.score)}</strong><span>out of {totalExamMarks}</span><i>{marks(result.percentage)}%</i></div>
        </div>
      </section>

      <section className="result-metrics" aria-label="Result summary">
        <article><span>Correct answers</span><strong>{result.correctCount}</strong><p>Fully correct sub-questions</p></article>
        <article><span>Incorrect answers</span><strong>{result.incorrectCount}</strong><p>Attempted without full credit</p></article>
        <article><span>Unanswered questions</span><strong>{result.unansweredCount}</strong><p>Sub-questions left blank</p></article>
        <article><span>Partial marks</span><strong>{partialCount}</strong><p>Parts receiving partial credit</p></article>
      </section>

      <section className="review-section">
        <div className="review-heading"><p className="eyebrow">Answer review</p><h2>Every question, every mark.</h2><p>Open a question to compare your response with the correct answer and read its explanation.</p></div>
        <div className="review-list">
          {examQuestions.map((question, questionIndex) => {
            const questionResult = result.questionResults.find((item) => item.questionId === question.id);
            if (!questionResult) return null;
            return (
              <details className="review-question" key={question.id} open={questionIndex === 0}>
                <summary>
                  <span className="review-number">{String(questionIndex + 1).padStart(2, "0")}</span>
                  <span className="review-title"><strong>{question.title}</strong><small>{questionResult.answeredParts} of {questionResult.totalParts} parts answered</small></span>
                  <span className="review-score">{marks(questionResult.score)} <i>/ {question.marks}</i></span>
                </summary>
                <div className="review-body">
                  {question.context && <div className="review-context"><strong>{question.context.heading}</strong>{question.context.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}</div>}
                  {question.parts.map((part, partIndex) => {
                    const partResult = questionResult.parts.find((item) => item.partId === part.id);
                    if (!partResult) return null;
                    const partial = partResult.score > 0 && !partResult.fullCredit;
                    const segment = question.segments?.find((item) => item.startPartId === part.id);
                    return (
                      <Fragment key={part.id}>
                      {segment && <section className="review-segment"><span>Integrated lesson section</span><h2>{segment.title}</h2><p>{segment.instruction}</p>{segment.context && <div className="review-context"><strong>{segment.context.heading}</strong>{segment.context.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}</div>}</section>}
                      <article className="review-part">
                        <div className="review-part-top">
                          <span>Part {questionIndex + 1}.{partIndex + 1}</span>
                          <span className={`credit-label${partResult.fullCredit ? " full" : partial ? " partial" : ""}`}>
                            {partResult.fullCredit ? <CheckIcon width={14} height={14} /> : null}
                            {!partResult.answered ? "Unanswered" : partResult.fullCredit ? "Full credit" : partial ? "Partial credit" : "No credit"}
                          </span>
                          <strong>{marks(partResult.score)} / {part.marks} {part.marks === 1 ? "mark" : "marks"}</strong>
                        </div>
                        {part.arabicPrompt && <div className="arabic-prompt review-arabic" dir="rtl" lang="ar">{part.arabicPrompt}</div>}
                        <h3>{part.prompt}</h3>
                        <div className="answer-comparison">
                          <div><span>Your answer</span><p className={!partResult.answered ? "muted-answer" : ""}>{formatSubmittedAnswer(part, partResult.submitted)}</p></div>
                          <div><span>Correct answer</span><p>{getCorrectAnswer(part)}</p></div>
                        </div>
                        <div className="explanation"><span>Explanation</span><p>{part.explanation}</p></div>
                        {partial && <p className="partial-note">Partial marks awarded: {marks(partResult.score)} of {part.marks}. The relevant accepted ideas received credit.</p>}
                      </article>
                      </Fragment>
                    );
                  })}
                </div>
              </details>
            );
          })}
        </div>
      </section>
      <ContactStrip />
    </main>
  );
}
