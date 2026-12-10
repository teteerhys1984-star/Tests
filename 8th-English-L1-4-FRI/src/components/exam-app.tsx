"use client";

import { FormEvent, Fragment, useEffect, useMemo, useRef, useState } from "react";
import type { ExamAnswers, PublicPart, PublicQuestion } from "@/exam/types";
import { ContactStrip } from "./contact-strip";
import { ArrowIcon, BookIcon, CheckIcon, ChevronIcon, CompassIcon, SaveIcon, VolumeIcon } from "./icons";
import { ReorderInput } from "./reorder-input";

const STORAGE_KEY = "english-exam-grade8-version-b-progress";
const LATEST_ATTEMPT_KEY = "english-exam-grade8-version-b-latest-attempt";
const LETTERS = ["A", "B", "C", "D"];

type Phase = "welcome" | "exam";
type SavedProgress = {
  studentName: string;
  answers: ExamAnswers;
  currentQuestion: number;
  phase: Phase;
  muted: boolean;
};

function playLocalSound(kind: "start" | "submit", muted: boolean) {
  if (muted) return;
  try {
    const audioWindow = window as typeof window & { webkitAudioContext?: typeof AudioContext };
    const AudioContextConstructor = window.AudioContext ?? audioWindow.webkitAudioContext;
    if (!AudioContextConstructor) return;
    const context = new AudioContextConstructor();
    const notes = kind === "start" ? [261.63, 329.63, 392] : [392, 523.25, 659.25];
    notes.forEach((frequency, index) => {
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      const start = context.currentTime + index * 0.075;
      oscillator.type = "sine";
      oscillator.frequency.setValueAtTime(frequency, start);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(0.09, start + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.17);
      oscillator.connect(gain);
      gain.connect(context.destination);
      oscillator.start(start);
      oscillator.stop(start + 0.18);
      if (index === notes.length - 1) oscillator.onended = () => void context.close();
    });
  } catch {
    // Sound is optional; exam interaction continues if the browser blocks audio.
  }
}

function validName(name: string) {
  const clean = name.trim();
  return clean.length >= 2 && clean.length <= 80 && /[\p{L}]/u.test(clean);
}

function PartResponse({ part, value, onChange }: { part: PublicPart; value: string; onChange: (value: string) => void }) {
  if (part.kind === "choice") {
    return (
      <div className="choice-grid" role="radiogroup" aria-label={part.prompt}>
        {part.options?.map((option, index) => {
          const selected = value === String(index);
          return (
            <label className={`choice-option${selected ? " is-selected" : ""}`} key={option}>
              <input
                type="radio"
                name={part.id}
                value={index}
                checked={selected}
                onChange={() => onChange(String(index))}
              />
              <span className="option-letter">{LETTERS[index]}</span>
              <span>{option}</span>
            </label>
          );
        })}
      </div>
    );
  }
  if (part.kind === "reorder") {
    return <ReorderInput id={part.id} tokens={part.tokens ?? []} value={value} onChange={onChange} />;
  }
  if (part.kind === "textarea") {
    return (
      <textarea
        id={part.id}
        className="answer-input answer-textarea"
        dir="ltr"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="Write your answer in English"
        rows={3}
      />
    );
  }
  return (
    <input
      id={part.id}
      className="answer-input"
      dir="ltr"
      type="text"
      value={value}
      onChange={(event) => onChange(event.target.value)}
      placeholder="Type your answer in English"
      autoComplete="off"
    />
  );
}

export function ExamApp({ questions }: { questions: PublicQuestion[] }) {
  const [phase, setPhase] = useState<Phase>("welcome");
  const [studentName, setStudentName] = useState("");
  const [answers, setAnswers] = useState<ExamAnswers>({});
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [muted, setMuted] = useState(false);
  const [restored, setRestored] = useState(false);
  const [nameError, setNameError] = useState("");
  const [submitError, setSubmitError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const submittingRef = useRef(false);
  const heroRef = useRef<HTMLElement>(null);
  const heroArtRef = useRef<HTMLDivElement>(null);
  const heroCopyRef = useRef<HTMLDivElement>(null);
  const routeRef = useRef<HTMLElement>(null);
  const totalMarks = questions.reduce((sum, question) => sum + question.marks, 0);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const saved = JSON.parse(raw) as Partial<SavedProgress>;
        if (typeof saved.studentName === "string") setStudentName(saved.studentName);
        if (saved.answers && typeof saved.answers === "object") setAnswers(saved.answers);
        if (typeof saved.currentQuestion === "number") {
          setCurrentQuestion(Math.max(0, Math.min(questions.length - 1, saved.currentQuestion)));
        }
        if (saved.phase === "exam" && validName(saved.studentName ?? "")) setPhase("exam");
        if (typeof saved.muted === "boolean") setMuted(saved.muted);
      }
    } catch {
      localStorage.removeItem(STORAGE_KEY);
    }
    setRestored(true);
  }, [questions.length]);

  useEffect(() => {
    if (!restored) return;
    const progress: SavedProgress = { studentName, answers, currentQuestion, phase, muted };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  }, [studentName, answers, currentQuestion, phase, muted, restored]);

  useEffect(() => {
    if (phase !== "welcome") return;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame = 0;
    const update = () => {
      frame = 0;
      const mobile = window.innerWidth < 768;
      if (!reducedMotion && heroRef.current && heroArtRef.current && heroCopyRef.current) {
        const rect = heroRef.current.getBoundingClientRect();
        const progress = Math.max(0, Math.min(1, -rect.top / Math.max(rect.height, 1)));
        heroArtRef.current.style.transform = `translate3d(0, ${progress * 52}px, 0) scale(${1 + progress * 0.22}) rotate(${progress * 7}deg)`;
        heroCopyRef.current.style.transform = `translate3d(0, ${progress * -38}px, 0)`;
      }
      const route = routeRef.current;
      if (!route) return;
      const cards = Array.from(route.querySelectorAll<HTMLElement>(".route-card"));
      if (mobile || reducedMotion) {
        cards.forEach((card) => { card.style.transform = ""; });
        return;
      }
      const rect = route.getBoundingClientRect();
      const distance = Math.max(1, rect.height - window.innerHeight);
      const progress = Math.max(0, Math.min(1, -rect.top / distance));
      const spread = Math.min(window.innerWidth * 0.29, 360);
      cards.forEach((card, index) => {
        const startX = (index - 1) * spread;
        const endY = (index - 1) * 132;
        const x = startX * (1 - progress);
        const y = endY * progress;
        const rotation = (index - 1) * 3 * (1 - progress);
        card.style.transform = `translate(calc(-50% + ${x}px), calc(-50% + ${y}px)) rotate(${rotation}deg)`;
      });
    };
    const requestUpdate = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", requestUpdate, { passive: true });
    window.addEventListener("resize", requestUpdate);
    return () => {
      window.removeEventListener("scroll", requestUpdate);
      window.removeEventListener("resize", requestUpdate);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [phase]);

  const answeredQuestions = useMemo(() => questions.filter((question) =>
    question.parts.some((part) => (answers[part.id] ?? "").trim().length > 0),
  ).length, [answers, questions]);

  function startExam(event: FormEvent) {
    event.preventDefault();
    const clean = studentName.trim().replace(/\s+/g, " ");
    if (!validName(clean)) {
      setNameError("Enter a valid name using at least 2 characters.");
      return;
    }
    setStudentName(clean);
    setNameError("");
    setCurrentQuestion(0);
    playLocalSound("start", muted);
    setPhase("exam");
    window.scrollTo({ top: 0, behavior: "auto" });
  }

  function updateAnswer(partId: string, value: string) {
    setAnswers((current) => ({ ...current, [partId]: value }));
    setSubmitError("");
  }

  function goToQuestion(index: number) {
    setCurrentQuestion(index);
    window.scrollTo({ top: 0, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }

  async function submitExam() {
    if (submittingRef.current) return;
    submittingRef.current = true;
    setSubmitting(true);
    setSubmitError("");
    playLocalSound("submit", muted);
    try {
      const response = await fetch("/api/attempts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ studentName: studentName.trim(), answers }),
      });
      const data = await response.json() as { attemptId?: string; message?: string };
      if (!response.ok || !data.attemptId) throw new Error(data.message || "Submission failed.");
      localStorage.setItem(LATEST_ATTEMPT_KEY, data.attemptId);
      localStorage.removeItem(STORAGE_KEY);
      window.location.assign(`/results/${data.attemptId}`);
    } catch {
      submittingRef.current = false;
      setSubmitting(false);
      setSubmitError("The exam could not be submitted. Check your connection and select Submit Exam again.");
    }
  }

  if (phase === "welcome") {
    return (
      <main className="welcome-page">
        <ContactStrip placement="top" />
        <header className="welcome-nav">
          <a href="#top" className="brand-mark" aria-label="English Exam home">
            <CompassIcon width={27} height={27} />
            <span>Grade 8 <i>English</i></span>
          </a>
          <a href="/teacher" className="teacher-link">Teacher Area <ArrowIcon width={16} height={16} /></a>
        </header>

        <section className="welcome-hero" id="top" ref={heroRef}>
          <div className="hero-art" ref={heroArtRef} aria-hidden="true">
            <svg viewBox="0 0 900 900" className="contour-map">
              <g fill="none" stroke="currentColor" strokeWidth="1">
                <path d="M72 460c45-186 195-338 377-356 178-18 330 95 370 253 42 165-47 339-202 422-163 88-379 47-484-95-55-74-77-142-61-224Z" />
                <path d="M121 458c39-155 161-282 314-302 150-20 278 73 320 205 46 143-28 297-161 374-140 81-321 52-421-58-64-70-70-137-52-219Z" />
                <path d="M176 447c27-123 126-224 249-247 120-23 229 48 273 153 51 120-1 252-102 323-111 78-265 65-357-21-60-56-80-130-63-208Z" />
                <path d="M231 447c20-93 93-172 185-192 96-21 185 31 225 113 46 94 12 201-68 266-85 68-205 68-288 5-60-45-70-114-54-192Z" />
                <path d="M291 446c12-65 64-118 130-133 66-16 131 19 161 76 34 65 18 139-35 187-57 52-140 59-202 19-50-32-66-88-54-149Z" />
                <path d="M354 445c8-36 38-66 76-73 39-8 77 10 94 44 20 38 10 83-20 109-32 29-79 33-114 11-30-19-43-54-36-91Z" />
                <path d="M97 232 770 674M154 735 725 157" strokeDasharray="3 13" />
              </g>
              <circle cx="650" cy="220" r="6" fill="currentColor" />
              <circle cx="232" cy="622" r="6" fill="currentColor" />
            </svg>
          </div>
          <div className="hero-grid">
            <div className="hero-copy" ref={heroCopyRef}>
              <p className="eyebrow hero-enter" style={{ "--delay": "80ms" } as React.CSSProperties}>Version B <span /> {questions.length} questions <span /> {totalMarks} marks</p>
              <h1 aria-label="English Exam – Grade 8">
                <span className="headline-mask"><span className="headline-line">English Exam</span></span>
                <span className="headline-mask"><span className="headline-line headline-indent">– Grade 8</span></span>
              </h1>
              <p className="hero-intro hero-enter" style={{ "--delay": "420ms" } as React.CSSProperties}>
                Read closely, think carefully, and show what you know across a varied set of language and reading tasks.
              </p>
              <form className="start-form hero-enter" style={{ "--delay": "520ms" } as React.CSSProperties} onSubmit={startExam} noValidate>
                <label htmlFor="student-name">Student Name</label>
                <div className="name-row">
                  <input
                    id="student-name"
                    value={studentName}
                    onChange={(event) => { setStudentName(event.target.value); setNameError(""); }}
                    placeholder="Enter your full name"
                    autoComplete="name"
                    maxLength={80}
                    dir="ltr"
                    aria-describedby={nameError ? "name-error" : undefined}
                  />
                  <button type="submit" className="button button-primary start-button">
                    Start Exam <ArrowIcon width={19} height={19} />
                  </button>
                </div>
                {nameError && <p className="form-error" id="name-error" role="alert">{nameError}</p>}
              </form>
            </div>
            <aside className="hero-brief hero-enter" style={{ "--delay": "600ms" } as React.CSSProperties} aria-label="Examination brief">
              <div className="brief-top"><CompassIcon width={34} height={34} /><span>EXAMINATION BRIEF</span></div>
              <div className="brief-stat"><strong>{questions.length}</strong><span>Main questions<br />in a mixed sequence</span></div>
              <div className="brief-stat"><strong>{totalMarks}</strong><span>Total marks<br />with item-level scoring</span></div>
              <div className="brief-note"><SaveIcon width={19} height={19} /><p>Your answers are saved automatically on this device.</p></div>
              <div className="brief-coordinate">LANGUAGE / READING / LOGIC</div>
            </aside>
          </div>
          <a className="scroll-cue" href="#instructions"><span>Read the instructions</span><i /></a>
        </section>

        <section className="instruction-section" id="instructions">
          <div className="section-heading reveal-block">
            <p className="eyebrow">Before you begin</p>
            <h2>A clear route through every question.</h2>
            <p>Move freely, answer in English, and use the question map to review your work. Mark values are shown on every part.</p>
          </div>
          <div className="instruction-grid">
            <article><span>01</span><BookIcon width={24} height={24} /><h3>Read the context</h3><p>Some questions include a short passage, conversation, or set of notes. Base your answers on the exact context.</p></article>
            <article><span>02</span><CheckIcon width={24} height={24} /><h3>Complete every part</h3><p>Choices, written answers, corrections, and sentence reconstruction all appear. No feedback is shown while you work.</p></article>
            <article><span>03</span><SaveIcon width={24} height={24} /><h3>Return with confidence</h3><p>Your name, answers, sound preference, and current question are restored after a refresh on this device.</p></article>
          </div>
        </section>

        <section className="route-scene" ref={routeRef} aria-label="How the examination works">
          <div className="route-sticky">
            <div className="route-heading">
              <p className="eyebrow">Your working method</p>
              <h2>Three cards. One deliberate approach.</h2>
            </div>
            <div className="route-stage">
              <article className="route-card"><span>READ</span><h3>Locate the evidence</h3><p>Notice references, time clues, and exact wording before choosing an answer.</p></article>
              <article className="route-card"><span>RESPOND</span><h3>Build a precise answer</h3><p>Write naturally in English and check that every requested idea is included.</p></article>
              <article className="route-card"><span>REVIEW</span><h3>Use the question map</h3><p>Answered and unanswered indicators help you revisit any part before submission.</p></article>
            </div>
            <p className="route-caption">When you select Submit Exam, your results open immediately.</p>
          </div>
        </section>
        <ContactStrip />
      </main>
    );
  }

  const question = questions[currentQuestion];
  const questionAnswered = (item: PublicQuestion) => item.parts.some((part) => (answers[part.id] ?? "").trim().length > 0);
  const progressPercent = Math.round((answeredQuestions / questions.length) * 100);

  return (
    <main className="exam-page">
      <ContactStrip placement="top" />
      <header className="exam-topbar">
        <div className="exam-brand"><CompassIcon width={25} height={25} /><div><strong>English Exam – Grade 8</strong><span>{studentName}</span></div></div>
        <div className="exam-tools">
          <span className="save-status"><SaveIcon width={16} height={16} /> Saved on this device</span>
          <button type="button" className="icon-button" onClick={() => setMuted((value) => !value)} aria-label={muted ? "Unmute sound" : "Mute sound"} title={muted ? "Unmute sound" : "Mute sound"}>
            <VolumeIcon muted={muted} width={21} height={21} />
          </button>
        </div>
      </header>

      <div className="exam-layout">
        <aside className="question-sidebar">
          <div className="progress-summary">
            <div><span>Question map</span><strong>{answeredQuestions} / {questions.length} answered</strong></div>
            <div className="progress-track" aria-label={`${progressPercent}% of questions answered`}><i style={{ width: `${progressPercent}%` }} /></div>
          </div>
          <nav className="question-map" aria-label="Question navigation">
            {questions.map((item, index) => (
              <button
                type="button"
                key={item.id}
                className={`${index === currentQuestion ? "is-current" : ""}${questionAnswered(item) ? " is-answered" : ""}`}
                onClick={() => goToQuestion(index)}
                aria-label={`Question ${index + 1}${questionAnswered(item) ? ", answered" : ", unanswered"}`}
                aria-current={index === currentQuestion ? "step" : undefined}
              >
                {index + 1}{questionAnswered(item) && <i />}
              </button>
            ))}
          </nav>
          <div className="map-legend"><span><i className="answered-dot" /> Answered</span><span><i /> Unanswered</span></div>
          <button type="button" className="button button-primary sidebar-submit" onClick={submitExam} disabled={submitting}>Submit Exam</button>
        </aside>

        <section className="question-workspace">
          <article className="question-card" key={question.id}>
            <header className="question-header">
              <div className="question-index"><span>Question {currentQuestion + 1} of {questions.length}</span><i /></div>
              <span className="mark-badge">{question.marks} marks</span>
              <h1>{question.title}</h1>
              <p>{question.instruction}</p>
            </header>

            {question.context && (
              <div className="reading-context">
                <div className="context-kicker"><BookIcon width={19} height={19} /> Reading context</div>
                <h2>{question.context.heading}</h2>
                {question.context.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
              </div>
            )}

            <div className="parts-list">
              {question.parts.map((part, index) => {
                const segment = question.segments?.find((item) => item.startPartId === part.id);
                return <Fragment key={part.id}>
                  {segment && <section className="integrated-segment">
                    <span>Additional practice within Question {currentQuestion + 1}</span>
                    <h2>{segment.title}</h2>
                    <p>{segment.instruction}</p>
                    {segment.context && <div className="reading-context segment-context"><div className="context-kicker"><BookIcon width={19} height={19} /> Reading context</div><h2>{segment.context.heading}</h2>{segment.context.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}</div>}
                  </section>}
                <div className="exam-part">
                  <div className="part-heading">
                    <span className="part-number">{currentQuestion + 1}.{index + 1}</span>
                    <span className="part-marks">{part.marks} {part.marks === 1 ? "mark" : "marks"}</span>
                  </div>
                  {part.arabicPrompt && <div className="arabic-prompt" dir="rtl" lang="ar">{part.arabicPrompt}</div>}
                  <label className="part-prompt" htmlFor={part.kind === "choice" || part.kind === "reorder" ? undefined : part.id}>{part.prompt}</label>
                  <PartResponse part={part} value={answers[part.id] ?? ""} onChange={(value) => updateAnswer(part.id, value)} />
                </div>
                </Fragment>;
              })}
            </div>
          </article>

          {submitError && <p className="submit-error" role="alert">{submitError}</p>}
          <nav className="question-footer-nav" aria-label="Previous and next questions">
            <button type="button" className="button button-secondary" onClick={() => goToQuestion(currentQuestion - 1)} disabled={currentQuestion === 0}>
              <ChevronIcon width={18} height={18} className="flip-icon" /> Previous
            </button>
            <span>{currentQuestion + 1} / {questions.length}</span>
            {currentQuestion < questions.length - 1 ? (
              <button type="button" className="button button-primary" onClick={() => goToQuestion(currentQuestion + 1)}>Next <ChevronIcon width={18} height={18} /></button>
            ) : (
              <button type="button" className="button button-primary" onClick={submitExam} disabled={submitting}>Submit Exam <ArrowIcon width={18} height={18} /></button>
            )}
          </nav>
        </section>
      </div>
      <ContactStrip />
    </main>
  );
}
