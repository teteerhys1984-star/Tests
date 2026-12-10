import { useEffect, useState } from "react";
import ResultDetail from "@/components/ResultDetail";
import { StarIcon, TopBar } from "@/components/ui";
import { EXAM_QUESTIONS } from "@/exam/content";
import { fmt, performanceText, gradeExam } from "@/exam/grading";
import { KEYS, META } from "@/exam/keys";
import { buildReportText, downloadTextFile, reportFileName, type ReportTiming } from "@/exam/report";
import type { ExamState } from "@/exam/storage";
import { loadLastSendStatus, type SendStatus } from "@/exam/submission";

export default function Results({ state, sendStatus, onResend, onNewExam }: { state: ExamState; sendStatus: SendStatus; onResend: () => Promise<boolean>; onNewExam: () => void }) {
  const [status, setStatus] = useState<SendStatus>(sendStatus);
  const [resending, setResending] = useState(false);

  useEffect(() => {
    setStatus(sendStatus === "idle" ? loadLastSendStatus() : sendStatus);
  }, [sendStatus]);

  const result = gradeExam(KEYS, state.answers);
  const perf = performanceText(result.percentage);
  const rules: Record<string, string[]> = Object.fromEntries(Object.entries(META).map(([id, m]) => [id, m.rules]));
  const timing: ReportTiming = { startAt: new Date(state.startAt), submitAt: new Date(state.submitAt ?? Date.now()) };

  function download() {
    downloadTextFile(reportFileName(state.studentName), buildReportText(state.studentName, result, KEYS, rules, timing));
  }
  function print() {
    document.body.dataset.print = "report";
    window.print();
  }
  async function resend() {
    setResending(true);
    try {
      const ok = await onResend();
      setStatus(ok ? "success" : "failed");
    } finally {
      setResending(false);
    }
  }

  return (
    <>
      <TopBar />
      <main className="container">
        <div className="card screen-only" role="status" aria-live="polite" style={{ marginBottom: 16, borderColor: status === "success" ? "#cfe6da" : status === "failed" ? "#f4d3de" : "#e3e9f2" }}>
          {status === "sending" && (
            <p style={{ fontWeight: 700 }}>Sending your results to the school system (Google Sheets)… Keep this page open for a few seconds.</p>
          )}
          {status === "success" && (
            <p className="success-text">Your answers were received by the school system (Google Sheets). No further action is needed.</p>
          )}
          {status === "failed" && (
            <div>
              <p className="error-text" style={{ marginTop: 0 }}>
                We could not reach Google Sheets. Your answers are saved on this device and will be retried automatically the next time the exam is opened.
              </p>
              <button className="btn btn-primary btn-sm" style={{ marginTop: 10 }} onClick={() => void resend()} disabled={resending}>
                {resending ? "Sending…" : "Resend Now"}
              </button>
            </div>
          )}
          {status === "idle" && (
            <p className="muted small">Results are always stored on this device. If the school system could not be reached, the exam retries automatically next time it opens.</p>
          )}
        </div>

        <div className="card screen-only">
          <div className="score-hero">
            <div className="score-ring" style={{ borderColor: result.percentage >= 50 ? "#cfe6da" : "#f4d3de" }}>
              <div className="score-ring-inner">
                <div className="score-big">{fmt(result.total)}</div>
                <div className="muted" style={{ fontWeight: 800 }}>
                  out of {result.max}
                </div>
              </div>
            </div>
            <div>
              <span className="pill pill-warm">
                <StarIcon size={16} /> {perf.label}
              </span>
              <h1 style={{ marginTop: 10 }}>
                Well done, <bdi>{state.studentName}</bdi>!
              </h1>
              <p style={{ marginTop: 6 }}>{perf.text}</p>
              <p className="muted" style={{ marginTop: 6, fontWeight: 700 }}>
                Final score: {fmt(result.total)} / {result.max} &nbsp;•&nbsp; {result.percentage}%
              </p>
            </div>
          </div>

          <div className="stat-grid" style={{ marginTop: 20 }}>
            <div className="stat">
              <b style={{ color: "#2d6a4c" }}>{result.correct}</b>
              <span className="muted small">Correct answers</span>
            </div>
            <div className="stat">
              <b style={{ color: "#8f3b58" }}>{result.incorrect}</b>
              <span className="muted small">Incorrect answers</span>
            </div>
            <div className="stat">
              <b>{result.unanswered}</b>
              <span className="muted small">Unanswered</span>
            </div>
            <div className="stat">
              <b>{result.percentage}%</b>
              <span className="muted small">Percentage</span>
            </div>
          </div>
          <p className="muted small" style={{ marginTop: 10 }}>
            These counts are for the {result.subCount} parts (a, b, c …) of the exam. Partly correct answers are counted as incorrect but they earn partial marks.
          </p>

          <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 16 }}>
            <button className="btn btn-primary" onClick={download}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M12 3v12m0 0l-4-4m4 4l4-4M4 21h16" />
              </svg>
              Download TXT Report
            </button>
            <button className="btn btn-outline" onClick={print}>
              Print Report
            </button>
            <button className="btn btn-outline" onClick={onNewExam}>
              Start a New Exam
            </button>
          </div>
        </div>

        <div className="card screen-only">
          <h2>Score for each question</h2>
          <div className="table-wrap" style={{ marginTop: 12 }}>
            <table className="t">
              <thead>
                <tr>
                  <th>No.</th>
                  <th>Question</th>
                  <th>Score</th>
                </tr>
              </thead>
              <tbody>
                {EXAM_QUESTIONS.map((q, i) => (
                  <tr key={q.id}>
                    <td>{i + 1}</td>
                    <td>{q.title}</td>
                    <td>
                      {fmt(result.questions[i].earned)} / {result.questions[i].max}
                    </td>
                  </tr>
                ))}
                <tr>
                  <td />
                  <td>
                    <b>Total</b>
                  </td>
                  <td>
                    <b>
                      {fmt(result.total)} / {result.max}
                    </b>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <div className="screen-only" style={{ marginTop: 20 }}>
          <h2>Your answers, correct answers and explanations</h2>
          <p className="muted small" style={{ marginTop: 4 }}>
            Tap a question to open it.
          </p>
          <ResultDetail result={result} keys={KEYS} meta={META} />
        </div>

        <div className="print-only print-report print-doc">
          <h1>{`Grade 5 English L1-4-FRI`}: Results Report</h1>
          <p>
            Student Name: <b>{state.studentName}</b>
          </p>
          <p>
            Final Score: <b>{fmt(result.total)} / {result.max}</b> ({result.percentage}%) – Correct: {result.correct}, Incorrect: {result.incorrect}, Unanswered: {result.unanswered}
          </p>
          <ResultDetail result={result} keys={KEYS} meta={META} flat />
        </div>
      </main>
    </>
  );
}
