import { ArabicText, SoundToggle, TopBar } from "@/components/ui";
import { EXAM_QUESTIONS } from "@/exam/content";
import { answerText, isAnswerComplete } from "@/exam/grading";
import type { ExamState } from "@/exam/storage";

export default function Review({ state, onBackToQuestion, onSubmit, onBack }: { state: ExamState; onBackToQuestion: (index: number) => void; onSubmit: () => void; onBack: () => void }) {
  const statuses = EXAM_QUESTIONS.map((x) => isAnswerComplete(x, state.answers));
  const totalParts = statuses.reduce((a, s) => a + s.total, 0);
  const answeredParts = statuses.reduce((a, s) => a + s.answered, 0);
  const unanswered = totalParts - answeredParts;

  return (
    <>
      <TopBar>
        <span className="pill">
          Student: <bdi>{state.studentName}</bdi>
        </span>
        <SoundToggle />
      </TopBar>
      <main className="container container-wide">
        <div className="card">
          <h1>Review your answers</h1>
          <p className="muted" style={{ marginTop: 6 }}>
            Check your answers before you submit. Tap any question to go back and change it.
          </p>
          <p style={{ marginTop: 10, fontWeight: 800 }}>
            {answeredParts} of {totalParts} parts answered
            {unanswered > 0 && <span style={{ color: "#8f3b58" }}> — {unanswered} part{unanswered === 1 ? "" : "s"} still unanswered</span>}
          </p>
        </div>

        {EXAM_QUESTIONS.map((q, i) => {
          const st = statuses[i];
          return (
            <section className="card" key={q.id} style={{ marginTop: 16 }} aria-labelledby={`review-q-${q.id}`}>
              <div style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
                <div className="q-num" aria-hidden="true">
                  {i + 1}
                </div>
                <div style={{ flex: 1, minWidth: 200 }}>
                  <h2 id={`review-q-${q.id}`} style={{ fontSize: "1.2rem" }}>
                    {q.title}
                  </h2>
                </div>
                {st.answered === st.total ? (
                  <span className="pill pill-green">Answered</span>
                ) : st.answered === 0 ? (
                  <span className="pill">Unanswered</span>
                ) : (
                  <span className="pill pill-warm">
                    {st.answered} of {st.total} parts answered
                  </span>
                )}
                <button className="btn btn-outline btn-sm" onClick={() => onBackToQuestion(i)}>
                  Edit
                </button>
              </div>
              <div style={{ marginTop: 12 }}>
                {q.subs.map((s, j) => {
                  const value = state.answers[s.id];
                  const given = answerText(s, value);
                  const label = s.arabic ? String(j + 1) : String.fromCharCode(97 + j);
                  return (
                    <div className="res-sub" key={s.id}>
                      <div style={{ display: "flex", gap: 10, alignItems: "flex-start", flexWrap: "wrap" }}>
                        <span className="sub-letter">{label}</span>
                        <span style={{ flex: 1, minWidth: 180, fontWeight: 700 }}>
                          {s.arabic ? <ArabicText text={s.prompt} /> : <span className="ltr">{s.prompt}</span>}
                        </span>
                      </div>
                      <div className="res-row">
                        <span className="k">Your answer</span>
                        <span className="ltr">{given || <em className="muted">No answer</em>}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          );
        })}

        <div className="card" style={{ marginTop: 20, textAlign: "center" }}>
          <h2>Ready to submit?</h2>
          <p className="muted" style={{ marginTop: 6 }}>
            After you press Submit Exam, your answers are final and your score will be shown.
          </p>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 14, justifyContent: "center" }}>
            <button className="btn btn-outline" onClick={onBack}>
              ← Back to the exam
            </button>
            <button className="btn btn-green" onClick={onSubmit}>
              Submit Exam
            </button>
          </div>
        </div>
      </main>
    </>
  );
}
