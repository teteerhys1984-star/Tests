"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "@/lib/router";
import { QUESTIONS, TOTAL_QUESTIONS, type ExamItem, type ExamQuestion } from "@/lib/exam-data";
import {
  readCurrentAttempt,
  saveCompletedAttempt,
  writeCurrentAttempt,
  type SavedAttempt,
} from "@/lib/exam-engine";
import { PageTop, ScheduleTable, SchoolMapDiagram, SoundButton, StudentFooter } from "@/components/exam-ui";
import { playExamSound, useSoundControl } from "@/components/use-sound-control";
import { buildPayload, sendWithRetry } from "@/lib/sheets";

function containsArabic(value: string): boolean {
  return /[\u0600-\u06ff\u0750-\u077f\u08a0-\u08ff]/.test(value);
}

function keepEnglishAnswer(value: string): string {
  return value.replace(/[^\p{Script=Latin}\p{N}\s’'.,!?-]/gu, "");
}

function QuestionControl({
  item,
  value,
  partNumber,
  onChange,
}: {
  item: ExamItem;
  value: string;
  partNumber: number;
  onChange: (value: string) => void;
}) {
  if (item.kind === "choice") {
    return (
      <div className="choice-list" role="radiogroup" aria-label={`Answer choices for part ${partNumber}`}>
        {(item.options ?? []).map((option, index) => {
          const letter = String.fromCharCode(65 + index);
          const selected = value === option;
          return (
            <label className={`choice-option${selected ? " is-selected" : ""}`} key={option}>
              <input
                type="radio"
                name={item.id}
                value={option}
                checked={selected}
                onChange={() => onChange(option)}
              />
              <span className="option-letter" aria-hidden="true">{letter}</span>
              <span className="option-copy">{option}</span>
            </label>
          );
        })}
      </div>
    );
  }

  if (item.kind === "select") {
    return (
      <div className="select-answer">
        <label className="sr-only" htmlFor={item.id}>Choose an answer for part {partNumber}</label>
        <select id={item.id} value={value} onChange={(event) => onChange(event.target.value)}>
          <option value="">Choose an option</option>
          {(item.options ?? []).map((option, index) => (
            <option key={option} value={option}>{String.fromCharCode(65 + index)}. {option}</option>
          ))}
        </select>
        <svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="m5 7.5 5 5 5-5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg>
      </div>
    );
  }

  if (item.kind === "order") {
    return (
      <div className="order-control">
        <div className="word-bank" aria-label="Words to put in order">
          {(item.tokens ?? []).map((token, index) => <span className="word-chip" key={`${token}-${index}`}>{token}</span>)}
        </div>
        <label className="sr-only" htmlFor={item.id}>Type the words in the correct order for part {partNumber}</label>
        <input
          id={item.id}
          type="text"
          autoComplete="off"
          value={value}
          onChange={(event) => onChange(keepEnglishAnswer(event.target.value))}
          placeholder="Type the words in order"
        />
      </div>
    );
  }

  return (
    <label className="text-answer-label" htmlFor={item.id}>
      <span className="sr-only">Your answer for part {partNumber}</span>
      <input
        id={item.id}
        type="text"
        autoComplete="off"
        maxLength={140}
        value={value}
        onChange={(event) => onChange(keepEnglishAnswer(event.target.value))}
        placeholder="Type your answer"
      />
    </label>
  );
}

function QuestionSupport({ question }: { question: ExamQuestion }) {
  if (question.passage?.length) {
    return (
      <section className="passage-card" aria-label={question.passageTitle ?? "Reading passage"}>
        <div className="passage-heading">
          <span className="passage-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none"><path d="M5 5.5c2.5-1 4.8-.8 7 1v12c-2.2-1.8-4.5-2-7-1v-12Zm14 0c-2.5-1-4.8-.8-7 1v12c2.2-1.8 4.5-2 7-1v-12Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round"/><path d="M8 9h1.5m-1.5 3h1.5m5-3h1.5m-1.5 3h1.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg>
          </span>
          <h3>{question.passageTitle ?? "Read the passage"}</h3>
        </div>
        <div className="passage-lines">
          {question.passage.map((line, index) => <p key={`${index}-${line}`}>{line}</p>)}
        </div>
      </section>
    );
  }

  if (question.schedule?.length) {
    return <ScheduleTable rows={question.schedule} />;
  }

  if (question.diagram === "school-map") {
    return <SchoolMapDiagram />;
  }

  return null;
}

export default function ExamRunner() {
  const router = useRouter();
  const { muted, toggle } = useSoundControl();
  const [attempt, setAttempt] = useState<SavedAttempt | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [ready, setReady] = useState(false);
  const [reviewOpen, setReviewOpen] = useState(false);

  useEffect(() => {
    const saved = readCurrentAttempt();
    if (!saved || saved.status !== "active") {
      router.replace(saved?.status === "submitted" ? "/results" : "/");
      return;
    }
    const safeIndex = Math.max(0, Math.min(saved.currentQuestionIndex, QUESTIONS.length - 1));
    setAttempt(saved);
    setCurrentIndex(safeIndex);
    setReady(true);
  }, [router]);

  const currentQuestion = QUESTIONS[currentIndex];
  const answeredQuestionCount = useMemo(() => {
    if (!attempt) return 0;
    return QUESTIONS.filter((question) => question.items.some((item) => (attempt.answers[item.id] ?? "").trim().length > 0)).length;
  }, [attempt]);

  const persist = useCallback((nextAttempt: SavedAttempt) => {
    setAttempt(nextAttempt);
    writeCurrentAttempt(nextAttempt);
  }, []);

  function moveTo(index: number) {
    if (!attempt) return;
    const nextIndex = Math.max(0, Math.min(index, TOTAL_QUESTIONS - 1));
    setCurrentIndex(nextIndex);
    persist({ ...attempt, currentQuestionIndex: nextIndex });
  }

  function updateAnswer(itemId: string, value: string) {
    if (!attempt) return;
    const next: SavedAttempt = {
      ...attempt,
      currentQuestionIndex: currentIndex,
      answers: { ...attempt.answers, [itemId]: value },
    };
    persist(next);
  }

  function submitExam() {
    setReviewOpen(true);
  }

  function confirmSubmission() {
    if (!attempt) return;
    const submitAt = Date.now();
    const startAt = attempt.startAt ?? submitAt;
    const submitted: SavedAttempt = {
      ...attempt,
      status: "submitted",
      currentQuestionIndex: currentIndex,
      startAt,
      submitAt,
      elapsedSec: Math.max(0, Math.floor((submitAt - startAt) / 1000)),
    };
    saveCompletedAttempt(submitted);
    if (!muted) playExamSound("submit");
    void sendWithRetry(buildPayload(submitted));
    router.push("/results");
  }

  if (!ready || !attempt || !currentQuestion) {
    return (
      <div className="app-frame">
        <div className="page-shell"><PageTop /><main className="loading-panel" role="status">Loading your saved exam…</main></div>
      </div>
    );
  }

  const progress = Math.round(((currentIndex + 1) / TOTAL_QUESTIONS) * 100);

  return (
    <div className="app-frame">
      <div className="page-shell exam-shell">
        <PageTop>
          <SoundButton muted={muted} onToggle={toggle} />
        </PageTop>

        <main className="exam-main">
          <section className="exam-progress" aria-label="Exam progress">
            <div className="progress-topline">
              <div>
                <p className="progress-kicker">Keep going, {attempt.studentName}</p>
                <p className="progress-current">Question {currentIndex + 1} <span>of {TOTAL_QUESTIONS}</span></p>
              </div>
              <p className="answer-count"><strong>{answeredQuestionCount}</strong> of {TOTAL_QUESTIONS} answered <span>·</span> {TOTAL_QUESTIONS - answeredQuestionCount} unanswered</p>
            </div>
            <div className="progress-track" aria-hidden="true"><span style={{ width: `${progress}%` }} /></div>
          </section>

          <div className="exam-layout">
            <section className="question-card" aria-labelledby="question-title">
              <div className="question-card-head">
                <div>
                  <span className="question-number">Question {currentIndex + 1}</span>
                  <h1 id="question-title">{currentQuestion.title}</h1>
                  <p className="question-instruction">{currentQuestion.instruction}</p>
                </div>
                <span className="question-mark-icon" aria-hidden="true">
                  <svg viewBox="0 0 48 48" fill="none"><circle cx="24" cy="24" r="22" fill="#EEF3FB"/><path d="M15 16.5c2.2-1.1 4.8-.8 7 .5v15c-2.2-1.3-4.8-1.6-7-.5v-15Zm18 0c-2.2-1.1-4.8-.8-7 .5v15c2.2-1.3 4.8-1.6 7-.5v-15Z" stroke="#355C9A" strokeWidth="1.8" strokeLinejoin="round"/><path d="M24 17v15" stroke="#6D83B8" strokeWidth="1.5" strokeLinecap="round"/></svg>
                </span>
              </div>

              <QuestionSupport question={currentQuestion} />

              <div className="question-items">
                {currentQuestion.items.map((item, index) => {
                  const answer = attempt.answers[item.id] ?? "";
                  const isAnswered = answer.trim().length > 0;
                  const hasArabicPrompt = containsArabic(item.prompt);
                  return (
                    <article className={`question-item${isAnswered ? " item-answered" : ""}`} key={item.id}>
                      <div className="item-topline">
                        <span className="part-label">Part {index + 1}</span>
                        {isAnswered ? <span className="saved-label">Answered</span> : null}
                      </div>
                      <p className="item-prompt">
                        {hasArabicPrompt ? <span dir="rtl" lang="ar">{item.prompt}</span> : item.prompt}
                      </p>
                      <QuestionControl
                        item={item}
                        value={answer}
                        partNumber={index + 1}
                        onChange={(value) => updateAnswer(item.id, value)}
                      />
                    </article>
                  );
                })}
              </div>

              <div className="question-navigation">
                <button className="secondary-button" type="button" onClick={() => moveTo(currentIndex - 1)} disabled={currentIndex === 0}>
                  <svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M16 10H5m4 4-4-4 4-4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg>
                  Previous
                </button>
                <div className="nav-next-group">
                  <button className="primary-button next-button" type="button" onClick={() => moveTo(currentIndex + 1)} disabled={currentIndex === TOTAL_QUESTIONS - 1}>
                    Next Question
                    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M4 10h11m-4-4 4 4-4 4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg>
                  </button>
                  <button className="submit-button" type="button" onClick={submitExam}>Submit Exam</button>
                </div>
              </div>
            </section>

            <aside className="question-nav" aria-label="Question navigation">
              <div className="question-nav-heading">
                <h2>Question map</h2>
                <p>Choose any question</p>
              </div>
              <div className="question-grid">
                {QUESTIONS.map((question, index) => {
                  const answered = question.items.some((item) => (attempt.answers[item.id] ?? "").trim().length > 0);
                  const active = index === currentIndex;
                  return (
                    <button
                      type="button"
                      className={`question-grid-button${active ? " is-current" : ""}${answered ? " is-answered" : ""}`}
                      key={question.id}
                      onClick={() => moveTo(index)}
                      aria-current={active ? "step" : undefined}
                      aria-label={`Go to question ${index + 1}, ${answered ? "answered" : "unanswered"}${active ? ", current question" : ""}`}
                    >
                      <span>{index + 1}</span>
                      <span className="grid-state" aria-hidden="true">{answered ? "✓" : "–"}</span>
                    </button>
                  );
                })}
              </div>
              <div className="nav-legend">
                <span><i className="legend-dot legend-answered" />Answered</span>
                <span><i className="legend-dot legend-unanswered" />Unanswered</span>
              </div>
              <div className="nav-note">
                <svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><circle cx="10" cy="10" r="7.5" stroke="currentColor" strokeWidth="1.5"/><path d="M10 9v4m0-6h.01" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round"/></svg>
                <p>Your answers save as you go. You may submit at any time.</p>
              </div>
            </aside>
          </div>
        </main>
        {reviewOpen ? (
          <div className="review-overlay" role="presentation">
            <section className="review-dialog" role="dialog" aria-modal="true" aria-labelledby="review-title">
              <p className="section-kicker">Before you submit</p>
              <h2 id="review-title">Review your answers</h2>
              <p>Check each question's completion. Your answers and explanations are not shown here.</p>
              <div className="review-question-list">
                {QUESTIONS.map((question, index) => {
                  const answered = question.items.filter((item) => (attempt.answers[item.id] ?? "").trim()).length;
                  return <button type="button" key={question.id} onClick={() => { moveTo(index); setReviewOpen(false); }}><span>Question {index + 1}: {question.title}</span><strong>{answered}/{question.items.length} parts answered</strong></button>;
                })}
              </div>
              <div className="review-actions">
                <button className="secondary-button" type="button" onClick={() => setReviewOpen(false)}>Return to exam</button>
                <button className="primary-button" type="button" onClick={confirmSubmission}>Confirm and submit</button>
              </div>
            </section>
          </div>
        ) : null}
        <StudentFooter />
      </div>
    </div>
  );
}
