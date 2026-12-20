import { useEffect, useMemo, useRef, useState } from "react";
import { ContactFooter, Icon, LearningScene, LogoMark } from "./components/Decor";
import { ExamItem } from "./components/ExamItem";
import { Results } from "./components/Results";
import { TeacherArea } from "./components/TeacherArea";
import { ALL_ITEMS, EXAM_QUESTIONS } from "./exam/data";
import { buildTextReport, evaluateExam, isAnswered } from "./exam/scoring";
import { playExamSound } from "./exam/sound";
import type { AnswerMap, AnswerValue, Attempt, SavedExam } from "./exam/types";
import { EXAM_TITLE, STORAGE_KEYS } from "./config";
import { resendSubmission, retryPending, sendSubmission, type SendStatus } from "./exam/submission";
import { Review } from "./components/Review";

const EXAM_STORAGE_KEY = STORAGE_KEYS.session;
const ATTEMPTS_STORAGE_KEY = STORAGE_KEYS.attempts;
const SOUND_STORAGE_KEY = STORAGE_KEYS.sound;

const emptySavedExam: SavedExam = {
  version: 1,
  started: false,
  name: "",
  answers: {},
  currentQuestion: 0,
  submitted: false,
};

function loadSavedExam(): SavedExam {
  try {
    const raw = localStorage.getItem(EXAM_STORAGE_KEY);
    if (!raw) return emptySavedExam;
    const saved = JSON.parse(raw) as Partial<SavedExam>;
    return {
      version: 1,
      started: Boolean(saved.started || saved.submitted),
      name: typeof saved.name === "string" ? saved.name : "",
      answers: saved.answers && typeof saved.answers === "object" ? saved.answers : {},
      currentQuestion: typeof saved.currentQuestion === "number" ? Math.max(0, Math.min(EXAM_QUESTIONS.length - 1, saved.currentQuestion)) : 0,
      submitted: Boolean(saved.submitted),
      reviewing: Boolean(saved.reviewing),
      startAt: typeof saved.startAt === "string" ? saved.startAt : undefined,
      attemptId: saved.attemptId,
    };
  } catch {
    return emptySavedExam;
  }
}

function loadAttempts(): Attempt[] {
  try {
    const parsed = JSON.parse(localStorage.getItem(ATTEMPTS_STORAGE_KEY) ?? "[]");
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function loadSoundPreference() {
  try { return localStorage.getItem(SOUND_STORAGE_KEY) !== "muted"; } catch { return true; }
}

function SoundControl({ enabled, onToggle }: { enabled: boolean; onToggle: () => void }) {
  return (
    <button type="button" className="icon-button no-print" onClick={onToggle} aria-label={enabled ? "Mute sound effects" : "Unmute sound effects"} title={enabled ? "Mute sound effects" : "Unmute sound effects"}>
      <Icon name={enabled ? "volume" : "volume-off"} />
      <span>{enabled ? "Sound on" : "Sound off"}</span>
    </button>
  );
}

export default function App() {
  const [initial] = useState(loadSavedExam);
  const [view, setView] = useState<"welcome" | "exam" | "review" | "results">(initial.submitted ? "results" : initial.reviewing ? "review" : initial.started ? "exam" : "welcome");
  const [studentName, setStudentName] = useState(initial.name);
  const [answers, setAnswers] = useState<AnswerMap>(initial.answers);
  const [currentQuestion, setCurrentQuestion] = useState(initial.currentQuestion);
  const [attemptId, setAttemptId] = useState<string | undefined>(initial.attemptId);
  const [startAt, setStartAt] = useState<string | undefined>(initial.startAt);
  const [sendStatus, setSendStatus] = useState<SendStatus>("idle");
  const [attempts, setAttempts] = useState<Attempt[]>(loadAttempts);
  const [soundEnabled, setSoundEnabled] = useState(loadSoundPreference);
  const [nameError, setNameError] = useState("");
  const [teacherRoute, setTeacherRoute] = useState(() => window.location.hash === "#teacher");
  const heroRef = useRef<HTMLElement>(null);

  const evaluation = useMemo(() => evaluateExam(answers), [answers]);
  const answeredCount = ALL_ITEMS.filter((item) => isAnswered(answers[item.id])).length;
  const current = EXAM_QUESTIONS[currentQuestion];

  useEffect(() => {
    const onHashChange = () => setTeacherRoute(window.location.hash === "#teacher");
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  useEffect(() => { void retryPending(); }, []);

  useEffect(() => {
    try {
      const saved: SavedExam = {
        version: 1,
        started: view !== "welcome",
        name: studentName,
        answers,
        currentQuestion,
        submitted: view === "results",
        reviewing: view === "review",
        attemptId,
        startAt,
      };
      localStorage.setItem(EXAM_STORAGE_KEY, JSON.stringify(saved));
    } catch {
      // The exam still works when browser storage is unavailable.
    }
  }, [answers, attemptId, currentQuestion, startAt, studentName, view]);

  useEffect(() => {
    try { localStorage.setItem(ATTEMPTS_STORAGE_KEY, JSON.stringify(attempts)); } catch { /* Local attempts are optional when storage is blocked. */ }
  }, [attempts]);

  useEffect(() => {
    try { localStorage.setItem(SOUND_STORAGE_KEY, soundEnabled ? "on" : "muted"); } catch { /* Sound preference persistence is optional. */ }
  }, [soundEnabled]);

  useEffect(() => {
    if (view !== "welcome" || teacherRoute) return;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const progress = Math.min(1, Math.max(0, window.scrollY / Math.max(1, window.innerHeight * 0.85)));
      const hero = heroRef.current;
      if (!hero) return;
      hero.style.setProperty("--hero-y", `${progress * 72}px`);
      hero.style.setProperty("--hero-scale", String(1 + progress * 0.2));
      hero.style.setProperty("--hero-rotate", `${progress * -5}deg`);
      hero.style.setProperty("--hero-wash", String(progress));
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => { window.removeEventListener("scroll", onScroll); if (frame) cancelAnimationFrame(frame); };
  }, [teacherRoute, view]);

  if (teacherRoute) return <TeacherArea attempts={attempts} />;

  const startExam = (event: React.FormEvent) => {
    event.preventDefault();
    const cleanName = studentName.trim();
    if (!cleanName) {
      setNameError("Please write your name before starting.");
      return;
    }
    setStudentName(cleanName);
    setNameError("");
    setAttemptId((value) => value ?? `attempt-${crypto.randomUUID()}`);
    setStartAt((value) => value ?? new Date().toISOString());
    setView("exam");
    playExamSound("start", !soundEnabled);
  };

  const changeAnswer = (itemId: string, value: AnswerValue) => {
    setAnswers((currentAnswers) => ({ ...currentAnswers, [itemId]: value }));
  };

  const goToQuestion = (index: number) => {
    setCurrentQuestion(Math.max(0, Math.min(19, index)));
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reducedMotion ? "auto" : "smooth" });
  };

  const submitExam = () => {
    if (!attemptId) setAttemptId(`attempt-${crypto.randomUUID()}`);
    setView("review");
    window.scrollTo({ top: 0, behavior: "auto" });
  };

  const confirmSubmit = () => {
    const result = evaluateExam(answers);
    const id = attemptId ?? `attempt-${crypto.randomUUID()}`;
    const started = startAt ?? new Date().toISOString();
    const submitted = new Date().toISOString();
    setAttemptId(id);
    setStartAt(started);
    const attempt: Attempt = { id, name: studentName.trim(), answers, score: result.score, maximum: result.maximum, percentage: result.percentage, correct: result.correct, incorrect: result.incorrect, unanswered: result.unanswered, partial: result.partial };
    setAttempts((existing) => [attempt, ...existing.filter((entry) => entry.id !== id)]);
    setView("results");
    setSendStatus("sending");
    void sendSubmission({ attemptId: id, studentName: studentName.trim(), startAt: started, submitAt: submitted, answers }).then((sent) => setSendStatus(sent ? "success" : "failed"));
    playExamSound("submit", !soundEnabled);
    window.scrollTo({ top: 0, behavior: "auto" });
  };

  const downloadReport = () => {
    const report = buildTextReport(studentName.trim(), evaluation);
    const blob = new Blob(["\ufeff", report], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    const safeName = studentName.trim().replace(/[^a-zA-Z0-9\u0600-\u06FF ]/g, "").replace(/\s+/g, "_") || "Student";
    link.href = url;
    link.download = `Grade3_English_Exam_${safeName}.txt`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const startNewAttempt = () => {
    setAnswers({});
    setCurrentQuestion(0);
    const id = `attempt-${crypto.randomUUID()}`;
    setAttemptId(id);
    setStartAt(new Date().toISOString());
    setSendStatus("idle");
    setView("exam");
    playExamSound("start", !soundEnabled);
    window.scrollTo({ top: 0, behavior: "auto" });
  };

  if (view === "review") {
    return <div className="student-app results-shell"><header className="student-topbar no-print"><div className="brand"><LogoMark /><div><span>Learning adventure</span><strong>{EXAM_TITLE}</strong></div></div></header><Review answers={answers} onEdit={() => setView("exam")} onConfirm={confirmSubmit} /><ContactFooter /></div>;
  }

  if (view === "results") {
    return (
      <div className="student-app results-shell">
        <header className="student-topbar no-print">
          <div className="brand"><LogoMark /><div><span>Learning adventure</span><strong>Grade 3 English Exam</strong></div></div>
          <SoundControl enabled={soundEnabled} onToggle={() => setSoundEnabled((enabled) => !enabled)} />
        </header>
        <Results studentName={studentName.trim()} evaluation={evaluation} onDownload={downloadReport} onRestart={startNewAttempt} />
        <div className="sheets-status" role="status" style={{ maxWidth: 900, margin: "0 auto 2rem", padding: "1rem", textAlign: "center" }}>
          {sendStatus === "sending" && "Sending result to Google Sheets…"}
          {sendStatus === "success" && "Google Sheets accepted this attempt."}
          {sendStatus === "failed" && <><span>Delivery could not be confirmed. The attempt is saved locally for retry. </span><button type="button" className="button button-secondary" onClick={() => { if (attemptId) { setSendStatus("sending"); void resendSubmission(attemptId).then((sent) => setSendStatus(sent ? "success" : "failed")); } }}>Retry same attempt</button></>}
        </div>
        <ContactFooter />
      </div>
    );
  }

  if (view === "exam" && current) {
    const progressPercent = (answeredCount / 60) * 100;
    return (
      <div className="student-app exam-shell">
        <header className="student-topbar no-print">
          <div className="brand"><LogoMark /><div><span>Learning adventure</span><strong>Grade 3 English Exam</strong></div></div>
          <div className="topbar-actions"><span className="student-chip">{studentName}</span><SoundControl enabled={soundEnabled} onToggle={() => setSoundEnabled((enabled) => !enabled)} /></div>
        </header>

        <main className="exam-layout">
          <aside className="question-sidebar no-print">
            <div className="progress-card">
              <div className="progress-heading"><span>Your progress</span><strong>{Math.round(progressPercent)}%</strong></div>
              <div className="progress-track" role="progressbar" aria-label="Answered items" aria-valuemin={0} aria-valuemax={60} aria-valuenow={answeredCount}><i style={{ width: `${progressPercent}%` }} /></div>
              <div className="progress-counts"><span><i className="answered-dot" />{answeredCount} answered</span><span><i className="unanswered-dot" />{60 - answeredCount} unanswered</span></div>
            </div>
            <div className="question-map-heading"><h2>Questions</h2><span>1–20</span></div>
            <nav className="question-map" aria-label="Question navigation">
              {EXAM_QUESTIONS.map((question, index) => {
                const count = question.items.filter((item) => isAnswered(answers[item.id])).length;
                return (
                  <button
                    type="button"
                    key={question.id}
                    className={`${index === currentQuestion ? "current" : ""} ${count === 3 ? "complete" : count > 0 ? "partly-answered" : ""}`}
                    onClick={() => goToQuestion(index)}
                    aria-current={index === currentQuestion ? "step" : undefined}
                    aria-label={`Question ${index + 1}, ${count} of 3 parts answered`}
                  >
                    {index + 1}<span aria-hidden="true">{count === 3 ? "3/3" : count > 0 ? `${count}/3` : ""}</span>
                  </button>
                );
              })}
            </nav>
            <div className="map-legend"><span><i className="current-key" />Current</span><span><i className="answered-key" />Answered</span><span><i className="empty-key" />Not answered</span></div>
            <div className="autosave-note"><Icon name="check" /><span>Your answers save automatically on this device.</span></div>
            <button type="button" className="button button-submit button-full" onClick={submitExam}>Submit Exam<Icon name="arrow-right" /></button>
          </aside>

          <section className="question-stage">
            <div className="mobile-progress no-print"><span>{answeredCount} of 60 parts answered</span><div className="progress-track"><i style={{ width: `${progressPercent}%` }} /></div></div>
            <article className="question-card" key={current.id}>
              <div className="question-card-top">
                <div><span className="question-kicker">Question {currentQuestion + 1} <i>of 20</i></span><h1>{current.instruction}</h1></div>
                <span className="three-parts">3 parts</span>
              </div>
              {current.passage && (
                <div className="reading-passage">
                  <div className="passage-icon"><Icon name="book" /></div>
                  <div><span>Read carefully</span><p>{current.passage}</p></div>
                </div>
              )}
              <div className="subquestion-list">
                {current.items.map((item, index) => (
                  <ExamItem key={item.id} item={item} subLabel={["a", "b", "c"][index]} value={answers[item.id]} onChange={(value) => changeAnswer(item.id, value)} />
                ))}
              </div>
            </article>

            <div className="exam-navigation no-print">
              <button type="button" className="button button-secondary nav-button" onClick={() => goToQuestion(currentQuestion - 1)} disabled={currentQuestion === 0}><Icon name="arrow-left" />Previous</button>
              <span>Question {currentQuestion + 1} of 20</span>
              <button type="button" className="button button-primary nav-button" onClick={() => goToQuestion(currentQuestion + 1)} disabled={currentQuestion === 19}>Next<Icon name="arrow-right" /></button>
            </div>
            {currentQuestion === 19 && <button type="button" className="button button-submit final-submit no-print" onClick={submitExam}>Submit Exam<Icon name="check" /></button>}
            <p className="submit-note no-print">Check any answers you wish, then submit when you are ready. Unanswered parts receive no marks.</p>
          </section>
        </main>
        <ContactFooter />
      </div>
    );
  }

  return (
    <div className="student-app welcome-shell">
      <section className="welcome-hero" ref={heroRef}>
        <div className="hero-background" aria-hidden="true"><i className="blob blob-one" /><i className="blob blob-two" /><i className="blob blob-three" /><i className="hero-star star-one" /><i className="hero-star star-two" /><i className="hero-star star-three" /></div>
        <header className="welcome-topbar no-print">
          <div className="brand"><LogoMark /><div><span>Learning adventure</span><strong>Grade 3 English Exam</strong></div></div>
          <div className="topbar-actions"><SoundControl enabled={soundEnabled} onToggle={() => setSoundEnabled((enabled) => !enabled)} /><a className="teacher-top-link" href="#teacher"><Icon name="lock" />Teacher Area</a></div>
        </header>
        <div className="hero-content">
          <div className="hero-copy">
            <div className="welcome-badge hero-reveal-one"><Icon name="sparkle" />A cheerful learning adventure</div>
            <h1 aria-label="Grade 3 English Exam">
              <span className="headline-mask"><span>Grade 3</span></span>
              <span className="headline-mask"><span>English <em>Exam</em></span></span>
            </h1>
            <p className="hero-intro">Read, choose, write and build sentences. Your answers are saved as you go, so you can feel calm and do your best.</p>
            <form className="start-form" onSubmit={startExam}>
              <label htmlFor="student-name">Student Name</label>
              <div className="name-entry"><input id="student-name" type="text" value={studentName} onChange={(event) => { setStudentName(event.target.value); if (event.target.value.trim()) setNameError(""); }} placeholder="Write your name" autoComplete="name" aria-invalid={Boolean(nameError)} aria-describedby={nameError ? "name-error" : undefined} /><span aria-hidden="true"><Icon name="sparkle" /></span></div>
              {nameError && <p className="form-error" id="name-error" role="alert">{nameError}</p>}
              <button type="submit" className="button button-start">Start Exam<Icon name="arrow-right" /></button>
            </form>
            <div className="hero-assurances"><span><Icon name="check" />20 clear questions</span><span><Icon name="check" />Answers saved automatically</span></div>
          </div>
          <div className="hero-art-scroll">
            <div className="hero-art"><LearningScene /></div>
            <div className="floating-note note-one"><strong>60</strong><span>fun parts</span></div>
            <div className="floating-note note-two"><Icon name="book" /><span>2 little stories</span></div>
          </div>
        </div>
        <a className="scroll-cue no-print" href="#exam-guide"><span>How it works</span><Icon name="chevron" /></a>
      </section>

      <section className="exam-guide" id="exam-guide">
        <div className="guide-heading"><p className="eyebrow">Your exam, one step at a time</p><h2>Everything you need is right here</h2><p>Move between questions, answer all three parts and review your work before submitting.</p></div>
        <div className="guide-cards">
          <article><span className="guide-number">01</span><div className="guide-icon guide-pink"><Icon name="book" /></div><h3>Answer your way</h3><p>Choose answers, type words and tap word cards to build sentences. Every part works on phones, tablets and computers.</p></article>
          <article><span className="guide-number">02</span><div className="guide-icon guide-purple"><Icon name="check" /></div><h3>See your progress</h3><p>The question map shows answered and unanswered parts. Use Previous and Next to move around without losing your work.</p></article>
          <article><span className="guide-number">03</span><div className="guide-icon guide-mint"><Icon name="sparkle" /></div><h3>Learn from your results</h3><p>After you submit, you will receive your marks, full explanations and a student report to download and keep.</p></article>
        </div>
        <div className="guide-bottom"><span>Ready when you are.</span><a href="#student-name" onClick={(event) => { event.preventDefault(); window.scrollTo({ top: 0, behavior: "smooth" }); document.getElementById("student-name")?.focus({ preventScroll: true }); }}>Enter your name and begin<Icon name="arrow-right" /></a></div>
      </section>
      <ContactFooter />
    </div>
  );
}
