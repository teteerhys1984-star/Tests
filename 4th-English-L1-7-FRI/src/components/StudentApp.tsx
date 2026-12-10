"use client";

import Link from "next/link";
import { FormEvent, useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { AnswerMap, AnswerValue, ExamResult, PublicMainQuestion } from "@/lib/exam/types";
import { playExamSound } from "@/lib/sound";
import ContactStrip from "./ContactStrip";
import { ArrowIcon, BookIcon, CheckIcon, LockIcon, SoundIcon, UserIcon } from "./Icons";
import QuestionInput from "./QuestionInput";
import ResultView from "./ResultView";

const STORAGE_KEY = "grade4-english-exam-v1";
const MUTE_KEY = "grade4-english-exam-muted";
type Phase = "welcome" | "exam" | "results";

interface SavedExam {
  version: 1;
  phase: Phase;
  studentName: string;
  answers: AnswerMap;
  currentIndex: number;
  result: ExamResult | null;
}

function answered(value: AnswerValue): boolean {
  if (value === null || value === undefined) return false;
  if (Array.isArray(value)) return value.length > 0;
  if (typeof value === "string") return value.trim().length > 0;
  return Number.isFinite(value);
}

function validName(name: string): boolean {
  const clean = name.trim();
  return clean.length >= 2 && clean.length <= 80 && /\p{L}/u.test(clean);
}

export default function StudentApp() {
  const [phase, setPhase] = useState<Phase>("welcome");
  const [questions, setQuestions] = useState<PublicMainQuestion[]>([]);
  const [studentName, setStudentName] = useState("");
  const [answers, setAnswers] = useState<AnswerMap>({});
  const [currentIndex, setCurrentIndex] = useState(0);
  const [result, setResult] = useState<ExamResult | null>(null);
  const [muted, setMuted] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [nameError, setNameError] = useState("");
  const [submitError, setSubmitError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const questionCardRef = useRef<HTMLElement>(null);

  const loadQuestions = useCallback(async () => {
    setLoadError("");
    try {
      const response = await fetch("/api/exam", { cache: "no-store" });
      if (!response.ok) throw new Error("Load failed");
      const data = (await response.json()) as { questions: PublicMainQuestion[] };
      if (!Array.isArray(data.questions) || data.questions.length !== 16) throw new Error("Invalid exam");
      setQuestions(data.questions);
    } catch {
      setLoadError("The exam could not be loaded. Please try again.");
    }
  }, []);

  useEffect(() => {
    try {
      const savedRaw = localStorage.getItem(STORAGE_KEY);
      if (savedRaw) {
        const saved = JSON.parse(savedRaw) as SavedExam;
        if (saved.version === 1) {
          setStudentName(typeof saved.studentName === "string" ? saved.studentName : "");
          setAnswers(saved.answers && typeof saved.answers === "object" ? saved.answers : {});
          setCurrentIndex(Number.isInteger(saved.currentIndex) ? Math.max(0, Math.min(15, saved.currentIndex)) : 0);
          if (saved.phase === "results" && saved.result) {
            setResult(saved.result);
            setPhase("results");
          } else if (saved.phase === "exam") {
            setPhase("exam");
          }
        }
      }
      setMuted(localStorage.getItem(MUTE_KEY) === "true");
    } catch {
      localStorage.removeItem(STORAGE_KEY);
    } finally {
      setHydrated(true);
    }
    void loadQuestions();
  }, [loadQuestions]);

  useEffect(() => {
    if (!hydrated) return;
    const saved: SavedExam = { version: 1, phase, studentName, answers, currentIndex, result };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(saved));
  }, [answers, currentIndex, hydrated, phase, result, studentName]);

  useEffect(() => {
    if (hydrated) localStorage.setItem(MUTE_KEY, String(muted));
  }, [hydrated, muted]);

  useEffect(() => {
    if (phase !== "results" || !result) return;
    const frame = requestAnimationFrame(() => {
      window.scrollTo({ top: 0, left: 0, behavior: "auto" });
    });
    return () => cancelAnimationFrame(frame);
  }, [phase, result]);

  const answeredParts = useMemo(
    () => questions.reduce((sum, question) => sum + question.subQuestions.filter((item) => answered(answers[item.id])).length, 0),
    [answers, questions],
  );
  const totalParts = useMemo(() => questions.reduce((sum, question) => sum + question.subQuestions.length, 0), [questions]);
  const completeQuestions = useMemo(
    () => questions.filter((question) => question.subQuestions.every((item) => answered(answers[item.id]))).length,
    [answers, questions],
  );
  const incompleteQuestions = questions.length - completeQuestions;
  const currentQuestion = questions[currentIndex];

  function moveToQuestion(index: number) {
    setCurrentIndex(index);
    setSubmitError("");
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    requestAnimationFrame(() => questionCardRef.current?.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" }));
  }

  function startExam(event: FormEvent) {
    event.preventDefault();
    if (!validName(studentName)) {
      setNameError("Please enter your name using at least two letters.");
      return;
    }
    if (questions.length !== 16) {
      setNameError("Please wait for the exam to finish loading.");
      return;
    }
    setStudentName(studentName.trim());
    setNameError("");
    setPhase("exam");
    playExamSound("start", muted);
  }

  function updateAnswer(id: string, value: AnswerValue) {
    setAnswers((previous) => ({ ...previous, [id]: value }));
    setSubmitError("");
  }

  async function submitExam() {
    if (submitting) return;
    setSubmitting(true);
    setSubmitError("");
    try {
      const response = await fetch("/api/attempts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ studentName: studentName.trim(), answers }),
      });
      const data = (await response.json()) as { result?: ExamResult; message?: string };
      if (!response.ok || !data.result) throw new Error(data.message || "Submission failed");
      setResult(data.result);
      setPhase("results");
      playExamSound("submit", muted);
      window.scrollTo({ top: 0, behavior: "auto" });
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : "Your exam could not be submitted. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  function restartExam() {
    setPhase("welcome");
    setStudentName("");
    setAnswers({});
    setCurrentIndex(0);
    setResult(null);
    setSubmitError("");
    localStorage.removeItem(STORAGE_KEY);
    window.scrollTo({ top: 0, behavior: "auto" });
  }

  const soundButton = (
    <button
      type="button"
      className="icon-button sound-button no-print"
      onClick={() => setMuted((value) => !value)}
      aria-label={muted ? "Turn sound on" : "Mute sound"}
      title={muted ? "Turn sound on" : "Mute sound"}
    >
      <SoundIcon muted={muted} />
      <span>{muted ? "Sound off" : "Sound on"}</span>
    </button>
  );

  if (!hydrated) {
    return <main className="loading-screen"><BookIcon /><p>Loading English Exam…</p></main>;
  }

  if (phase === "results" && result) {
    return (
      <div className="app-shell results-shell">
        <header className="topbar no-print">
          <Link href="/" className="brand"><span className="brand-icon"><BookIcon /></span><span>English Exam <small>Grade 4</small></span></Link>
          {soundButton}
        </header>
        <main className="results-main"><ResultView result={result} onRestart={restartExam} /></main>
        <ContactStrip />
      </div>
    );
  }

  if (phase === "exam" && currentQuestion) {
    return (
      <div className="app-shell exam-shell">
        <header className="topbar exam-topbar no-print">
          <Link href="/" className="brand"><span className="brand-icon"><BookIcon /></span><span>English Exam <small>Grade 4</small></span></Link>
          <div className="topbar-actions">
            <span className="student-chip"><UserIcon />{studentName}</span>
            {soundButton}
          </div>
        </header>
        <main className="exam-layout">
          <aside className="exam-sidebar no-print" aria-label="Question navigation">
            <div className="progress-card">
              <div className="progress-label"><span>Your progress</span><strong>{completeQuestions} of 16</strong></div>
              <div className="progress-track" role="progressbar" aria-valuenow={completeQuestions} aria-valuemin={0} aria-valuemax={16} aria-label="Completed main questions">
                <span style={{ width: `${(completeQuestions / 16) * 100}%` }} />
              </div>
              <p>{answeredParts} of {totalParts} parts answered</p>
            </div>
            <div className="question-nav-heading"><span>Questions</span><span className="save-status"><CheckIcon /> Saved on this device</span></div>
            <nav className="question-grid">
              {questions.map((question, index) => {
                const complete = question.subQuestions.every((item) => answered(answers[item.id]));
                const started = question.subQuestions.some((item) => answered(answers[item.id]));
                const status = complete ? "Answered" : started ? "Partly answered" : "Unanswered";
                return (
                  <button
                    type="button"
                    key={question.id}
                    className={`question-number${index === currentIndex ? " current" : ""}${complete ? " complete" : started ? " started" : ""}`}
                    onClick={() => moveToQuestion(index)}
                    aria-current={index === currentIndex ? "step" : undefined}
                    aria-label={`Question ${index + 1}: ${status}`}
                    title={`Question ${index + 1}: ${status}`}
                  >
                    {index + 1}{complete ? <CheckIcon /> : null}
                  </button>
                );
              })}
            </nav>
            <div className="nav-key"><span><i className="key-dot complete-dot" />Answered</span><span><i className="key-dot" />Unanswered</span></div>
          </aside>

          <div className="exam-workspace">
            <article className="question-card" key={currentQuestion.id} ref={questionCardRef}>
              <header className="question-card-header">
                <div>
                  <span className="question-kicker">Question {currentIndex + 1} of 16</span>
                  <h1>{currentQuestion.title}</h1>
                </div>
                <span className="parts-pill">{currentQuestion.subQuestions.length} parts</span>
              </header>
              <p className="question-instruction">{currentQuestion.instruction}</p>
              {currentQuestion.passage ? (
                <div className="reading-panel">
                  <h2>{currentQuestion.passage.title}</h2>
                  {currentQuestion.passage.lines.map((line) => <p key={line}>{line}</p>)}
                </div>
              ) : null}
              {currentQuestion.wordBank ? (
                <div className="subject-bank" aria-label="Word bank">{currentQuestion.wordBank.map((word) => <span key={word}>{word}</span>)}</div>
              ) : null}
              <div className={`sub-question-list${currentQuestion.id === "c-vocabulary" ? " vocabulary-grid" : ""}`}>
                {currentQuestion.subQuestions.map((item, index) => (
                  <section className="sub-question" key={item.id} aria-labelledby={`${item.id}-prompt`}>
                    <div className="sub-question-heading">
                      <span className="part-number">Part {index + 1}</span>
                      {answered(answers[item.id]) ? <span className="answered-label"><CheckIcon />Answered</span> : <span className="unanswered-label">Not answered yet</span>}
                    </div>
                    <h3 id={`${item.id}-prompt`}>{item.prompt}</h3>
                    <QuestionInput item={item} value={answers[item.id]} onChange={(value) => updateAnswer(item.id, value)} />
                  </section>
                ))}
              </div>
            </article>

            <div className="exam-bottom-bar no-print">
              <button type="button" className="button button-secondary" onClick={() => moveToQuestion(currentIndex - 1)} disabled={currentIndex === 0}>
                <ArrowIcon direction="left" /> Previous
              </button>
              <div className="submit-group">
                {incompleteQuestions > 0 ? <p className="unanswered-notice">{incompleteQuestions} {incompleteQuestions === 1 ? "question has" : "questions have"} unanswered parts. You can still submit.</p> : <p className="ready-notice"><CheckIcon />All questions are answered.</p>}
                {submitError ? <p className="form-error submit-error" role="alert">{submitError}</p> : null}
                <button type="button" className="button button-submit" onClick={submitExam} disabled={submitting}>Submit Exam</button>
              </div>
              <button type="button" className="button button-primary" onClick={() => moveToQuestion(currentIndex + 1)} disabled={currentIndex === 15}>
                Next <ArrowIcon />
              </button>
            </div>
          </div>
        </main>
        <ContactStrip />
      </div>
    );
  }

  return (
    <div className="app-shell welcome-shell">
      <header className="topbar welcome-topbar">
        <Link href="/" className="brand"><span className="brand-icon"><BookIcon /></span><span>English Exam <small>Grade 4</small></span></Link>
        <div className="topbar-actions">{soundButton}<Link href="/teacher" className="teacher-link"><LockIcon />Teacher Area</Link></div>
      </header>
      <main className="welcome-main">
        <section className="welcome-panel">
          <div className="welcome-copy">
            <span className="eyebrow entrance entrance-1">Ready to show what you know?</span>
            <h1 className="entrance entrance-2">English Exam <span>– Grade 4</span></h1>
            <p className="welcome-lead entrance entrance-3">Read carefully, try every part, and do your best. Your answers are saved on this device as you work.</p>
            <div className="quick-facts entrance entrance-3" aria-label="Exam facts">
              <span><strong>16</strong> main questions</span><span><strong>100</strong> short parts</span><span><strong>1</strong> final report</span>
            </div>
            <form className="start-form entrance entrance-4" onSubmit={startExam} noValidate>
              <label htmlFor="student-name">Student Name <span>Required</span></label>
              <div className={`name-input-wrap${nameError ? " has-error" : ""}`}>
                <UserIcon />
                <input
                  id="student-name"
                  name="studentName"
                  type="text"
                  autoComplete="name"
                  maxLength={80}
                  value={studentName}
                  onChange={(event) => { setStudentName(event.target.value); setNameError(""); }}
                  placeholder="Enter your full name"
                  aria-describedby={nameError ? "name-error" : undefined}
                  aria-invalid={Boolean(nameError)}
                  required
                />
              </div>
              {nameError ? <p className="form-error" id="name-error" role="alert">{nameError}</p> : null}
              {loadError ? <div className="load-error" role="alert"><p>{loadError}</p><button type="button" className="text-button" onClick={() => void loadQuestions()}>Try Again</button></div> : null}
              <button type="submit" className="button button-start" disabled={questions.length !== 16}>
                {questions.length === 16 ? "Start Exam" : "Loading Exam…"}<ArrowIcon />
              </button>
            </form>
          </div>
          <div className="welcome-visual entrance entrance-3" aria-hidden="true">
            <div className="visual-orbit orbit-one">A</div><div className="visual-orbit orbit-two">B</div><div className="visual-orbit orbit-three">C</div>
            <svg viewBox="0 0 520 430" className="book-illustration">
              <path className="visual-shadow" d="M76 358c80 46 296 46 370-4-73-26-290-27-370 4Z" />
              <path className="visual-book-left" d="M77 113c75-32 137-15 181 31v205c-47-37-110-49-181-21V113Z" />
              <path className="visual-book-right" d="M443 113c-75-32-137-15-181 31v205c47-37 110-49 181-21V113Z" />
              <path className="visual-page-line" d="M111 161c45-11 79-3 111 18M111 202c45-11 79-3 111 18M111 243c45-11 79-3 111 18M409 161c-45-11-79-3-111 18M409 202c-45-11-79-3-111 18M409 243c-45-11-79-3-111 18" />
              <path className="visual-pencil" d="m346 54 30 22-117 164-38 12 12-38L346 54Z" />
              <path className="visual-pencil-tip" d="m221 252-12-38 25 26-13 12Z" />
              <circle className="visual-accent-circle" cx="101" cy="70" r="24" />
              <path className="visual-check" d="m89 70 9 9 17-20" />
            </svg>
            <div className="visual-note"><CheckIcon /><span>Your progress stays with you</span></div>
          </div>
        </section>
        <section className="instructions-panel" aria-labelledby="instructions-title">
          <div><span className="eyebrow">Before you begin</span><h2 id="instructions-title">Simple instructions</h2></div>
          <ol>
            <li><span>1</span><p><strong>Enter your name.</strong> This is the only information you need.</p></li>
            <li><span>2</span><p><strong>Answer every part.</strong> Choose, type, or put words in order.</p></li>
            <li><span>3</span><p><strong>Use the question numbers.</strong> You can go back and change an answer.</p></li>
            <li><span>4</span><p><strong>Submit when you are ready.</strong> Your score and explanations will appear after submission.</p></li>
          </ol>
        </section>
      </main>
      <ContactStrip />
    </div>
  );
}
