import { useMemo, useState } from "react";
import { ArrowRight, Download, Trophy } from "@/components/Icons";
import { ExamReview } from "@/components/Review";
import {
  formatPercentage,
  gradeExam,
  type Answers,
} from "@/data/exam";
import {
  buildResultReport,
  downloadTextFile,
  resultReportFilename,
} from "@/lib/report";
import { lessonTotals } from "@/lib/lessons";

type ResultsViewProps = {
  name: string;
  answers: Answers;
  onNewExam: () => void;
  sheetsStatus: "idle" | "sending" | "success" | "failed";
  onResend: () => void;
};

/**
 * Post-submission results: score summary, results for every main question and
 * a full review of all sixty branches with the student's answers, the correct
 * answers and explanations. No timing information is shown.
 */
export function ResultsView({ name, answers, onNewExam, sheetsStatus, onResend }: ResultsViewProps) {
  const result = useMemo(() => gradeExam(answers), [answers]);
  const [downloadNote, setDownloadNote] = useState("");

  const percentLabel = formatPercentage(result.percentage);
  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - result.percentage / 100);

  const handleDownload = () => {
    const filename = resultReportFilename(name);
    const text = buildResultReport(name, answers);
    downloadTextFile(filename, text);
    setDownloadNote(`Your report has been downloaded as “${filename}”.`);
  };

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
      <section className="card results-hero p-5 sm:p-7">
        <div className="grid items-center gap-6 lg:grid-cols-[minmax(0,1fr)_auto]">
          <div>
            <p className="eyebrow">
              <Trophy className="h-4 w-4 text-coral" /> Exam complete
            </p>
            <h1 className="mt-2 font-display text-3xl font-extrabold leading-tight sm:text-4xl lg:text-5xl">
              Well done, {name}!
            </h1>
            <p className="mt-3 max-w-2xl text-base font-semibold leading-relaxed text-ink-soft sm:text-lg">
              You have finished all 20 questions. Here is your result, question
              by question and part by part.
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <button
                type="button"
                className="btn btn-primary"
                onClick={handleDownload}
              >
                <Download className="h-5 w-5" /> Download TXT Report
              </button>
              <button
                type="button"
                className="btn btn-ghost"
                onClick={onNewExam}
              >
                Start a New Exam <ArrowRight className="h-5 w-5" />
              </button>
            </div>
            <p role="status" className="mt-3 text-sm font-bold text-teal-dark">Google Sheets: {sheetsStatus === "success" ? "Sent" : sheetsStatus === "failed" ? "Pending — not confirmed" : sheetsStatus === "sending" ? "Sending…" : "No pending retry (delivery status unavailable)"}</p>
            {sheetsStatus !== "success" ? <button type="button" onClick={onResend} disabled={sheetsStatus === "sending"} className="btn btn-ghost mt-2">Retry Sheets submission</button> : null}
            {downloadNote ? (
              <p role="status" className="mt-3 text-sm font-bold text-teal-dark">
                {downloadNote}
              </p>
            ) : null}
          </div>

          <div
            className="score-ring-wrap mx-auto"
            role="img"
            aria-label={`Total score ${result.score} out of ${result.total}, ${percentLabel}`}
          >
            <svg viewBox="0 0 140 140" className="h-40 w-40 sm:h-44 sm:w-44" aria-hidden="true">
              <circle
                cx="70"
                cy="70"
                r={radius}
                fill="none"
                stroke="#F0E6D6"
                strokeWidth="14"
              />
              <circle
                cx="70"
                cy="70"
                r={radius}
                fill="none"
                stroke="var(--color-coral)"
                strokeWidth="14"
                strokeLinecap="round"
                strokeDasharray={`${circumference} ${circumference}`}
                strokeDashoffset={dashOffset}
                transform="rotate(-90 70 70)"
              />
              <text
                x="70"
                y="68"
                textAnchor="middle"
                fontFamily="var(--font-display)"
                fontSize="30"
                fontWeight="800"
                fill="var(--color-ink)"
              >
                {percentLabel}
              </text>
              <text
                x="70"
                y="90"
                textAnchor="middle"
                fontFamily="var(--font-body)"
                fontSize="12"
                fontWeight="700"
                fill="var(--color-ink-soft)"
              >
                {result.score} / {result.total} marks
              </text>
            </svg>
          </div>
        </div>
      </section>

      <section
        className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5"
        aria-label="Score summary"
      >
        <div className="stat-card stat-neutral">
          <p className="stat-label">Total score</p>
          <p className="stat-value">
            {result.score}
            <span className="stat-unit"> / {result.total}</span>
          </p>
        </div>
        <div className="stat-card stat-neutral">
          <p className="stat-label">Percentage</p>
          <p className="stat-value">{percentLabel}</p>
        </div>
        <div className="stat-card stat-good">
          <p className="stat-label">Correct answers</p>
          <p className="stat-value">{result.correct}</p>
        </div>
        <div className="stat-card stat-bad">
          <p className="stat-label">Incorrect answers</p>
          <p className="stat-value">{result.incorrect}</p>
        </div>
        <div className="stat-card stat-neutral">
          <p className="stat-label">Unanswered parts</p>
          <p className="stat-value">{result.unanswered}</p>
        </div>
      </section>

      <section className="card mt-5 p-4 sm:p-5" aria-labelledby="lesson-totals-title">
        <h2 id="lesson-totals-title" className="font-display text-xl font-extrabold">Lesson marks</h2>
        <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {lessonTotals(result).map((lesson) => <div key={lesson.title} className="stat-card stat-neutral text-center"><p className="stat-label">{lesson.title}</p><p className="stat-value">{lesson.awarded}<span className="stat-unit"> / {lesson.max}</span></p></div>)}
        </div>
        <p className="mt-2 text-xs font-semibold text-ink-soft">Marks are attributed to one source lesson per part. Lesson overlap: 0.</p>
      </section>

      <section className="mt-8" aria-labelledby="question-results-title">
        <p className="eyebrow">Results by question</p>
        <div className="flex flex-wrap items-end justify-between gap-2">
          <h2
            id="question-results-title"
            className="font-display text-2xl font-extrabold sm:text-3xl"
          >
            Your 20 questions
          </h2>
          <p className="text-sm font-semibold text-ink-soft">
            Select a question to jump to its review.
          </p>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {result.questions.map((item) => (
            <a
              key={item.question.id}
              href={`#review-${item.question.id}`}
              className="q-summary"
              aria-label={`Question ${item.question.number}: ${item.score} out of ${item.maxScore}. Jump to the review of this question.`}
            >
              <span className="flex items-center justify-between gap-2">
                <span className="font-display text-lg font-extrabold">
                  Question {item.question.number}
                </span>
                <span className="score-chip">
                  {item.score} / {item.maxScore}
                </span>
              </span>
              <span className="seg-row" aria-hidden="true">
                {item.branches.map(({ branch, grade }) => (
                  <span
                    key={branch.id}
                    className={`seg ${grade.status}`}
                  />
                ))}
              </span>
            </a>
          ))}
        </div>
      </section>

      <section className="mt-8" aria-labelledby="full-review-title">
        <p className="eyebrow">Full review</p>
        <h2
          id="full-review-title"
          className="font-display text-2xl font-extrabold sm:text-3xl"
        >
          All 60 parts
        </h2>
        <p className="mt-2 max-w-3xl text-base font-semibold leading-relaxed text-ink-soft">
          Every part below shows your answer, the correct answer and an
          explanation. Green marks a correct answer, red marks an incorrect
          answer and grey marks a part you did not answer.
        </p>
        <div className="mt-4">
          <ExamReview result={result} />
        </div>
      </section>
    </main>
  );
}
