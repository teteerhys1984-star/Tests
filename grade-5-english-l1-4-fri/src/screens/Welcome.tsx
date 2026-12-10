import { useState } from "react";
import { HeroArt, SoundToggle, StarIcon, TopBar } from "@/components/ui";
import { EXAM_QUESTIONS } from "@/exam/content";
import { playStartSound } from "@/exam/sound";
import { clearState, loadState, newId, saveState, type ExamState } from "@/exam/storage";
import { EXAM_TITLE } from "@/config";

function validateName(raw: string): string | null {
  const name = raw.trim().replace(/\s+/g, " ");
  if (!name) return "Please enter your name to start the exam.";
  if (name.length < 2) return "Your name must have at least 2 letters.";
  if (name.length > 40) return "Your name must have 40 characters or fewer.";
  if (!/^[\p{L}][\p{L}\p{M}\s'’.-]*$/u.test(name)) return "Please use letters only in your name.";
  if ((name.match(/\p{L}/gu) ?? []).length < 2) return "Your name must have at least 2 letters.";
  return null;
}

export default function Welcome({ onStart, onTeacher, onResume }: { onStart: (state: ExamState) => void; onTeacher: () => void; onResume: (state: ExamState) => void }) {
  const [saved, setSaved] = useState<ExamState | null>(() => loadState());
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  function start(e: React.FormEvent) {
    e.preventDefault();
    const problem = validateName(name);
    if (problem) {
      setError(problem);
      return;
    }
    const state: ExamState = { studentName: name.trim().replace(/\s+/g, " "), answers: {}, current: 0, phase: "inprogress", attemptId: newId(), startAt: Date.now() };
    saveState(state);
    playStartSound();
    onStart(state);
  }

  function startOver() {
    clearState();
    setSaved(null);
    setConfirmReset(false);
    setName("");
  }

  const totalMarks = EXAM_QUESTIONS.reduce((a, q) => a + q.subs.reduce((b, s) => b + s.marks, 0), 0);
  const canResume = saved && (saved.phase === "inprogress" || saved.phase === "review");
  const canViewResults = saved && saved.phase === "submitted";

  return (
    <>
      <TopBar>
        <SoundToggle />
        <button className="btn btn-outline btn-sm" onClick={onTeacher}>
          Teacher Area
        </button>
      </TopBar>
      <main className="container">
        <div className="hero">
          <div>
            <span className="pill pill-warm">
              <StarIcon size={16} /> Grade 5
            </span>
            <h1 style={{ marginTop: 12 }}>{EXAM_TITLE}</h1>
            <p className="muted" style={{ marginTop: 8 }}>
              Show what you know about English. Read each question carefully and do your best.
            </p>
            <div style={{ marginTop: 14, display: "flex", gap: 8, flexWrap: "wrap" }}>
              <span className="pill pill-blue">{EXAM_QUESTIONS.length} questions</span>
              <span className="pill pill-green">{totalMarks} marks</span>
            </div>
          </div>
          <div className="hero-art">
            <HeroArt />
          </div>
        </div>

        <div className="card" style={{ marginTop: 22 }}>
          {canResume ? (
            <div>
              <h2>
                Welcome back, <bdi>{saved.studentName}</bdi>!
              </h2>
              <p className="muted" style={{ marginTop: 6 }}>
                Your answers were saved. You can continue where you stopped.
              </p>
              <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 16 }}>
                <button className="btn btn-primary" onClick={() => onResume(saved)}>
                  {saved.phase === "review" ? "Review Your Answers" : "Continue Exam"}
                </button>
                {confirmReset ? (
                  <button className="btn btn-accent" onClick={startOver}>
                    Yes, delete my answers and start over
                  </button>
                ) : (
                  <button className="btn btn-outline" onClick={() => setConfirmReset(true)}>
                    Start Over
                  </button>
                )}
              </div>
            </div>
          ) : canViewResults ? (
            <div>
              <h2>
                Well done, <bdi>{saved.studentName}</bdi>!
              </h2>
              <p className="muted" style={{ marginTop: 6 }}>
                Your exam has been submitted. You can read your results again or start a new exam.
              </p>
              <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 16 }}>
                <button className="btn btn-primary" onClick={() => onResume(saved)}>
                  View My Results
                </button>
                <button className="btn btn-outline" onClick={startOver}>
                  Start a New Exam
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={start} noValidate>
              <h2>Before you start</h2>
              <div style={{ marginTop: 14 }}>
                <label className="label" htmlFor="student-name">
                  Student Name
                </label>
                <input
                  id="student-name"
                  className="input"
                  type="text"
                  value={name}
                  placeholder="Type your full name"
                  autoComplete="off"
                  maxLength={60}
                  aria-invalid={error ? true : undefined}
                  aria-describedby={error ? "name-error" : undefined}
                  onChange={(e) => {
                    setName(e.target.value);
                    setError(null);
                  }}
                />
                {error && (
                  <p id="name-error" className="error-text" role="alert">
                    {error}
                  </p>
                )}
              </div>
              <button type="submit" className="btn btn-primary" style={{ marginTop: 16, width: "100%" }}>
                Start Exam
              </button>
            </form>
          )}
        </div>

        <div className="card" style={{ marginTop: 16 }}>
          <h3>How the exam works</h3>
          <ol className="how-list">
            <li>
              <span className="how-dot">1</span>
              <span>Answer the {EXAM_QUESTIONS.length} questions. Each question has small parts: a, b, c and so on.</span>
            </li>
            <li>
              <span className="how-dot">2</span>
              <span>Use the Next and Previous buttons, or tap a question number, to move around. You can change your answers at any time.</span>
            </li>
            <li>
              <span className="how-dot">3</span>
              <span>Before submitting, you can review all your answers and go back to fix anything.</span>
            </li>
            <li>
              <span className="how-dot">4</span>
              <span>Your answers are saved automatically on this device. If you close the page, you can come back and continue.</span>
            </li>
            <li>
              <span className="how-dot">5</span>
              <span>When you finish, press Submit Exam to see your score, the correct answers and the explanations.</span>
            </li>
          </ol>
        </div>
      </main>
    </>
  );
}
