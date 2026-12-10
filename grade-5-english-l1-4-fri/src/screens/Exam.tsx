import QuestionCard from "@/components/QuestionCard";
import { SoundToggle, TopBar } from "@/components/ui";
import { EXAM_QUESTIONS } from "@/exam/content";
import { isAnswerComplete } from "@/exam/grading";
import type { ExamState } from "@/exam/storage";
import type { AnswerValue } from "@/exam/types";
import { setAnswer, saveState } from "@/exam/storage";
import { useCallback } from "react";

export default function Exam({ state, onChange, onFinish }: { state: ExamState; onChange: (s: ExamState) => void; onFinish: () => void }) {
  const update = useCallback(
    (fn: (s: ExamState) => ExamState) => {
      const next = fn(state);
      saveState(next);
      onChange(next);
    },
    [state, onChange],
  );

  const onAnswer = useCallback((subId: string, value: AnswerValue | undefined) => update((s) => ({ ...s, answers: setAnswer(s.answers, subId, value) })), [update]);

  const go = useCallback(
    (i: number) => {
      update((s) => ({ ...s, current: Math.max(0, Math.min(EXAM_QUESTIONS.length - 1, i)) }));
      if (typeof window !== "undefined") window.scrollTo({ top: 0, behavior: "smooth" });
    },
    [update],
  );

  const total = EXAM_QUESTIONS.length;
  const idx = Math.min(state.current, total - 1);
  const q = EXAM_QUESTIONS[idx];
  const statuses = EXAM_QUESTIONS.map((x) => isAnswerComplete(x, state.answers));
  const doneCount = statuses.filter((s) => s.answered === s.total).length;
  const here = statuses[idx];

  return (
    <>
      <TopBar>
        <span className="pill">
          Student: <bdi>{state.studentName}</bdi>
        </span>
        <SoundToggle />
      </TopBar>
      <main className="container container-wide">
        <div className="card" style={{ marginBottom: 16 }}>
          <div style={{ display: "flex", justifyContent: "space-between", gap: 10, flexWrap: "wrap", marginBottom: 8, fontWeight: 800 }}>
            <span>
              Question {idx + 1} of {total}
            </span>
            <span className="muted">
              {doneCount} of {total} questions answered
            </span>
          </div>
          <div className="progress-track" role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={doneCount} aria-label="Questions answered">
            <div className="progress-fill" style={{ width: `${(doneCount / total) * 100}%` }} />
          </div>
        </div>

        <div className="exam-layout">
          <div>
            <QuestionCard q={q} index={idx} answers={state.answers} onAnswer={onAnswer} />
            <div style={{ marginTop: 12 }}>
              {here.answered === here.total ? (
                <span className="pill pill-green">Answered</span>
              ) : here.answered === 0 ? (
                <span className="pill">Unanswered</span>
              ) : (
                <span className="pill pill-warm">
                  {here.answered} of {here.total} parts answered
                </span>
              )}
            </div>
            <div className="exam-nav">
              <button className="btn btn-outline" onClick={() => go(idx - 1)} disabled={idx === 0}>
                ← Previous
              </button>
              <button className="btn btn-primary" onClick={() => go(idx + 1)} disabled={idx === total - 1}>
                Next →
              </button>
            </div>
          </div>

          <aside className="card side-panel" aria-label="Question navigator">
            <h3>All questions</h3>
            <div className="nav-grid" style={{ marginTop: 12 }}>
              {EXAM_QUESTIONS.map((x, i) => {
                const st = statuses[i];
                const cls = st.answered === st.total ? "done" : st.answered > 0 ? "partial" : "";
                const label = st.answered === st.total ? "answered" : st.answered > 0 ? "partly answered" : "unanswered";
                return (
                  <button key={x.id} className={`nav-dot ${cls} ${i === idx ? "current" : ""}`} onClick={() => go(i)} aria-label={`Question ${i + 1}, ${label}`} aria-current={i === idx ? "step" : undefined}>
                    {i + 1}
                  </button>
                );
              })}
            </div>
            <div className="legend">
              <span>
                <i style={{ background: "#e9f5ef", borderColor: "#85bfa5" }} />
                Answered
              </span>
              <span>
                <i style={{ background: "#fdf6e3", borderColor: "#f2c66d" }} />
                Partly answered
              </span>
              <span>
                <i />
                Unanswered
              </span>
            </div>
            <button className="btn btn-green submit-btn" onClick={onFinish}>
              Review and Submit
            </button>
          </aside>
        </div>
      </main>
    </>
  );
}
