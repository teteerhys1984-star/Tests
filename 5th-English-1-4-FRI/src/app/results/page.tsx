"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import ResultDetail from "@/components/ResultDetail";
import { StarIcon, TopBar } from "@/components/ui";
import { EXAM_QUESTIONS } from "@/exam/content";
import { fmt, performanceText } from "@/exam/grading";
import { gradeExam } from "@/exam/grading";
import { buildReportText, downloadTextFile, reportFileName } from "@/exam/report";
import { clearState, loadState } from "@/exam/storage";
import type { ExamResult, QuestionMeta, SubKey } from "@/exam/types";

interface Loaded {
  name: string;
  result: ExamResult;
  keys: Record<string, SubKey>;
  meta: Record<string, QuestionMeta>;
}

export default function ResultsPage() {
  const router = useRouter();
  const [data, setData] = useState<Loaded | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const s = loadState();
    if (!s) {
      router.replace("/");
      return;
    }
    if (s.phase !== "submitted") {
      router.replace("/exam");
      return;
    }
    // The answer key is only loaded now, after the exam has been submitted.
    import("@/exam/keys")
      .then((k) => {
        setData({ name: s.studentName, result: gradeExam(k.KEYS, s.answers), keys: k.KEYS, meta: k.META });
      })
      .catch(() => setFailed(true));
  }, [router]);

  if (failed) {
    return (
      <>
        <TopBar />
        <main className="container">
          <p className="error-text">The results could not be loaded. Please refresh the page.</p>
        </main>
      </>
    );
  }
  if (!data) {
    return (
      <>
        <TopBar />
        <main className="container">
          <p className="muted">Calculating your results…</p>
        </main>
      </>
    );
  }

  const { result, name, keys, meta } = data;
  const perf = performanceText(result.percentage);
  const rules: Record<string, string[]> = Object.fromEntries(Object.entries(meta).map(([id, m]) => [id, m.rules]));

  function download() {
    downloadTextFile(reportFileName(name), buildReportText(name, result, keys, rules));
  }
  function print() {
    document.body.dataset.print = "report";
    window.print();
  }
  function again() {
    clearState();
    router.push("/");
  }

  return (
    <>
      <TopBar />
      <main className="container">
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
                Well done, <bdi>{name}</bdi>!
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
            <button className="btn btn-outline" onClick={again}>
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
          <ResultDetail result={result} keys={keys} meta={meta} />
        </div>

        <div className="print-only print-report print-doc">
          <h1>English Exam – Grade 5: Results Report</h1>
          <p>
            Student Name: <b>{name}</b>
          </p>
          <p>
            Final Score: <b>{fmt(result.total)} / {result.max}</b> ({result.percentage}%) – Correct: {result.correct}, Incorrect: {result.incorrect}, Unanswered: {result.unanswered}
          </p>
          <ResultDetail result={result} keys={keys} meta={meta} flat />
        </div>
      </main>
    </>
  );
}
